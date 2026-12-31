const STORAGE_KEY = "shift-turnover-hub-sites-v3";
const SITE_DIRECTORY = [{"name": "HARQ 1/2", "genType": "S&B +S"}, {"name": "Origin", "genType": "Wind"}, {"name": "Nicolis", "genType": "Solar"}, {"name": "Tropico", "genType": "Solar"}, {"name": "Avalon", "genType": "Solar"}, {"name": "Goleta", "genType": "BESS"}, {"name": "Diablo", "genType": "Wind"}, {"name": "Dufferin", "genType": "Wind"}, {"name": "Lindahl", "genType": "Wind"}, {"name": "McLeans", "genType": "Wind"}, {"name": "Goodwell", "genType": "Wind"}, {"name": "Campbell", "genType": "Wind"}, {"name": "Brule", "genType": "Wind"}, {"name": "Aurora", "genType": "Wind"}, {"name": "Oak Tree", "genType": "Wind"}, {"name": "IS245", "genType": "BESS"}, {"name": "Blackwell", "genType": "Solar"}, {"name": "Lost Hills 2", "genType": "Solar"}, {"name": "Northstar", "genType": "Solar"}, {"name": "COSO", "genType": "BESS"}, {"name": "Farmersville", "genType": "Solar"}, {"name": "Hanford", "genType": "Solar"}, {"name": "Losthills 1", "genType": "Solar"}, {"name": "Porterville", "genType": "Solar"}, {"name": "Tulare", "genType": "Solar"}, {"name": "Prairie Rose", "genType": "Wind"}, {"name": "Rocky Ridge", "genType": "Wind"}, {"name": "Maricopa 1/2", "genType": "S&B x 2"}, {"name": "Angel Fire", "genType": "S&B"}, {"name": "Taos Mesa", "genType": "S&B"}, {"name": "Winchester 1/2", "genType": "S&B x 2"}, {"name": "CFLATS 1/2/3", "genType": "S&B x 2"}, {"name": "Ferdinand", "genType": "BESS"}, {"name": "Kuna", "genType": "BESS"}, {"name": "Pediment", "genType": "BESS"}, {"name": "Bypass", "genType": "BESS"}, {"name": "Peregrine", "genType": "BESS"}, {"name": "Hedley", "genType": "BESS"}, {"name": "Elora", "genType": "BESS"}, {"name": "Vidal", "genType": "S&B"}, {"name": "Village", "genType": "BESS"}, {"name": "Williams", "genType": "BESS"}, {"name": "Fletcher", "genType": "BESS"}, {"name": "Gabriel", "genType": "BESS"}];
const starter = [];
let data = loadData();
let currentDetail = null;
let proposed = [];
const PASSDOWN_KEY="shift-turnover-hub-full-passdowns-v1";
let passdownRecords=JSON.parse(localStorage.getItem(PASSDOWN_KEY)||"[]");
let submissionMode="operator";
const ACK_KEY="shift-turnover-management-acks-v1";
function isManagement(x){return !!(x&& (x.managementUpdate===true || /management update|roc to operations|manager \/ supervisor instruction|new procedure \/ work instruction/i.test(String(x.type||x.category||""))));}
function loadAcks(){try{return JSON.parse(localStorage.getItem(ACK_KEY)||"{}")}catch(e){return {}}}
function saveAcks(v){localStorage.setItem(ACK_KEY,JSON.stringify(v));}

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
function activeItems(){return data.filter(x=>!isManagement(x)&&!["Resolved","Closed"].includes(x.status))}
function byRecent(a,b){return (b.updated||"").localeCompare(a.updated||"")}
function statusClass(s){return "status-"+String(s).toLowerCase().replace(/\s+/g,"-")}
function priorityClass(s){return "priority-"+String(s).toLowerCase()}
function formatDate(s){if(!s)return "Date not set";const d=new Date(s+"T12:00:00");return d.toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}
function toast(msg){const el=document.getElementById("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600)}
function showPage(name){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+name));document.querySelectorAll(".nav-item[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===name));document.getElementById("crumbCurrent").textContent=name==="overview"?"Overview":name==="communications"?"All updates":name==="sites"?"Site updates":name==="roc"?"Management updates":name==="history"?"History":name;document.getElementById("sidebar").classList.remove("open");if(name==="communications")renderAll();if(name==="sites")renderSites();if(name==="history")renderHistory();if(name==="roc")renderROC();window.scrollTo(0,0)}
function reviewBase(x){if(x.lastReviewedAt)return new Date(x.lastReviewedAt).getTime();if(x.createdAt)return new Date(x.createdAt).getTime();return new Date((x.updated||new Date().toISOString().slice(0,10))+"T12:00:00").getTime()}
function reviewDue(x){return !["Resolved","Closed"].includes(x.status)&&(Date.now()-reviewBase(x)>=12*60*60*1000)}
function card(x){const author=x.submittedBy||x.shift||x.type||"Shift handover";const due=reviewDue(x);const next=reviewBase(x)+12*60*60*1000;const remaining=Math.max(0,next-Date.now());const hours=Math.floor(remaining/3600000),mins=Math.floor((remaining%3600000)/60000);return `<article class="comm-row feed-post issue-card ${due?"review-overdue":""}" draggable="true" data-id="${esc(x.id)}" title="Open update details"><div class="feed-post-main"><div class="feed-post-head"><span class="feed-avatar">${esc(String(author).trim().charAt(0).toUpperCase()||"S")}</span><div class="feed-byline"><strong>${esc(author)}</strong><small>${esc(x.site)} · Updated ${formatDate(x.updated)}</small></div><span class="priority-tag ${priorityClass(x.priority)}">${esc(x.priority)}</span><span class="status ${statusClass(x.status)}">${esc(x.status)}</span></div><div class="comm-title">${esc(x.title)}</div><div class="comm-summary">${esc(x.summary)}</div><div class="comm-action"><b>Next shift:</b> ${esc(x.action||"No specific action stated.")}</div><div class="issue-reviewline"><span>↻ 12-hour review: <b class="${due?"due-text":""}">${due?"REVIEW DUE":`Due in ${hours}h ${mins}m`}</b></span>${x.reviewBy?`<span>Review by: ${esc(x.reviewBy)}</span>`:""}</div><div class="issue-actions"><button class="mini-action update-action" data-issue-action="update" data-id="${esc(x.id)}">Update</button><button class="mini-action active-action" data-issue-action="active" data-id="${esc(x.id)}">✓ Still active · Reset 12h</button><button class="mini-action resolve-action" data-issue-action="resolve" data-id="${esc(x.id)}">Resolve</button></div></div><div class="comm-meta"><div class="quick-edit" aria-label="Quick edit communication"><label>Section<select class="quick-section" data-id="${esc(x.id)}"><option ${x.section==="Must Know"?"selected":""}>Must Know</option><option ${x.section==="Ongoing"?"selected":""}>Ongoing</option><option ${x.section==="General Information"?"selected":""}>General Information</option><option ${x.section==="Standing Information"?"selected":""}>Standing Information</option></select></label><label>Priority<select class="quick-priority" data-id="${esc(x.id)}"><option ${x.priority==="Critical"?"selected":""}>Critical</option><option ${x.priority==="High"?"selected":""}>High</option><option ${x.priority==="Medium"?"selected":""}>Medium</option><option ${x.priority==="Low"?"selected":""}>Low</option><option ${x.priority==="General"?"selected":""}>General</option></select></label></div></div></article>`}
function shiftContext(now=new Date()){
 const hour=now.getHours(),isDay=hour>=6&&hour<18;
 const anchor=new Date(now);
 if(hour<6)anchor.setDate(anchor.getDate()-1);
 const date=anchor.getFullYear()+"-"+String(anchor.getMonth()+1).padStart(2,"0")+"-"+String(anchor.getDate()).padStart(2,"0");
 return {shift:isDay?"Day Shift":"Night Shift",date,label:isDay?"6:00 AM – 6:00 PM":"6:00 PM – 6:00 AM",next:isDay?"Night Shift":"Day Shift"};
}
function renderOverviewPassdown(){
 const ctx=shiftContext(),matching=passdownRecords.filter(p=>p.date===ctx.date&&p.shift===ctx.shift).sort((a,b)=>(b.createdAt||"").localeCompare(a.createdAt||""));
 const p=matching[0],title=document.getElementById("currentShiftTitle"),status=document.getElementById("currentShiftStatus"),body=document.getElementById("currentPassdownContent");
 title.textContent=ctx.shift+" · "+formatDate(ctx.date);
 if(p){status.textContent="Current handover";body.innerHTML=`<div class="briefing-post-title">${esc(p.title||ctx.shift+" passdown")}</div><div class="overview-passdown-text" id="briefingPassdownText">${esc(p.text||"No report details were entered.")}</div><small class="briefing-meta">Submitted ${p.createdAt?new Date(p.createdAt).toLocaleString():""} · ${esc(p.shift)}</small>`;}
 else{status.textContent="No handover submitted";body.innerHTML=`<div class="no-current-passdown">No ${esc(ctx.shift.toLowerCase())} passdown has been submitted for this shift yet.</div><button class="primary-btn" data-action="paste">＋ Start ${esc(ctx.shift)} passdown</button>`;}
 const windowLabel=document.getElementById("currentShiftWindow");windowLabel.textContent=ctx.label+" · Shift changes at 6:00 AM and 6:00 PM";
}
function initBriefingVoice(){
 const read=document.getElementById("readBriefingBtn"),pause=document.getElementById("pauseBriefingBtn"),stop=document.getElementById("stopBriefingBtn"),label=document.getElementById("briefingVoiceStatus");
 if(!read||read.dataset.ready)return;read.dataset.ready="1";
 const supported="speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
 if(!supported){read.disabled=true;label.textContent="Audio reading is not supported by this browser.";return;}
 function reset(){pause.disabled=true;stop.disabled=true;pause.textContent="Ⅱ Pause";label.textContent="Audio uses your device’s available voice.";}
 read.addEventListener("click",()=>{const text=document.getElementById("currentPassdownContent")?.innerText?.trim();if(!text||text.startsWith("No ")){label.textContent="There is no submitted passdown to read yet.";return;}speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance("Current shift handover. "+text);utterance.rate=1.08;utterance.onstart=()=>{pause.disabled=false;stop.disabled=false;label.textContent="Reading the shift handover aloud…";};utterance.onend=reset;utterance.onerror=reset;speechSynthesis.speak(utterance);});
 pause.addEventListener("click",()=>{if(speechSynthesis.paused){speechSynthesis.resume();pause.textContent="Ⅱ Pause";label.textContent="Reading the shift handover aloud…";}else if(speechSynthesis.speaking){speechSynthesis.pause();pause.textContent="▶ Resume";label.textContent="Briefing paused.";}});
 stop.addEventListener("click",()=>{speechSynthesis.cancel();reset();});
 document.addEventListener("visibilitychange",()=>{if(document.hidden&&speechSynthesis.speaking)speechSynthesis.pause();});
}

function render(){
 const active=activeItems(), must=active.filter(x=>x.section==="Must Know"), ongoing=active.filter(x=>x.section==="Ongoing"), general=active.filter(x=>x.section==="General Information"), standing=active.filter(x=>x.section==="Standing Information"), resolved=data.filter(x=>["Resolved","Closed"].includes(x.status));
 document.getElementById("passCriticalCount").textContent=active.filter(x=>x.priority==="Critical").length;document.getElementById("passHighCount").textContent=active.filter(x=>x.priority==="High").length;document.getElementById("passOngoingCount").textContent=active.filter(x=>x.section==="Ongoing"||x.status==="Monitoring").length;document.getElementById("passDueCount").textContent=active.filter(reviewDue).length;document.getElementById("statMust").textContent=must.length;document.getElementById("statOngoing").textContent=ongoing.length;document.getElementById("statGeneral").textContent=general.length;document.getElementById("statResolved").textContent=resolved.length;document.getElementById("mustCount").textContent=must.length+" items";document.getElementById("ongoingCount").textContent=ongoing.length+" items";document.getElementById("generalCount").textContent=general.length+" items";document.getElementById("standingCount").textContent=standing.length+" items";document.getElementById("navActiveCount").textContent=active.length;
 document.getElementById("mustList").innerHTML=must.sort(byRecent).map(card).join("")||'<div class="empty">No must-know communications yet. Drag a communication here to flag it as critical.</div>';
 document.getElementById("ongoingList").innerHTML=ongoing.sort(byRecent).map(card).join("")||'<div class="empty">No ongoing updates.</div>';
 document.getElementById("generalList").innerHTML=general.sort(byRecent).map(card).join("")||'<div class="empty">No general information.</div>';document.getElementById("standingList").innerHTML=standing.sort(byRecent).map(card).join("")||'<div class="empty">No standing information.</div>';
 const sites=[...new Set([...SITE_DIRECTORY.map(s=>s.name),...data.map(x=>x.site)])].filter(Boolean).sort();const topSites=sites.slice(0,6),moreSites=sites.slice(6);document.getElementById("siteList").innerHTML=topSites.map(s=>`<div class="site-link" data-site="${esc(s)}"><span>${esc(s)}</span><small>${active.filter(x=>x.site===s).length} active →</small></div>`).join("")+(moreSites.length?`<details class="more-sites"><summary>Show all ${sites.length} sites <span>⌄</span></summary><div class="site-list-expanded">${moreSites.map(s=>`<div class="site-link" data-site="${esc(s)}"><span>${esc(s)}</span><small>${active.filter(x=>x.site===s).length} active →</small></div>`).join("")}</div></details>`:"");
 renderOverviewPassdown();populateSiteFilters();renderAll();renderSites();renderHistory();renderROC();
}
function populateSiteFilters(){const sites=[...new Set(["ROC",...SITE_DIRECTORY.map(s=>s.name),...data.map(x=>x.site)])].sort();["siteFilter","historySite","rocSite","passdownSiteFilter"].forEach(id=>{const el=document.getElementById(id);if(!el)return;const v=el.value;el.innerHTML='<option value="">All sites</option>'+sites.map(s=>`<option>${esc(s)}</option>`).join("");el.value=v})}
let passdownView="posts";
function renderAll(){
 const q=(document.getElementById("searchInput")?.value||"").toLowerCase();
 const shift=(document.getElementById("passdownShiftFilter")?.value||"");
 const site=(document.getElementById("passdownSiteFilter")?.value||"");
 const posts=passdownRecords.filter(p=>(!q||[p.title,p.text,p.shift,p.date].join(" ").toLowerCase().includes(q))&&(!shift||p.shift===shift)&&(!site||String(p.text||"").toLowerCase().includes(site.toLowerCase()))).sort((a,b)=>(b.date||"").localeCompare(a.date||"")||(b.createdAt||"").localeCompare(a.createdAt||""));
 const issues=activeItems().filter(x=>!isManagement(x)).filter(x=>(!q||[x.site,x.title,x.summary,x.action,x.shift].join(" ").toLowerCase().includes(q))&&(!shift||x.shift===shift)&&(!site||x.site===site)).sort((a,b)=>Number(reviewDue(b))-Number(reviewDue(a))||byRecent(a,b));
 const shown=passdownView==="posts"?posts:passdownView==="due"?issues.filter(reviewDue):issues;
 document.getElementById("allList").classList.toggle("hidden",passdownView!=="posts");
 document.getElementById("issueList").classList.toggle("hidden",passdownView==="posts");
 document.querySelectorAll("[data-pass-view]").forEach(b=>b.classList.toggle("active",b.dataset.passView===passdownView));
 document.getElementById("passdownViewDescription").textContent=passdownView==="posts"?"Complete handovers shown as individual posts · expand any post to read it":passdownView==="due"?"Issues whose 12-hour review is due · overdue issues remain open":"Open issue tracker · update, confirm active, change priority or resolve";
 document.getElementById("resultCount").textContent=passdownView==="posts"?shown.length+" shift post(s)":shown.length+(passdownView==="due"?" review(s) due":" open issue(s)");
 document.getElementById("allList").innerHTML=passdownView!=="posts"?"":posts.map(p=>{const body=String(p.text||"");const preview=body.split(/\r?\n/).map(s=>s.trim()).find(Boolean)||"Open this post to read the complete shift handover.";return `<details class="full-passdown-card"><summary class="full-passdown-summary"><div class="full-passdown-kicker">${esc(p.shift)} · ${formatDate(p.date)}</div><div class="full-passdown-titleline"><h2>${esc(p.title)}</h2><span class="post-expand-label">Read handover <span>＋</span></span></div><p class="full-passdown-preview">${esc(preview)}</p><span class="full-passdown-count">${p.itemCount||0} tracked update${p.itemCount===1?"":"s"}</span></summary><div class="full-passdown-body">${esc(body)}</div></details>`}).join("")||'<div class="empty">No complete passdowns have been submitted yet. Select “Submit passdown” to add the first one.</div>';
 document.getElementById("issueList").innerHTML=passdownView==="posts"?"":shown.map(card).join("")||'<div class="empty">No issues match this view and its filters.</div>';
}
let selectedSite="";
function renderSiteDetail(){
 const siteSelect=document.getElementById("siteDetailSelect"),dateSelect=document.getElementById("siteDateSelect");
 const sites=[...new Set([...SITE_DIRECTORY.map(s=>s.name),...data.map(x=>x.site)])].filter(Boolean).sort();
 if(siteSelect){siteSelect.innerHTML='<option value="">Choose a site…</option>'+sites.map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join("");siteSelect.value=selectedSite;}
 const items=data.filter(x=>x.site===selectedSite);
 const dates=[...new Set(items.map(x=>x.updated||x.date).filter(Boolean))].sort().reverse();
 if(dateSelect){const val=dateSelect.value;dateSelect.innerHTML='<option value="">All dates</option>'+dates.map(d=>`<option value="${esc(d)}">${formatDate(d)}</option>`).join("");dateSelect.value=dates.includes(val)?val:"";}
 const chosenDate=dateSelect?.value||"";
 const visible=items.filter(x=>!chosenDate||(x.updated||x.date)===chosenDate).sort((a,b)=>(b.updated||b.date||"").localeCompare(a.updated||a.date||"")||byRecent(a,b));
 document.getElementById("siteDetailTitle").textContent=selectedSite||"Select a site";
 document.getElementById("siteDetailSubtitle").textContent=selectedSite?(chosenDate?"Communications dated "+formatDate(chosenDate):"Active and historical communications for this site"):"Choose a site above or select one of the site cards.";
 document.getElementById("siteDetailCount").textContent=visible.length+" update"+(visible.length===1?"":"s");
 document.getElementById("siteDetailList").innerHTML=selectedSite?(visible.map(x=>`<article class="site-issue-row site-issue-hovercard" data-id="${esc(x.id)}"><div class="site-issue-date">${formatDate(x.updated||x.date)}</div><div class="site-issue-main"><div class="site-issue-title">${esc(x.title)}</div><p>${esc(x.summary||"No description provided.")}</p><div class="site-issue-meta"><span class="priority-tag ${priorityClass(x.priority)}">${esc(x.priority||"General")}</span><span class="status ${statusClass(x.status)}">${esc(x.status||"Active")}</span><span>${esc(x.type||x.category||"Shift update")}</span></div></div><span class="site-issue-open">View details →</span><div class="site-issue-hover-popup" role="tooltip"><div class="site-hover-top"><strong>${esc(x.title)}</strong><span class="status ${statusClass(x.status)}">${esc(x.status||"Active")}</span></div><p>${esc(x.summary||"No description provided.")}</p><div class="site-hover-meta"><span><b>Priority:</b> ${esc(x.priority||"General")}</span><span><b>Last updated:</b> ${formatDate(x.updated||x.date)}</span></div>${x.action?`<div class="site-hover-action"><b>Next action:</b> ${esc(x.action)}</div>`:""}<small>Click the issue to open full details and history.</small></div></article>`).join("")||'<div class="empty">No communications found for this site and date.</div>'):'<div class="empty">Select a site to view its communications.</div>';
}
function renderSites(){const sites=[...new Set([...SITE_DIRECTORY.map(s=>s.name),...data.map(x=>x.site)])].filter(Boolean).sort();document.getElementById("siteCards").innerHTML=sites.map(s=>{const items=activeItems().filter(x=>x.site===s);const meta=SITE_DIRECTORY.find(x=>x.name===s);return `<article class="site-card ${selectedSite===s?"selected":""}" data-site="${esc(s)}"><h3>${esc(s)}</h3><p>${meta?`<span class="site-type">${esc(meta.genType)}</span> · `:""}${items.length?items.length+" active communication(s)":"No active communications"}</p><div class="site-card-bottom"><span>View site communications</span><strong>Open →</strong></div></article>`}).join("");renderSiteDetail()}
function renderROC(){const q=(document.getElementById("rocSearch")?.value||"").toLowerCase(),site=document.getElementById("rocSite")?.value||"";const list=data.filter(isManagement).filter(x=>(!q||[x.site,x.title,x.summary,x.action,x.type,x.withdrawalReason].join(" ").toLowerCase().includes(q))&&(!site||x.site===site)).sort((a,b)=>(b.amendedAt||b.updated||b.date||"").localeCompare(a.amendedAt||a.updated||a.date||""));document.getElementById("rocCount").textContent=list.length+" management updates";const pending=list.filter(x=>x.ackRequired&&!(x.acknowledgements||[]).length).length;const alert=document.getElementById("managementAlertBanner");if(alert){alert.classList.toggle("hidden",pending===0);alert.textContent=pending?`${pending} new management communication(s) awaiting your acknowledgement`:"";}document.getElementById("rocList").innerHTML=list.map(x=>`<article class="management-post ${x.withdrawnAt?"management-withdrawn":""}" data-id="${esc(x.id)}"><div class="management-post-head"><div><div class="management-kicker">${esc(x.type||"Management update")} · ${esc(x.site||"All sites")}</div><h2>${esc(x.title)}</h2></div><span class="${x.withdrawnAt?"withdrawn-pill":"standing-pill"}">${x.withdrawnAt?"NO LONGER VALID":"STANDING · NO EXPIRY"}</span></div>${x.withdrawnAt?`<div class="withdrawal-notice"><b>This procedure / update is no longer valid.</b><br>Withdrawn ${new Date(x.withdrawnAt).toLocaleString()}${x.withdrawnBy?` · by ${esc(x.withdrawnBy)}`:""}${x.withdrawalReason?`<br>Reason: ${esc(x.withdrawalReason)}`:""}</div>`:""}<p class="management-current">${esc(x.summary)}</p><div class="management-ack-panel ${x.ackRequired?"ack-required":"ack-info"}"><div class="management-ack-head"><b>${x.ackRequired?"Operator acknowledgement required":"Informational communication"}</b><span>${(x.acknowledgements||[]).length} acknowledged</span></div>${(x.acknowledgements||[]).length?`<div class="acknowledged-names">Seen by: ${(x.acknowledgements||[]).map(v=>esc(v.operator)+" · "+esc(v.at)).join("; ")}</div>`:""}${x.ackRequired?`<button class="mini-action ack-management-btn" data-management-ack="${esc(x.id)}">✓ Acknowledge communication</button>`:""}<div class="management-thread">${(x.thread||[]).map(t=>`<p><b>${esc(t.author)}:</b> ${esc(t.message)} <small>${esc(t.at)}</small></p>`).join("")}</div><div class="management-reply-row"><input class="management-reply-input" data-management-reply-input="${esc(x.id)}" placeholder="Reply or ask a question…"><button class="mini-action" data-management-reply="${esc(x.id)}">Reply</button></div></div>${x.action?`<p class="management-action"><b>Action:</b> ${esc(x.action)}</p>`:""}<div class="management-post-foot"><span>${x.amendedAt?`Amended ${new Date(x.amendedAt).toLocaleString()}`:`Issued ${formatDate(x.date)}`}${x.amendedBy?` · by ${esc(x.amendedBy)}`:""}</span><div class="management-controls">${x.withdrawnAt?`<button class="mini-action management-restore" data-management-restore="${esc(x.id)}">Restore as valid</button>`:`<button class="mini-action management-withdraw-btn" data-management-withdraw="${esc(x.id)}">Mark no longer valid</button>`}<button class="mini-action management-amend" data-management-amend="${esc(x.id)}" ${x.withdrawnAt?"disabled":""}>Amend update</button></div></div>${(x.amendments||[]).length?`<details class="amendment-history"><summary>Previous versions · ${(x.amendments||[]).length}</summary>${[...(x.amendments||[])].reverse().map((v,i)=>`<div class="amendment-version"><b>Previous version ${x.amendments.length-i}</b><small>${esc(v.at||"")} ${v.by?`· ${esc(v.by)}`:""}</small><h4>${esc(v.title||"")}</h4><p>${esc(v.summary||"")}</p>${v.action?`<p><b>Action:</b> ${esc(v.action)}</p>`:""}</div>`).join("")}</details>`:""}</article>`).join("")||'<div class="empty">No ROC or management information has been submitted yet.</div>'}
function openModal(id){document.getElementById(id).classList.add("open");document.getElementById(id).setAttribute("aria-hidden","false")}
function closeModal(id){document.getElementById(id).classList.remove("open");document.getElementById(id).setAttribute("aria-hidden","true")}
function openDetail(id){const x=data.find(y=>y.id===id);if(!x)return;currentDetail=id;document.getElementById("detailTitle").textContent=x.title;document.getElementById("detailEyebrow").textContent=x.site.toUpperCase()+" · "+x.category.toUpperCase();document.getElementById("detailMeta").textContent=`${x.shift} · First reported ${formatDate(x.date)} · Updated ${formatDate(x.updated)}`;document.getElementById("detailBody").innerHTML=`
 <div class="detail-section"><h4>Communication type</h4><p>${esc(x.type||"Shift passdown")} · ${esc(x.section||"Ongoing")}</p></div><div class="detail-section"><h4>Current situation</h4><p>${esc(x.summary)}</p></div>
 <div class="detail-section"><h4>Operational impact</h4><p>${esc(x.impact||"Not specified.")}</p></div>
 <div class="detail-section"><h4>Next shift action</h4><p>${esc(x.action||"No specific action stated.")}</p></div>
 <div class="detail-section"><h4>Attachments</h4><p>${(x.attachments||[]).length?(x.attachments||[]).map(a=>esc(a.name)).join(" · "):"No attachments."}</p></div><div class="detail-section"><h4>Update history</h4>${(x.history||[]).map(h=>`<p style="padding:6px 0;border-bottom:1px solid #f0f2f4">${esc(h)}</p>`).join("")}</div>
 <div class="field"><label>Append a shift update</label><textarea id="detailUpdate" placeholder="Add new information for the next shift…"></textarea></div>
 <div class="form-grid"><label>Priority<select id="editPriority">${["Critical","High","Medium","Low","General"].map(v=>`<option ${x.priority===v?"selected":""}>${v}</option>`).join("")}</select></label><label>Status<select id="editStatus">${["Active","Monitoring","Awaiting Update","Resolved","Closed"].map(v=>`<option ${x.status===v?"selected":""}>${v}</option>`).join("")}</select></label></div>
 <label class="field-label" style="display:block;margin-top:12px">Passdown section (move freely between sections)<select id="editSection" style="display:block;width:100%;margin-top:6px;padding:9px;border:1px solid #e4eaf0;border-radius:7px">${["Must Know","Ongoing","General Information","Standing Information"].map(v=>`<option ${x.section===v?"selected":""}>${v}</option>`).join("")}</select><small style="display:block;color:#718096;margin-top:5px">Any communication can be moved to any section. Set its priority independently; for example, Critical + Ongoing or Low + Must Know.</small></label><div class="detail-actions"><button class="primary-btn" id="saveDetail">Save update</button><button class="secondary-btn" id="closeDetail">Close communication</button></div>`;
 openModal("detailModal");
 document.getElementById("saveDetail").onclick=()=>{const note=document.getElementById("detailUpdate").value.trim();const oldPriority=x.priority,oldStatus=x.status,oldSection=x.section||"Ongoing";const nextPriority=document.getElementById("editPriority").value,nextStatus=document.getElementById("editStatus").value,nextSection=document.getElementById("editSection").value;const changes=[];if(oldPriority!==nextPriority)changes.push(`priority changed from ${oldPriority} to ${nextPriority}`);if(oldSection!==nextSection)changes.push(`section moved from ${oldSection} to ${nextSection}`);if(oldStatus!==nextStatus)changes.push(`status changed from ${oldStatus} to ${nextStatus}`);x.priority=nextPriority;x.status=nextStatus;x.section=nextSection;if(note){x.history.push(new Date().toLocaleString()+" — "+note);x.summary=note}if(changes.length||note){x.updated=new Date().toISOString().slice(0,10);x.history.push(new Date().toLocaleString()+" — "+(changes.length?changes.join("; "):"Communication details updated.")+(note?" · Shift update added.":""));}saveData();addNotification("Communication updated",`${x.site}: ${x.title}${changes.length?" — "+changes.join("; "):" was updated."}`,"info");closeModal("detailModal");render();};
 document.getElementById("closeDetail").onclick=()=>{x.status="Closed";x.updated=new Date().toISOString().slice(0,10);x.history.push(new Date().toLocaleString()+" — Communication closed.");saveData();closeModal("detailModal");toast("Communication closed and retained in history")};
}
function openPaste(forceROC=false){
 const shiftNow=shiftContext();submissionMode=forceROC?"management":"operator";
 document.getElementById("reportDate").value=shiftNow.date;
 document.getElementById("reportShift").value=forceROC?"ROC":shiftNow.shift;
 proposed=[];document.getElementById("reviewArea").classList.add("hidden");document.getElementById("reviewArea").innerHTML="";
 document.getElementById("managementFields").classList.toggle("hidden",!forceROC);
 document.getElementById("pasteTitle").textContent=forceROC?"Post management communication":"Paste your passdown";
 document.getElementById("pasteTitle").closest(".modal-head").querySelector(".eyebrow").textContent=forceROC?"MANAGEMENT COMMUNICATION":"NEW SHIFT SUBMISSION";
 document.getElementById("reportType").value=forceROC?"Management update":"Shift passdown";
 document.getElementById("submissionHelper").textContent=forceROC?"Management updates are published separately from operator passdowns.":"Submit as written. You can optionally organise the report first.";
 document.getElementById("analyzeBtn").textContent=forceROC?"Publish management update":"Submit passdown";
 document.getElementById("organizeOptionalBtn").classList.toggle("hidden",forceROC);
 openModal("pasteModal");
}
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
function editDistance(a,b){
 const prev=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){let diag=prev[0];prev[0]=i;for(let j=1;j<=b.length;j++){const old=prev[j];prev[j]=Math.min(prev[j]+1,prev[j-1]+1,diag+(a[i-1]===b[j-1]?0:1));diag=old;}}
 return prev[b.length];
}
function inferClosestSite(text){
 const exact=detectSiteInText(text);if(exact)return exact;
 const words=(text.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(w=>w.length>=3);
 let best="",bestScore=0;
 SITE_DIRECTORY.forEach(site=>{
   const parts=site.name.toLowerCase().match(/[a-z0-9]+/g)||[];
   let score=0;
   parts.forEach(part=>{
     if(words.includes(part)){score+=1;return;}
     const near=words.some(w=>Math.min(w.length,part.length)>=4&&editDistance(w,part)<=1);
     if(near)score+=0.8;
   });
   score=score/Math.max(1,parts.length);
   if(score>bestScore){bestScore=score;best=site.name;}
 });
 return bestScore>=0.8?best:"Unassigned";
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
function submitManagementUpdate(){
 const title=(document.getElementById("reportText").value.trim().split(/\r?\n/).find(x=>x.trim())||"Management communication").replace(/^#\\s*/,"");
 const text=document.getElementById("reportText").value.trim();
 const authorChoice=document.getElementById("managementAuthorSelect").value;
 const author=authorChoice==="custom"?document.getElementById("managementCustomAuthor").value.trim():authorChoice;
 if(!author){toast("Please select or enter who is posting this update.");return;}
 if(!text){toast("Please enter the management communication.");return;}
 const date=document.getElementById("reportDate").value||shiftContext().date;
 const ackRequired=document.getElementById("managementAckMode").value==="required";
 const item={id:"m"+Date.now(),managementUpdate:true,site:"All sites",title,summary:text,action:"",type:"Management update",category:"Management update",priority:"High",section:"Management",status:"Active",date,updated:date,shift:"Management",submittedBy:author,ackRequired,acknowledgements:[],thread:[],history:[`Published by ${author} on ${new Date().toLocaleString()}`]};
 data.unshift(item);saveData();renderROC();
 closeModal("pasteModal");document.getElementById("reportText").value="";
 document.getElementById("managementAuthorSelect").value="";document.getElementById("managementCustomAuthor").value="";
 showPage("roc");
 toast("Management communication published.");
}
function applyOrganizedProposals(date,shift){
 if(!Array.isArray(proposed)||!proposed.length)return {created:0,updated:0};
 let created=0,updated=0;
 const type=document.getElementById("reportType")?.value||"Shift passdown";
 const priority=document.getElementById("reportPriority")?.value||"Medium";
 const files=[...(document.getElementById("reportFiles")?.files||[])].map(f=>({name:f.name,type:f.type,size:f.size}));
 proposed.forEach(p=>{
  const summary=String(p.summary||"").trim();
  if(!summary)return;
  const site=SITE_DIRECTORY.some(s=>s.name===p.site)?p.site:"Unassigned";
  const match=p.action==="Update existing"&&p.match?data.find(x=>x.id===p.match.id):null;
  if(match&&!isManagement(match)&&!["Resolved","Closed"].includes(match.status)){
   match.summary=summary;match.type=type;match.attachments=[...(match.attachments||[]),...files];match.updated=date;match.shift=shift;
   match.history=[...(match.history||[]),`${shift} ${date} — ${summary}`];updated++;
  }else{
   data.unshift({id:"c"+Date.now()+Math.random().toString(16).slice(2,7),site,title:p.title||"Untitled communication",category:type,type,priority:priority==="General"?"Low":priority,section:type==="Standing information"?"Standing Information":priority==="Critical"||priority==="High"?"Must Know":priority==="General"?"General Information":"Ongoing",attachments:files,status:"Active",summary,impact:"Not specified in source report.",action:"Review and determine whether follow-up is required.",shift,date,updated:date,history:[`${shift} ${date} — ${summary}`]});created++;
  }
 });
 saveData();
 return {created,updated};
}
function submitPassdownNow(){
 if(submissionMode==="management"){submitManagementUpdate();return;}
 const button=document.getElementById("analyzeBtn");
 if(button){button.disabled=true;button.textContent="Submitting…";}
 let savedPost=null;
 try{
  const dateInput=document.getElementById("reportDate"),shiftInput=document.getElementById("reportShift"),textInput=document.getElementById("reportText");
  const date=(dateInput&&dateInput.value)||new Date().toISOString().slice(0,10);
  const shift=(shiftInput&&shiftInput.value)||shiftContext().shift;
  const originalText=(textInput&&textInput.value||"").trim();
  const organised=applyOrganizedProposals(date,shift);
  const firstLine=originalText.split(/\r?\n/).map(line=>line.trim()).find(Boolean)||`${shift} passdown`;
  savedPost={id:"p"+Date.now(),title:firstLine.replace(/^#\\s*/,""),text:originalText,shift,date,itemCount:organised.created+organised.updated,createdAt:new Date().toISOString()};
  const existing=JSON.parse(localStorage.getItem(PASSDOWN_KEY)||"[]");
  existing.unshift(savedPost);
  localStorage.setItem(PASSDOWN_KEY,JSON.stringify(existing));
  passdownRecords=existing;
 }catch(err){
  console.error("Passdown save error:",err);
  toast("Could not save passdown: "+(err&&err.message?err.message:"storage error"));
  if(button){button.disabled=false;button.textContent="Submit passdown";}
  return;
 }
 // Refresh the Overview's current-shift panel from the just-saved record before navigating.
 try{
  renderOverviewPassdown();
  document.querySelectorAll(".page").forEach(page=>page.classList.toggle("active",page.id==="page-overview"));
  document.querySelectorAll(".nav-item[data-page]").forEach(nav=>nav.classList.toggle("active",nav.dataset.page==="overview"));
  const crumb=document.getElementById("crumbCurrent");if(crumb)crumb.textContent="Overview";
  const sidebar=document.getElementById("sidebar");if(sidebar)sidebar.classList.remove("open");
  window.scrollTo(0,0);
 }catch(err){console.error("Passdown saved, but Overview refresh failed:",err);}
 const modal=document.getElementById("pasteModal");if(modal){modal.classList.remove("open");modal.setAttribute("aria-hidden","true");}
 const review=document.getElementById("reviewArea");if(review){review.classList.add("hidden");review.innerHTML="";}
 const textInput=document.getElementById("reportText");if(textInput)textInput.value="";
 const fileInput=document.getElementById("reportFiles");if(fileInput)fileInput.value="";
 const toastEl=document.getElementById("toast");
 if(toastEl){toastEl.textContent="✓ Passdown submitted successfully — the Overview has been updated.";toastEl.classList.add("show");}
 if(button){button.disabled=false;button.textContent="Submit passdown";}
 try{addNotification(`${savedPost.shift} passdown submitted`,"Your handover is now reflected on the Overview.","success");}catch(err){console.warn("Notification could not be displayed",err);}
}
function analyze(){
 const text=document.getElementById("reportText").value.trim();
 if(!text){proposed=[];publishProposals();return;}
 proposed=parseReport(text).map(p=>{
   const site=p.site||inferClosestSite(p.title+" "+p.summary);
   const candidates=data.filter(x=>x.site.toLowerCase()===site.toLowerCase()&&!["Closed","Resolved"].includes(x.status));
   let best=null,score=0;
   candidates.forEach(x=>{const v=similarity(p.title+" "+p.summary,x.title+" "+x.summary);if(v>score){score=v;best=x}});
   return {...p,site,match:best&&score>=.28?best:null,confidence:best&&score>=.55?"High":best&&score>=.28?"Review":"New",action:best&&score>=.28?"Update existing":"Create new"};
 });
 publishProposals();
}
function publishProposals(){proposed.forEach(p=>{if(!p.site||(p.site!=="ROC"&&p.site!=="Unassigned"&&!SITE_DIRECTORY.some(s=>s.name===p.site)))p.site=inferClosestSite((p.title||"")+" "+(p.summary||""));if(!p.title||!p.title.trim())p.title="Untitled communication";if(!p.summary||!p.summary.trim())p.summary="No details entered."});const date=document.getElementById("reportDate").value,shift=document.getElementById("reportShift").value;const originalText=document.getElementById("reportText").value.trim();const firstLine=originalText.split(/\r?\n/).map(x=>x.trim()).find(Boolean)||`${shift} ${date}`;passdownRecords.unshift({id:"p"+Date.now(),title:firstLine.replace(/^#\s*/,""),text:originalText,shift,date,itemCount:proposed.length,createdAt:new Date().toISOString()});localStorage.setItem(PASSDOWN_KEY,JSON.stringify(passdownRecords));let added=0,updated=0;const type=document.getElementById("reportType")?.value||"Shift passdown";const priority=document.getElementById("reportPriority")?.value||"Medium";const files=[...(document.getElementById("reportFiles")?.files||[])].map(f=>({name:f.name,type:f.type,size:f.size}));proposed.forEach(p=>{if(!p.summary||p.summary==="No details entered.")return;if(p.action==="Update existing"&&p.match&&p.match.site===p.site){p.match.summary=p.summary;p.match.type=type;p.match.attachments=[...(p.match.attachments||[]),...files];p.match.updated=date;p.match.shift=shift;p.match.history.push(shift+" "+date+" — "+p.summary);updated++}else{data.unshift({id:"c"+Date.now()+Math.random().toString(16).slice(2,6),site:p.site,title:p.title,category:type,type,priority:priority==="General"?"Low":priority,section:type==="Standing information"?"Standing Information":priority==="Critical"||priority==="High"?"Must Know":priority==="General"?"General Information":"Ongoing",attachments:files,status:"Active",summary:p.summary,impact:"Not specified in source report.",action:"Review and determine whether follow-up is required.",shift,date,updated:date,history:[shift+" "+date+" — "+p.summary]});added++}});saveData();const critical=proposed.filter(p=>p.action==="Create new"&&(priority==="Critical"||priority==="High")).length;addNotification(`${shift} passdown submitted`,proposed.length?`${added} new communication(s) and ${updated} update(s) submitted${critical?`; ${critical} high-priority item(s)`: ""}.`:"Blank shift passdown record saved; no individual communications were added.","success");closeModal("pasteModal");toast(proposed.length?"Passdown submitted successfully.":"Blank passdown submitted successfully.");}
document.getElementById("saveManagementAmendment").addEventListener("click",()=>{const x=data.find(y=>y.id===document.getElementById("amendManagementId").value);if(!x)return;const title=document.getElementById("amendManagementName").value.trim(),summary=document.getElementById("amendManagementText").value.trim(),action=document.getElementById("amendManagementAction").value.trim();if(!title||!summary){toast("A title and instruction are required.");return}const changed=title!==x.title||summary!==x.summary||action!==(x.action||"");if(!changed){closeModal("amendManagementModal");return}x.amendments=[...(x.amendments||[]),{title:x.title,summary:x.summary,action:x.action||"",at:new Date().toLocaleString(),by:"Management"}];x.title=title;x.summary=summary;x.action=action;x.amendedAt=new Date().toISOString();x.amendedBy="Management";x.updated=new Date().toISOString().slice(0,10);x.history=[...(x.history||[]),`Management amendment saved ${new Date().toLocaleString()}`];saveData();closeModal("amendManagementModal");render();toast("Management update amended. Previous version retained.");});
document.addEventListener("click",e=>{
 const ack=e.target.closest("[data-management-ack]");if(ack){const x=data.find(v=>v.id===ack.dataset.managementAck);if(x){const operator=prompt("Enter your name to acknowledge this communication:");if(!operator||!operator.trim())return;x.acknowledgements=[...(x.acknowledgements||[]),{operator:operator.trim(),at:new Date().toLocaleString()}];x.history=[...(x.history||[]),"Acknowledged by "+operator.trim()+" on "+new Date().toLocaleString()];saveData();renderROC();toast("Management communication acknowledged.");}return;}
 const reply=e.target.closest("[data-management-reply]");if(reply){const x=data.find(v=>v.id===reply.dataset.managementReply);const input=document.querySelector(`[data-management-reply-input="${reply.dataset.managementReply}"]`);if(x&&input&&input.value.trim()){x.thread=[...(x.thread||[]),{author:(prompt("Enter your name for this reply:")||"Operator"),message:input.value.trim(),at:new Date().toLocaleString()}];saveData();renderROC();toast("Reply added to communication thread.");}return;}
 const issueAction=e.target.closest("[data-issue-action]");if(issueAction){e.preventDefault();e.stopPropagation();const item=data.find(x=>x.id===issueAction.dataset.id);if(!item)return;const action=issueAction.dataset.issueAction;if(action==="update"){openDetail(item.id);return}if(action==="active"){const now=new Date().toISOString();item.lastReviewedAt=now;item.reviewBy="Operator";item.history=[...(item.history||[]),`Confirmed still active on ${new Date(now).toLocaleString()}`];item.updated=now.slice(0,10);saveData();addNotification("Issue review recorded",`${item.site}: ${item.title} confirmed active. Next review in 12 hours.`,"success");return}if(action==="resolve"){const note=prompt("Add a short resolution note (required):");if(!note||!note.trim())return;item.status="Resolved";item.resolvedAt=new Date().toISOString();item.history=[...(item.history||[]),`Resolved: ${note.trim()} — ${new Date().toLocaleString()}`];item.updated=new Date().toISOString().slice(0,10);saveData();addNotification("Issue resolved",`${item.site}: ${item.title} moved to History.`,"success");return}}if(e.target.closest(".quick-edit"))return;const page=e.target.closest("[data-page]");if(page){showPage(page.dataset.page);return}const action=e.target.closest("[data-action]");if(action){openPaste(action.dataset.action==="roc");return}const close=e.target.closest("[data-close]");if(close){closeModal(close.dataset.close);return}const withdraw=e.target.closest("[data-management-withdraw]");if(withdraw){e.preventDefault();e.stopPropagation();const x=data.find(y=>y.id===withdraw.dataset.managementWithdraw);if(!x)return;if(!confirm("Mark this management update as NO LONGER VALID? It will remain in the record with a visible warning, rather than being permanently erased."))return;const reason=prompt("Optional: explain why this procedure or update is no longer valid.");x.withdrawnAt=new Date().toISOString();x.withdrawnBy="Management";x.withdrawalReason=(reason||"").trim();x.history=[...(x.history||[]),`Marked NO LONGER VALID by Management on ${new Date(x.withdrawnAt).toLocaleString()}${x.withdrawalReason?" — "+x.withdrawalReason:""}`];x.updated=x.withdrawnAt.slice(0,10);saveData();addNotification("Management update withdrawn",`${x.title} (${x.site||"All sites"}) is no longer valid. ${x.withdrawalReason||"Please refer to current management guidance."}`,"warning");render();toast("Marked no longer valid. A notice was added.");return}const restore=e.target.closest("[data-management-restore]");if(restore){e.preventDefault();e.stopPropagation();const x=data.find(y=>y.id===restore.dataset.managementRestore);if(!x)return;if(!confirm("Restore this management update as current and valid?"))return;const prior=x.withdrawnAt;x.withdrawnAt=null;x.withdrawnBy=null;x.withdrawalReason="";x.history=[...(x.history||[]),`Restored as valid by Management on ${new Date().toLocaleString()} (previously withdrawn ${prior?new Date(prior).toLocaleString():""})`];x.updated=new Date().toISOString().slice(0,10);saveData();addNotification("Management update restored",`${x.title} (${x.site||"All sites"}) is current and valid again.`,"info");render();toast("Management update restored.");return}const amend=e.target.closest("[data-management-amend]");if(amend){const x=data.find(y=>y.id===amend.dataset.managementAmend);if(!x)return;document.getElementById("amendManagementId").value=x.id;document.getElementById("amendManagementName").value=x.title||"";document.getElementById("amendManagementText").value=x.summary||"";document.getElementById("amendManagementAction").value=x.action||"";openModal("amendManagementModal");return}const row=e.target.closest("[data-id]");if(row){openDetail(row.dataset.id);return}const site=e.target.closest("[data-site]");if(site){selectedSite=site.dataset.site;showPage("sites");renderSites();return}});
document.addEventListener("change",e=>{const control=e.target.closest(".quick-section,.quick-priority");if(!control)return;const item=data.find(x=>x.id===control.dataset.id);if(!item)return;const old=control.classList.contains("quick-section")?item.section:item.priority;const field=control.classList.contains("quick-section")?"section":"priority";const next=control.value;if(old===next)return;item[field]=next;item.updated=new Date().toISOString().slice(0,10);item.history=[...(item.history||[]),`${field==="section"?"Section":"Priority"} changed from ${old} to ${next} on ${new Date().toLocaleString()}`];saveData();addNotification("Communication updated",`${item.site}: ${item.title} — ${field} changed to ${next}.`,"info");render();});
document.getElementById("analyzeBtn").addEventListener("click",submitPassdownNow);
document.getElementById("organizeOptionalBtn").addEventListener("click",()=>{
 const text=document.getElementById("reportText").value.trim();
 const area=document.getElementById("reviewArea");
 if(!text){proposed=[];area.classList.add("hidden");area.innerHTML="";toast("Paste the shift report before organising it.");return;}
 const parsed=parseReport(text);
 if(!parsed.length){proposed=[];area.classList.remove("hidden");area.innerHTML='<div class="review-card"><b>No separate communications found</b><p>Try putting each site update on its own line, for example: “Avalon: inverter alarm remains under investigation.” You can still submit the full report as written.</p></div>';return;}
 proposed=parsed.map(p=>{
  const site=p.site||inferClosestSite((p.title||"")+" "+(p.summary||""));
  const candidates=data.filter(x=>!isManagement(x)&&x.site===site&&!["Resolved","Closed"].includes(x.status));
  let best=null,score=0;candidates.forEach(x=>{const v=similarity((p.title||"")+" "+(p.summary||""),(x.title||"")+" "+(x.summary||""));if(v>score){score=v;best=x;}});
  const match=best&&score>=.34?best:null;
  return {...p,site,match,action:match?"Update existing":"Create new",confidence:match?"Possible match":"New communication"};
 });
 area.classList.remove("hidden");
 area.innerHTML='<div class="review-card"><b>Organiser preview</b><p>'+proposed.length+' communication(s) detected. Nothing has been changed yet. Review the site and suggested action below, then select “Submit passdown” to save these organised items with the original report.</p>'+proposed.map((p,i)=>'<div class="organizer-preview-row"><b>'+esc(p.title||"Untitled communication")+'</b><p>'+esc(p.summary||"")+'</p><small>Site: '+esc(p.site||"Unassigned")+' · '+esc(p.confidence)+'</small></div>').join("")+'</div>';
 toast("Organiser preview ready. Submit the passdown to apply it.");
});
document.getElementById("managementAuthorSelect").addEventListener("change",e=>document.getElementById("managementCustomAuthorWrap").classList.toggle("hidden",e.target.value!=="custom"));
document.getElementById("notificationButton").addEventListener("click",()=>document.getElementById("notificationPanel").classList.toggle("hidden"));
document.getElementById("clearNotifications").addEventListener("click",()=>{notifications=[];localStorage.setItem(NOTIFICATION_KEY,"[]");renderNotifications();});
renderNotifications();
["searchInput","passdownShiftFilter","passdownSiteFilter"].forEach(id=>document.getElementById(id).addEventListener("input",renderAll));
document.addEventListener("click",e=>{const view=e.target.closest("[data-pass-view]");if(view){passdownView=view.dataset.passView;renderAll();}});
["rocSearch","rocSite"].forEach(id=>document.getElementById(id).addEventListener("input",renderROC));
document.getElementById("siteDetailSelect").addEventListener("change",e=>{selectedSite=e.target.value;renderSites();});
document.getElementById("siteDateSelect").addEventListener("change",renderSiteDetail);
["historySearch","historySite"].forEach(id=>document.getElementById(id).addEventListener("input",renderHistory));
const overviewLayout=document.getElementById("overviewLayoutSelect");
if(overviewLayout){overviewLayout.addEventListener("change",e=>applyOverviewLayout(e.target.value));let savedLayout="balanced";try{savedLayout=localStorage.getItem("shift-turnover-overview-layout")||"balanced"}catch(e){}applyOverviewLayout(savedLayout);}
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
initBriefingVoice();
setInterval(()=>{if(document.getElementById("page-communications")?.classList.contains("active"))renderAll();if(document.getElementById("page-overview")?.classList.contains("active"))renderOverviewPassdown();},60000);

function applyOverviewLayout(mode){
 const page=document.getElementById("page-overview");
 if(!page)return;
 const valid=["compact","balanced","detailed"].includes(mode)?mode:"balanced";
 page.classList.remove("overview-compact","overview-balanced","overview-detailed");
 page.classList.add("overview-"+valid);
 const select=document.getElementById("overviewLayoutSelect");
 if(select)select.value=valid;
 try{localStorage.setItem("shift-turnover-overview-layout",valid)}catch(e){}
}
