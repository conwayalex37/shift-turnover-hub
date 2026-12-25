const STORAGE_KEY = "shift-turnover-hub-sites-v3";
const SITE_DIRECTORY = [{"name": "HARQ 1/2", "genType": "S&B +S"}, {"name": "Origin", "genType": "Wind"}, {"name": "Nicolis", "genType": "Solar"}, {"name": "Tropico", "genType": "Solar"}, {"name": "Avalon", "genType": "Solar"}, {"name": "Goleta", "genType": "BESS"}, {"name": "Diablo", "genType": "Wind"}, {"name": "Dufferin", "genType": "Wind"}, {"name": "Lindahl", "genType": "Wind"}, {"name": "McLeans", "genType": "Wind"}, {"name": "Goodwell", "genType": "Wind"}, {"name": "Campbell", "genType": "Wind"}, {"name": "Brule", "genType": "Wind"}, {"name": "Aurora", "genType": "Wind"}, {"name": "Oak Tree", "genType": "Wind"}, {"name": "IS245", "genType": "BESS"}, {"name": "Blackwell", "genType": "Solar"}, {"name": "Lost Hills 2", "genType": "Solar"}, {"name": "Northstar", "genType": "Solar"}, {"name": "COSO", "genType": "BESS"}, {"name": "Farmersville", "genType": "Solar"}, {"name": "Hanford", "genType": "Solar"}, {"name": "Losthills 1", "genType": "Solar"}, {"name": "Porterville", "genType": "Solar"}, {"name": "Tulare", "genType": "Solar"}, {"name": "Prairie Rose", "genType": "Wind"}, {"name": "Rocky Ridge", "genType": "Wind"}, {"name": "Maricopa 1/2", "genType": "S&B x 2"}, {"name": "Angel Fire", "genType": "S&B"}, {"name": "Taos Mesa", "genType": "S&B"}, {"name": "Winchester 1/2", "genType": "S&B x 2"}, {"name": "CFLATS 1/2/3", "genType": "S&B x 2"}, {"name": "Ferdinand", "genType": "BESS"}, {"name": "Kuna", "genType": "BESS"}, {"name": "Pediment", "genType": "BESS"}, {"name": "Bypass", "genType": "BESS"}, {"name": "Peregrine", "genType": "BESS"}, {"name": "Hedley", "genType": "BESS"}, {"name": "Elora", "genType": "BESS"}, {"name": "Vidal", "genType": "S&B"}, {"name": "Village", "genType": "BESS"}, {"name": "Williams", "genType": "BESS"}, {"name": "Fletcher", "genType": "BESS"}, {"name": "Gabriel", "genType": "BESS"}];
const starter = [];
let data = loadData();
let currentDetail = null;
let proposed = [];

function loadData(){try{const saved=localStorage.getItem(STORAGE_KEY);return saved?JSON.parse(saved):structuredClone(starter)}catch(e){return starter}}
const NOTIFICATION_KEY="shift-turnover-hub-notifications-v1";
let notifications=JSON.parse(localStorage.getItem(NOTIFICATION_KEY)||"[]");
function addNotification(title,message,kind="info"){
 const item={id:"n"+Date.now(),title,message,kind,created:new Date().toISOString()};
 notifications.unshift(item);notifications=notifications.slice(0,20);
 localStorage.setItem(NOTIFICATION_KEY,JSON.stringify(notifications));renderNotifications();
 const toastEl=document.getElementById("toast");if(toastEl){toastEl.textContent=title+" — "+message;toastEl.classList.add("show");setTimeout(()=>toastEl.classList.remove("show"),3600);}
}
function renderNotifications(){
 const list=document.getElementById("notificationList"),count=document.getElementById("notificationCount");
 if(!list||!count)return;
 count.textContent=notifications.length;count.classList.toggle("hidden",notifications.length===0);
 list.innerHTML=notifications.length?notifications.map(n=>`<div class="notification-item"><span class="notification-dot ${esc(n.kind)}"></span><div><strong>${esc(n.title)}</strong><p>${esc(n.message)}</p><small>${new Date(n.created).toLocaleString()}</small></div></div>`).join(""):'<p class="notification-empty">You\'re all caught up.</p>';
}
function saveData(){localStorage.setItem(STORAGE_KEY,JSON.stringify(data));render()}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function activeItems(){return data.filter(x=>!["Resolved","Closed"].includes(x.status))}
function byRecent(a,b){return (b.updated||"").localeCompare(a.updated||"")}
function statusClass(s){return "status-"+String(s).toLowerCase().replace(/\s+/g,"-")}
function priorityClass(s){return "priority-"+String(s).toLowerCase()}
function formatDate(s){if(!s)return "Date not set";const d=new Date(s+"T12:00:00");return d.toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}
function toast(msg){const el=document.getElementById("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600)}
function showPage(name){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+name));document.querySelectorAll(".nav-item[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===name));document.getElementById("crumbCurrent").textContent=name==="overview"?"Overview":name[0].toUpperCase()+name.slice(1);document.getElementById("sidebar").classList.remove("open");if(name==="communications")renderAll();if(name==="sites")renderSites();if(name==="history")renderHistory();if(name==="roc")renderROC();window.scrollTo(0,0)}
function card(x){return `<article class="comm-row" draggable="true" data-id="${esc(x.id)}" title="Drag to Must Know to mark as critical"><div><div class="comm-site">${esc(x.site)} <span style="color:#b6c0c9">·</span> <span class="priority-dot ${priorityClass(x.priority)}"></span>${esc(x.priority)} priority</div><div class="comm-title">${esc(x.title)}</div><div class="comm-summary">${esc(x.summary)}</div><div class="comm-action"><b>Next shift:</b> ${esc(x.action||"No specific action stated.")}</div></div><div><span class="status ${statusClass(x.status)}">${esc(x.status)}</span><div class="comm-date">Updated ${formatDate(x.updated)}</div></div></article>`}
function render(){
 const active=activeItems(), must=active.filter(x=>x.section==="Must Know"), ongoing=active.filter(x=>x.section==="Ongoing"), general=active.filter(x=>x.section==="General Information"), standing=active.filter(x=>x.section==="Standing Information"), resolved=data.filter(x=>["Resolved","Closed"].includes(x.status));
 document.getElementById("statMust").textContent=must.length;document.getElementById("statOngoing").textContent=ongoing.length;document.getElementById("statGeneral").textContent=general.length;document.getElementById("statResolved").textContent=resolved.length;document.getElementById("mustCount").textContent=must.length+" items";document.getElementById("ongoingCount").textContent=ongoing.length+" items";document.getElementById("generalCount").textContent=general.length+" items";document.getElementById("standingCount").textContent=standing.length+" items";document.getElementById("navActiveCount").textContent=active.length;
 document.getElementById("mustList").innerHTML=must.sort(byRecent).map(card).join("")||'<div class="empty">No must-know communications yet. Drag a communication here to flag it as critical.</div>';
 document.getElementById("ongoingList").innerHTML=ongoing.sort(byRecent).map(card).join("")||'<div class="empty">No ongoing updates.</div>';
 document.getElementById("generalList").innerHTML=general.sort(byRecent).map(card).join("")||'<div class="empty">No general information.</div>';document.getElementById("standingList").innerHTML=standing.sort(byRecent).map(card).join("")||'<div class="empty">No standing information.</div>';
 const sites=[...new Set([...SITE_DIRECTORY.map(s=>s.name),...data.map(x=>x.site)])].sort();document.getElementById("siteList").innerHTML=sites.map(s=>`<div class="site-link" data-site="${esc(s)}"><span>${esc(s)}</span><small>${active.filter(x=>x.site===s).length} active →</small></div>`).join("");
 populateSiteFilters();renderAll();renderSites();renderHistory();renderROC();
}
function populateSiteFilters(){const sites=[...new Set([...SITE_DIRECTORY.map(s=>s.name),...data.map(x=>x.site)])].sort();["siteFilter","historySite","rocSite"].forEach(id=>{const el=document.getElementById(id),v=el.value;el.innerHTML='<option value="">All sites</option>'+sites.map(s=>`<option>${esc(s)}</option>`).join("");el.value=v})}
function renderAll(){const q=(document.getElementById("searchInput")?.value||"").toLowerCase(),site=document.getElementById("siteFilter")?.value||"",status=document.getElementById("statusFilter")?.value||"",priority=document.getElementById("priorityFilter")?.value||"";const rank={Critical:0,High:1,Medium:2,Low:3,General:4};const list=activeItems().filter(x=>(!q||[x.site,x.title,x.summary,x.action,x.category].join(" ").toLowerCase().includes(q))&&(!site||x.site===site)&&(!status||x.status===status)&&(!priority||x.priority===priority)).sort((a,b)=>(rank[a.priority]??5)-(rank[b.priority]??5)||byRecent(a,b));document.getElementById("resultCount").textContent=list.length+" communications";document.getElementById("allList").innerHTML=list.map(card).join("")||'<div class="empty">No matching communications.</div>'}
function renderSites(){const sites=[...new Set([...SITE_DIRECTORY.map(s=>s.name),...data.map(x=>x.site)])].sort();document.getElementById("siteCards").innerHTML=sites.map(s=>{const items=activeItems().filter(x=>x.site===s);const meta=SITE_DIRECTORY.find(x=>x.name===s);return `<article class="site-card" data-site="${esc(s)}"><h3>${esc(s)}</h3><p>${meta?`<span class="site-type">${esc(meta.genType)}</span> · `:""}${items.length?items.length+" active communication(s)":"No active communications"}</p><div class="site-card-bottom"><span>View site communications</span><strong>Open →</strong></div></article>`}).join("")}
function renderHistory(){const q=(document.getElementById("historySearch")?.value||"").toLowerCase(),site=document.getElementById("historySite")?.value||"";const list=data.filter(x=>["Resolved","Closed"].includes(x.status)).filter(x=>(!q||[x.site,x.title,x.summary].join(" ").toLowerCase().includes(q))&&(!site||x.site===site)).sort(byRecent);document.getElementById("historyList").innerHTML=list.map(card).join("")||'<div class="empty">No resolved communications match your search.</div>'}
function renderROC(){const q=(document.getElementById("rocSearch")?.value||"").toLowerCase(),site=document.getElementById("rocSite")?.value||"";const list=data.filter(x=>/ROC|Manager|Supervisor|procedure|instruction/i.test((x.type||"")+" "+(x.category||""))).filter(x=>(!q||[x.site,x.title,x.summary,x.action,x.type].join(" ").toLowerCase().includes(q))&&(!site||x.site===site)).sort(byRecent);document.getElementById("rocCount").textContent=list.length+" updates";document.getElementById("rocList").innerHTML=list.map(card).join("")||'<div class="empty">No ROC or management information has been submitted yet.</div>'}
function openModal(id){document.getElementById(id).classList.add("open");document.getElementById(id).setAttribute("aria-hidden","false")}
function closeModal(id){document.getElementById(id).classList.remove("open");document.getElementById(id).setAttribute("aria-hidden","true")}
function openDetail(id){const x=data.find(y=>y.id===id);if(!x)return;currentDetail=id;document.getElementById("detailTitle").textContent=x.title;document.getElementById("detailEyebrow").textContent=x.site.toUpperCase()+" · "+x.category.toUpperCase();document.getElementById("detailMeta").textContent=`${x.shift} · First reported ${formatDate(x.date)} · Updated ${formatDate(x.updated)}`;document.getElementById("detailBody").innerHTML=`
 <div class="detail-section"><h4>Communication type</h4><p>${esc(x.type||"Shift passdown")} · ${esc(x.section||"Ongoing")}</p></div><div class="detail-section"><h4>Current situation</h4><p>${esc(x.summary)}</p></div>
 <div class="detail-section"><h4>Operational impact</h4><p>${esc(x.impact||"Not specified.")}</p></div>
 <div class="detail-section"><h4>Next shift action</h4><p>${esc(x.action||"No specific action stated.")}</p></div>
 <div class="detail-section"><h4>Attachments</h4><p>${(x.attachments||[]).length?(x.attachments||[]).map(a=>esc(a.name)).join(" · "):"No attachments."}</p></div><div class="detail-section"><h4>Update history</h4>${(x.history||[]).map(h=>`<p style="padding:6px 0;border-bottom:1px solid #f0f2f4">${esc(h)}</p>`).join("")}</div>
 <div class="field"><label>Append a shift update</label><textarea id="detailUpdate" placeholder="Add new information for the next shift…"></textarea></div>
 <div class="form-grid"><label>Priority<select id="editPriority">${["Critical","High","Medium","Low","General"].map(v=>`<option ${x.priority===v?"selected":""}>${v}</option>`).join("")}</select></label><label>Status<select id="editStatus">${["Active","Monitoring","Awaiting Update","Resolved","Closed"].map(v=>`<option ${x.status===v?"selected":""}>${v}</option>`).join("")}</select></label></div>
 <label class="field-label" style="display:block;margin-top:12px">Passdown classification<select id="editSection" style="display:block;width:100%;margin-top:6px;padding:9px;border:1px solid #e4eaf0;border-radius:7px">${["Must Know","Ongoing","General Information","Standing Information"].map(v=>`<option ${x.section===v?"selected":""}>${v}</option>`).join("")}</select></label><div class="detail-actions"><button class="primary-btn" id="saveDetail">Save update</button><button class="secondary-btn" id="closeDetail">Close communication</button></div>`;
 openModal("detailModal");
 document.getElementById("saveDetail").onclick=()=>{const note=document.getElementById("detailUpdate").value.trim();x.priority=document.getElementById("editPriority").value;x.status=document.getElementById("editStatus").value;x.section=document.getElementById("editSection").value;if(note){x.history.push(new Date().toLocaleString()+" — "+note);x.summary=note;x.updated=new Date().toISOString().slice(0,10)}saveData();addNotification("Communication updated",`${x.site}: ${x.title} was updated.`,"info");closeModal("detailModal");};
 document.getElementById("closeDetail").onclick=()=>{x.status="Closed";x.updated=new Date().toISOString().slice(0,10);x.history.push(new Date().toLocaleString()+" — Communication closed.");saveData();closeModal("detailModal");toast("Communication closed and retained in history")};
}
function openPaste(forceROC=false){document.getElementById("reportDate").value=new Date().toISOString().slice(0,10);document.getElementById("reviewArea").classList.add("hidden");document.getElementById("reviewArea").innerHTML="";if(forceROC)document.getElementById("reportType").value="ROC to operations";openModal("pasteModal")}
function detectSiteInText(text){
 const value=text.toLowerCase();
 const matches=SITE_DIRECTORY.filter(s=>{
   const escaped=s.name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
   return new RegExp("(^|[^a-z0-9])"+escaped+"([^a-z0-9]|$)","i").test(value);
 }).sort((x,y)=>y.name.length-x.name.length);
 return matches[0]?.name||"";
}
function matchSite(raw){
 const exact=SITE_DIRECTORY.find(s=>s.name.toLowerCase()===raw.toLowerCase().trim());
 return exact?.name||detectSiteInText(raw)||"";
}
function parseReport(text){
 const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 const entries=[];let current=null;
 for(const raw of lines){
   const clean=raw.replace(/^[-*•]\s*/,"").replace(/^#{1,6}\s*/,"");
   const colon=clean.match(/^([A-Za-z0-9][A-Za-z0-9 &'-]{1,35}):\s*(.*)$/);
   const mentioned=detectSiteInText(clean);
   if(colon && matchSite(colon[1])){
     if(current)entries.push(current);
     current={site:matchSite(colon[1]),title:(colon[2].split(/[.!?]/)[0]||colon[2]).slice(0,90),summary:colon[2]};
   }else if(mentioned){
     if(current)entries.push(current);
     const summary=clean;
     const title=(summary.replace(new RegExp(mentioned.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i"),"").replace(/^[:\s\-–—]+/,"").split(/[.!?]/)[0]||summary).slice(0,90);
     current={site:mentioned,title,summary};
   }else if(current){current.summary+=" "+clean;}
   else {
     const parts=clean.match(/^([^:–—-]{3,70})[:–—-]\s*(.+)$/);
     if(parts){current={site:"",title:parts[1].trim(),summary:parts[2].trim()};}
     else {current={site:"",title:(clean.split(/[.!?]/)[0]||clean).slice(0,90),summary:clean};}
     entries.push(current);current=null;
   }
 }
 if(current)entries.push(current);
 return entries;
}
function similarity(a,b){const norm=s=>s.toLowerCase().replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(w=>w.length>3);const A=new Set(norm(a)),B=new Set(norm(b));const overlap=[...A].filter(w=>B.has(w)).length;return overlap/Math.max(1,Math.min(A.size,B.size))}
function analyze(){const text=document.getElementById("reportText").value.trim();if(!text){toast("Paste a report first");return}proposed=parseReport(text).map(p=>{const candidates=data.filter(x=>x.site.toLowerCase()===p.site.toLowerCase()&&!["Closed","Resolved"].includes(x.status));let best=null,score=0;candidates.forEach(x=>{const s=similarity(p.title+" "+p.summary,x.title+" "+x.summary);if(s>score){score=s;best=x}});return {...p,match:best&&score>=.28?best:null,confidence:best&&score>=.55?"High":best&&score>=.28?"Review":"New",action:best&&score>=.28?"Update existing":"Create new"}});const area=document.getElementById("reviewArea");area.classList.remove("hidden");area.innerHTML=`<h3 style="font:700 14px Manrope">Review before adding</h3><p style="font-size:10px;color:#7d8d9c">Sites are automatically detected from names mentioned in the report. Review the detected site and suggested update, make corrections only if needed, then approve the submission.</p>`+proposed.map((p,i)=>`<div class="review-card"><b>${esc(p.site||"Site not assigned")} — ${esc(p.title)}</b><p>${esc(p.summary)}</p><div class="form-grid"><label>Detected site <span style="font-size:10px;color:#8493a2">(change only if needed)</span><select data-siteproposal="${i}" class="proposalSite"><option value="">No site detected</option>${SITE_DIRECTORY.map(s=>`<option value="${esc(s.name)}" ${p.site===s.name?"selected":""}>${esc(s.name)} · ${esc(s.genType)}</option>`).join("")}</select></label><label>Communication title<input data-titleproposal="${i}" class="proposalTitle" value="${esc(p.title)}"></label></div><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px"><span class="pill ${p.action==="Update existing"?"pill-amber":"pill-blue"}">${p.action}</span><span style="font-size:9px;color:#8493a2">${p.match?"Possible match: "+esc(p.match.title):"No existing match found"}</span><select data-proposal="${i}" class="proposalAction"><option ${p.action==="Create new"?"selected":""}>Create new</option><option ${p.action==="Update existing"?"selected":""}>Update existing</option></select></div></div>`).join("")+`<div class="review-actions"><button class="secondary-btn" id="cancelReview">Cancel</button><button class="primary-btn" id="publishReview">Add approved communications</button></div>`;
 area.querySelectorAll(".proposalSite").forEach(el=>el.onchange=()=>{proposed[+el.dataset.siteproposal].site=el.value;proposed[+el.dataset.siteproposal].match=null;proposed[+el.dataset.siteproposal].action="Create new"});
 area.querySelectorAll(".proposalTitle").forEach(el=>el.onchange=()=>proposed[+el.dataset.titleproposal].title=el.value.trim());
 area.querySelectorAll(".proposalAction").forEach(el=>el.onchange=()=>{proposed[+el.dataset.proposal].action=el.value});document.getElementById("cancelReview").onclick=()=>area.classList.add("hidden");document.getElementById("publishReview").onclick=publishProposals}
function publishProposals(){if(proposed.some(p=>!p.site||!SITE_DIRECTORY.some(s=>s.name===p.site))){toast("A site could not be detected for one or more items. Choose a site for those items before approving");return}const date=document.getElementById("reportDate").value,shift=document.getElementById("reportShift").value;let added=0,updated=0;const type=document.getElementById("reportType")?.value||"Shift passdown";const priority=document.getElementById("reportPriority")?.value||"Medium";const files=[...(document.getElementById("reportFiles")?.files||[])].map(f=>({name:f.name,type:f.type,size:f.size}));proposed.forEach(p=>{if(p.action==="Update existing"&&p.match&&p.match.site===p.site){p.match.summary=p.summary;p.match.type=type;p.match.attachments=[...(p.match.attachments||[]),...files];p.match.updated=date;p.match.shift=shift;p.match.history.push(shift+" "+date+" — "+p.summary);updated++}else{data.unshift({id:"c"+Date.now()+Math.random().toString(16).slice(2,6),site:p.site,title:p.title,category:type,type,priority:priority==="General"?"Low":priority,section:type==="Standing information"?"Standing Information":priority==="Critical"||priority==="High"?"Must Know":priority==="General"?"General Information":"Ongoing",attachments:files,status:"Active",summary:p.summary,impact:"Not specified in source report.",action:"Review and determine whether follow-up is required.",shift,date,updated:date,history:[shift+" "+date+" — "+p.summary]});added++}});saveData();const critical=proposed.filter(p=>p.action==="Create new"&&(priority==="Critical"||priority==="High")).length;addNotification(`${shift} passdown submitted`,`${added} new communication(s) and ${updated} update(s) submitted${critical?`; ${critical} high-priority item(s)`: ""}.`,"success");closeModal("pasteModal");}
document.addEventListener("click",e=>{const page=e.target.closest("[data-page]");if(page){showPage(page.dataset.page);return}const action=e.target.closest("[data-action]");if(action){openPaste(action.dataset.action==="roc");return}const close=e.target.closest("[data-close]");if(close){closeModal(close.dataset.close);return}const row=e.target.closest("[data-id]");if(row){openDetail(row.dataset.id);return}const site=e.target.closest("[data-site]");if(site){document.getElementById("siteFilter").value=site.dataset.site;showPage("communications");renderAll();return}});
document.getElementById("analyzeBtn").addEventListener("click",analyze);
document.getElementById("notificationButton").addEventListener("click",()=>document.getElementById("notificationPanel").classList.toggle("hidden"));
document.getElementById("clearNotifications").addEventListener("click",()=>{notifications=[];localStorage.setItem(NOTIFICATION_KEY,"[]");renderNotifications();});
renderNotifications();
["searchInput","siteFilter","statusFilter","priorityFilter"].forEach(id=>document.getElementById(id).addEventListener("input",renderAll));
["rocSearch","rocSite"].forEach(id=>document.getElementById(id).addEventListener("input",renderROC));
["historySearch","historySite"].forEach(id=>document.getElementById(id).addEventListener("input",renderHistory));
document.getElementById("mobileMenu").onclick=()=>document.getElementById("sidebar").classList.toggle("open");
document.querySelectorAll(".modal-backdrop").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)closeModal(m.id)}));
document.getElementById("todayLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"});
// Drag any communication onto Must Know to mark it critical.
document.addEventListener("dragstart",e=>{const row=e.target.closest(".comm-row[data-id]");if(!row)return;e.dataTransfer.setData("text/plain",row.dataset.id);e.dataTransfer.effectAllowed="move";});
const mustDrop=document.getElementById("mustList");
mustDrop.addEventListener("dragover",e=>{e.preventDefault();e.dataTransfer.dropEffect="move";mustDrop.classList.add("drop-ready");});
mustDrop.addEventListener("dragleave",e=>{if(!mustDrop.contains(e.relatedTarget))mustDrop.classList.remove("drop-ready");});
mustDrop.addEventListener("drop",e=>{e.preventDefault();mustDrop.classList.remove("drop-ready");const id=e.dataTransfer.getData("text/plain");const item=data.find(x=>x.id===id);if(!item)return;item.priority="Critical";item.section="Must Know";item.updated=new Date().toISOString().slice(0,10);item.history=[...(item.history||[]),`Moved to Must Know and marked Critical on ${new Date().toLocaleString()}`];saveData();addNotification("Communication marked critical",`${item.site}: ${item.title} moved to Must Know.`,"success");});
render();