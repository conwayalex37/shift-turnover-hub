const STORAGE_KEY = "shift-turnover-hub-sites-v3";
const SITE_DIRECTORY = [
  { name: "HARQ 1/2", genType: "S&B +S" },
  { name: "Origin", genType: "Wind" },
  { name: "Nicolis", genType: "Solar" },
  { name: "Tropico", genType: "Solar" },
  { name: "Avalon", genType: "Solar" },
  { name: "Goleta", genType: "BESS" },
  { name: "Diablo", genType: "Wind" },
  { name: "Dufferin", genType: "Wind" },
  { name: "Lindahl", genType: "Wind" },
  { name: "McLeans", genType: "Wind" },
  { name: "Goodwell", genType: "Wind" },
  { name: "Campbell", genType: "Wind" },
  { name: "Brule", genType: "Wind" },
  { name: "Aurora", genType: "Wind" },
  { name: "Oak Tree", genType: "Wind" },
  { name: "IS245", genType: "BESS" },
  { name: "Blackwell", genType: "Solar" },
  { name: "Lost Hills 2", genType: "Solar" },
  { name: "Northstar", genType: "Solar" },
  { name: "COSO", genType: "BESS" },
  { name: "Farmersville", genType: "Solar" },
  { name: "Hanford", genType: "Solar" },
  { name: "Losthills 1", genType: "Solar" },
  { name: "Porterville", genType: "Solar" },
  { name: "Tulare", genType: "Solar" },
  { name: "Prairie Rose", genType: "Wind" },
  { name: "Rocky Ridge", genType: "Wind" },
  { name: "Maricopa 1/2", genType: "S&B x 2" },
  { name: "Angel Fire", genType: "S&B" },
  { name: "Taos Mesa", genType: "S&B" },
  { name: "Winchester 1/2", genType: "S&B x 2" },
  { name: "CFLATS 1/2/3", genType: "S&B x 2" },
  { name: "Ferdinand", genType: "BESS" },
  { name: "Kuna", genType: "BESS" },
  { name: "Pediment", genType: "BESS" },
  { name: "Bypass", genType: "BESS" },
  { name: "Peregrine", genType: "BESS" },
  { name: "Hedley", genType: "BESS" },
  { name: "Elora", genType: "BESS" },
  { name: "Vidal", genType: "S&B" },
  { name: "Village", genType: "BESS" },
  { name: "Williams", genType: "BESS" },
  { name: "Fletcher", genType: "BESS" },
  { name: "Gabriel", genType: "BESS" },
];
function shiftContext(now = arizona()) {
  const hour = now.getHours(),
    isDay = hour >= 6 && hour < 18;
  const anchor = new Date(now);
  if (hour < 6) anchor.setDate(anchor.getDate() - 1);
  const date =
    anchor.getFullYear() +
    "-" +
    String(anchor.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(anchor.getDate()).padStart(2, "0");
  return {
    shift: isDay ? "Day Shift" : "Night Shift",
    date,
    label: isDay ? "6:00 AM – 6:00 PM" : "6:00 PM – 6:00 AM",
    next: isDay ? "Night Shift" : "Day Shift",
  };
}

const PASSDOWN_KEY = "shift-turnover-hub-full-passdowns-v1",
  NOTE_KEY = "shift-turnover-hub-notifications-v1",
  NAME = "shift-turnover-operator-name",
  LAYOUT = "shift-turnover-overview-layout";
const $ = (id) => document.getElementById(id),
  all = (s) => [...document.querySelectorAll(s)];
const now = () => new Date().toISOString(),
  uid = () => crypto.randomUUID?.() || Date.now() + "-" + Math.random();
const localDate = (d = arizona()) =>
  [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join(
    "-",
  );
const esc = (s = "") =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const normalized = (s) =>
  String(s || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "");
const contains = (q, ...parts) => normalized(parts.join(" ")).includes(normalized(q));
const unique = (a) => [...new Set(a.filter(Boolean))];
const options = (a, val) =>
  a.map((v) => `<option ${val === v ? "selected" : ""}>${esc(v)}</option>`).join("");
const empty = (t) => `<div class="empty">${esc(t)}</div>`;
const sections = ["Must Know", "Ongoing", "General Information", "Standing Information"],
  priorities = ["Critical", "High", "Medium", "Low", "General"];
const isManagement = (x) =>
  x.managementUpdate === true ||
  /management update|roc to operations|manager \/ supervisor instruction|new procedure \/ work instruction/i.test(
    x.type || x.category || "",
  );
const finished = (x) => ["Resolved", "Closed"].includes(x.status);
const activeItems = () => data.filter((x) => !isManagement(x) && !finished(x));
const item = (id) => data.find((x) => x.id === id);
function formatDate(s) {
  const d = new Date(/^\d{4}-\d\d-\d\d$/.test(s) ? s + "T12:00:00" : s);
  return s && !isNaN(d)
    ? d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "Date unavailable";
}
const stamp = (s) =>
  s && !isNaN(new Date(s))
    ? new Date(s).toLocaleString("en-US", {
        timeZone: "America/Phoenix",
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "";
const newest = (a, b) =>
  String(
    b.modifiedAt || b.amendedAt || b.resolvedAt || b.createdAt || b.updated || b.date || "",
  ).localeCompare(
    String(a.modifiedAt || a.amendedAt || a.resolvedAt || a.createdAt || a.updated || a.date || ""),
  );
function dueTime(x) {
  const value = x.lastReviewedAt || x.createdAt || x.updated || x.date;
  const t = Date.parse(/^\d{4}-\d\d-\d\d$/.test(value) ? value + "T00:00:00" : value);
  return (isNaN(t) ? 0 : t) + 43200000;
}
const reviewDue = (x) => !isManagement(x) && !finished(x) && Date.now() >= dueTime(x);
let toastTimer;
function toast(t) {
  clearTimeout(toastTimer);
  $("toast").textContent = t;
  $("toast").classList.add("show");
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 4200);
}
function pref(key, fallback = "") {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}
function setPref(k, v) {
  try {
    localStorage.setItem(k, v);
  } catch {
    toast("Unable to save preference on this device.");
  }
}
let data = [],
  posts = [],
  notes = [],
  snapshot = {},
  blocked = false,
  changed = false;
function readRecords(key) {
  const raw = localStorage.getItem(key);
  const list = JSON.parse(raw ?? "[]");
  if (!Array.isArray(list) || list.some((x) => !x || typeof x !== "object" || Array.isArray(x)))
    throw Error("Invalid record");
  snapshot[key] = raw;
  return list;
}
function load() {
  if (teamMode) return;
  try {
    const records = readRecords(STORAGE_KEY),
      reports = readRecords(PASSDOWN_KEY);
    const array = (v) => (Array.isArray(v) ? v.filter((y) => y && typeof y === "object") : []);
    data = records.map((x) => ({
      ...x,
      summary: String(x.summary || ""),
      thread: array(x.thread),
      acknowledgements: array(x.acknowledgements),
      amendments: array(x.amendments),
      attachments: array(x.attachments),
      id: String(x.id || uid()),
      site: canonical(x.site) || x.site || "Unassigned",
      priority: priorities.includes(x.priority) ? x.priority : "General",
      section: isManagement(x) ? "Management" : sections.includes(x.section) ? x.section : "Ongoing",
      status: x.status || "Active",
      history: Array.isArray(x.history) ? x.history : [],
    }));
    posts = reports
      .map((p) => ({
        ...p,
        text: String(p.text || ""),
        attachments: array(p.attachments),
        sites: Array.isArray(p.sites) ? p.sites : undefined,
        issueIds: Array.isArray(p.issueIds) ? p.issueIds : [],
        itemCount: Number(p.itemCount) || 0,
      }))
      .sort(newest);
    blocked = false;
    changed = false;
    $("storageWarning").classList.add("hidden");
  } catch {
    blocked = true;
    $("storageWarning").textContent =
      "Saved records cannot be read. Saving is paused to protect earlier handovers. Check browser storage and reload.";
    $("storageWarning").classList.remove("hidden");
  }
  try {
    notes = readRecords(NOTE_KEY);
  } catch {
    notes = [];
  }
}
// Stage both collections before saving. Refuse stale writes from another tab.
function commit(next, reports = posts) {
  if (blocked || teamMode) {
    toast("Storage unavailable. Your changes were not saved.");
    return false;
  }
  const written = [];
  try {
    if ([STORAGE_KEY, PASSDOWN_KEY].some((k) => localStorage.getItem(k) !== snapshot[k])) {
      changed = true;
      toast("Another tab updated the hub. Copy your draft, then close this editor and retry.");
      return false;
    }
    const values = { [STORAGE_KEY]: JSON.stringify(next), [PASSDOWN_KEY]: JSON.stringify(reports) };
    for (const k of Object.keys(values))
      if (snapshot[k] !== values[k]) {
        localStorage.setItem(k, values[k]);
        written.push(k);
      }
    Object.assign(snapshot, values);
    data = next;
    posts = reports;
    return true;
  } catch {
    try {
      for (const k of written)
        snapshot[k] === null ? localStorage.removeItem(k) : localStorage.setItem(k, snapshot[k]);
    } catch {
      load();
      render();
    }
    toast("Save failed. Check browser storage space and try again.");
    return false;
  }
}
function notify(title, message) {
  notes = [{ title, message, created: now() }, ...notes].slice(0, 20);
  try {
    if (!teamMode) localStorage.setItem(NOTE_KEY, JSON.stringify(notes));
  } catch {}
  renderNotes();
  toast(title + " · " + message);
}
function renderNotes() {
  drawAlerts();

  $("notificationList").innerHTML =
    notes
      .map(
        (n) =>
          `<div><b>${esc(n.title)}</b><p>${esc(n.message)}</p><small>${stamp(n.created)}</small></div>`,
      )
      .join("") || empty("No notifications");
}
async function edit(x, fields, event, review = false) {
  const time = now();
  const updated = {
    ...x,
    ...fields,
    updated: localDate(),
    modifiedAt: time,
    history: [...x.history, stamp(time) + " — " + event],
  };
  if (review) updated.lastReviewedAt = time;
  if (!finished(x) && finished(updated)) updated.resolvedAt = time;
  if (finished(x) && !finished(updated)) {
    delete updated.resolvedAt;
    updated.lastReviewedAt = time;
  }
  if (teamMode) {
    if (!(await teamEdit(x, updated, fields))) return false;
  } else if (!commit(data.map((y) => (y.id === x.id ? updated : y)))) return false;
  render();
  return true;
}
// The site directory is the authority for labels, including combined facility names.
const directory = SITE_DIRECTORY.map((s) => s.name).sort();
const labels = ["ROC", ...directory, "Unassigned"];
const aliases = new Map(labels.map((s) => [normalized(s), s]));
for (const name of directory.filter((x) => x.includes("/"))) {
  const base = name.split(" ")[0];
  aliases.set(normalized(base), name);
  for (const unit of name.split(" ")[1].split("/")) aliases.set(normalized(base + unit), name);
}
function canonical(s) {
  return aliases.get(normalized(s).replace(/bess$/, ""));
}
const patterns = directory
  .concat("ROC")
  .map((n) =>
    n === "Losthills 1"
      ? String.raw`Lost\s*Hills\s*1`
      : n.includes("/")
        ? n.split(" ")[0] +
          String.raw`(?:\s*(?:${n.split(" ")[1]}|[${n.split(" ")[1].replaceAll("/", "")}]))?`
        : n.replaceAll(" ", String.raw`\s*`),
  );
const sitePattern = "(?:" + patterns.join("|") + ")(?:\\s+BESS)?(?![a-z0-9])";
const grouped = sitePattern + "(?:\\s*(?:,\\s*(?:and\\s+)?|&|/|\\+|\\band\\b)\\s*" + sitePattern + ")*";
const heading = new RegExp("^(" + grouped + ")(?:\\s*[:–—-]\\s*|\\s+|$)", "i");
const clauses = new RegExp("([;|]|[.!?](?=\\s)|,|\\band\\b)\\s*(?=" + grouped + "\\s*[:–—-])", "gi");
const mentions = (s) =>
  unique([...s.matchAll(new RegExp("\\b" + sitePattern, "gi"))].map((m) => canonical(m[0])));
const clean = (s) =>
  String(s || "")
    .trim()
    .replace(/^#{1,6}\s*/, "")
    .replace(/^(?:[-•*]|\d+[.)])\s+/, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .trim();
const reportHeader = (s) =>
  /^(?:off[- ]?shift|on[- ]?shift|day(?: shift)?|night(?: shift)?|shift|turnover|passdown|handover)(?:\s+(?:passdown|handover|report|turnover))?(?:\s*[-:·]?\s*[\d/.-]+)?\s*:?$/i.test(
    clean(s),
  );
const titleOf = (s) =>
  clean(s)
    .split(/[.!?](?:\s|$)|\n/)[0]
    .slice(0, 92) || "Shift update";
function similarLabel(s) {
  const k = normalized(s);
  if (k.length < 5 || k.length > 25) return "";
  const found = directory.filter((n) => {
    const a = normalized(n);
    if (Math.abs(a.length - k.length) > 1 || a.match(/\d/g)?.join() !== k.match(/\d/g)?.join())
      return false;
    let i = 0;
    while (i < Math.min(k.length, a.length) && k[i] === a[i]) i++;
    return a.slice(i + Number(a.length >= k.length)) === k.slice(i + Number(k.length >= a.length));
  });
  return found.length === 1 ? found[0] : "";
}
function parseReport(text) {
  const entries = [];
  let group = null;
  function flush() {
    if (!group) return;
    const summary = group.lines.join("\n").trim();
    if (summary)
      for (const site of group.sites)
        entries.push({ site, summary, title: titleOf(summary), suggested: group.suggested });
    group = null;
  }
  for (const raw of String(text).split(/\r?\n/)) {
    const line = clean(raw).replace(
      /^lost\s*hills\s*1\s*(?:and|&|\/)\s*2(?=\s|[:-]|$)/i,
      "Lost Hills 1 and Lost Hills 2",
    );
    if (!line || reportHeader(line) || (/^#/.test(raw) && !heading.test(line) && !line.includes(":")))
      continue;
    // Keep shared names together before splitting explicit new site headings.
    const first = line.match(heading);
    const prefix = first?.[0] || "";
    const parts = (
      prefix + line.slice(prefix.length).replace(clauses, (_, sep) => (/[.!?]/.test(sep) ? sep : "") + "\n")
    ).split("\n");
    for (const part of parts) {
      const value = part.trim(),
        m = value.match(heading);
      if (m) {
        flush();
        group = { sites: mentions(m[1]), lines: [value.slice(m[0].length).trim()] };
        continue;
      }
      const label = value.match(/^([^:]{2,32}):\s*(.+)$/);
      const guess = label && similarLabel(label[1]);
      if (
        group &&
        !guess &&
        (!/^\s*[-*•]\s+/.test(raw) || /^\s/.test(raw) || !group.lines.join("").trim())
      ) {
        group.lines.push(value);
        continue;
      }
      flush();
      const names = guess ? [guess] : label ? mentions(label[1]) : mentions(value);
      group = {
        sites: names.length ? names : ["Unassigned"],
        lines: [guess ? label[2] : value],
        suggested: !!guess,
      };
    }
  }
  flush();
  return entries;
}
function matchIssue(p) {
  if (p.site === "Unassigned") return "";
  const words = (s) =>
    new Set(
      String(s)
        .toLowerCase()
        .match(/[a-z0-9.]+/g) || [],
    );
  const a = words(p.summary);
  let best = "",
    score = 0.56;
  for (const x of activeItems().filter((x) => x.site === p.site)) {
    const numbers = (s) =>
      String(s)
        .match(/\d+(?:\.\d+)*/g)
        ?.join("/") || "";
    if (numbers(p.summary) !== numbers(x.summary)) continue;
    const b = words(x.summary),
      common = [...a].filter((w) => b.has(w)).length;
    const confidence = common / Math.max(a.size, b.size);
    if (confidence > score) {
      best = x.id;
      score = confidence;
    }
  }
  return best;
}

// Files stay on this device. Older records may only contain filenames.
const dropZone = $("reportFiles").parentElement;
dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.classList.add("drop-ready");
});
dropZone.addEventListener("dragleave", () => dropZone.classList.remove("drop-ready"));
dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.classList.remove("drop-ready");
  if (e.dataTransfer.files.length) $("reportFiles").files = e.dataTransfer.files;
});
let database;
function fileStore() {
  if (!database)
    database = new Promise((resolve, reject) => {
      const req = indexedDB.open("turnover-local-files", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("files");
      req.onerror = () => {
        database = null;
        reject(req.error);
      };
      req.onsuccess = () => resolve(req.result);
    });
  return database;
}
async function storeFiles(files, remove = false) {
  if (!files.length) return;
  if (teamMode) {
    if (remove) return;
    for (const f of files) {
      const { error } = await client.storage
        .from("roc-attachments")
        .upload(f.key, f.file, { upsert: false });
      if (error) throw error;
    }
    return;
  }
  const db = await fileStore();
  await new Promise((resolve, reject) => {
    const tx = db.transaction("files", "readwrite"),
      store = tx.objectStore("files");
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error);
    files.forEach((f) => (remove ? store.delete(f.key) : store.put(f.file, f.key)));
  });
}
function fileLinks(files = []) {
  return files
    .map((f) =>
      f.key
        ? `<button class="text-btn" data-download="${esc(f.key)}" data-name="${esc(f.name)}">↓ ${esc(f.name)}</button>`
        : `<small>${esc(f.name)} (filename only)</small>`,
    )
    .join(" ");
}
async function download(b) {
  try {
    let file;
    if (teamMode) {
      const { data: blob, error } = await client.storage
        .from("roc-attachments")
        .download(b.dataset.download);
      if (error) throw error;
      file = blob;
    } else {
      const db = await fileStore();
      file = await new Promise((resolve, reject) => {
        const req = db.transaction("files").objectStore("files").get(b.dataset.download);
        req.onsuccess = () => resolve(req.result);
        req.onerror = reject;
      });
    }
    if (!file) throw Error();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = b.dataset.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  } catch {
    toast("Attachment unavailable in this browser.");
  }
}
let page = "overview",
  view = "posts",
  metric = "",
  historyMode = "calendar",
  selectedSite = "",
  pendingOnly = false,
  manager = false,
  proposed = [],
  busy = false;
let previousFocus, detailID, editingKey;
const modalOpen = () => document.querySelector(".modal-backdrop.open");
function openModal(id) {
  previousFocus = document.activeElement;
  $("sidebar").classList.remove("open");
  const m = $(id);
  m.classList.add("open");
  m.setAttribute("aria-hidden", "false");
  document.querySelector(".app-shell").inert = true;
  m.querySelector(".modal").scrollTop = 0;
  m.querySelector("button").focus();
}
function closeModal() {
  if (busy) return;
  const m = modalOpen();
  if (!m) return;
  m.classList.remove("open");
  m.setAttribute("aria-hidden", "true");
  document.querySelector(".app-shell").inert = false;
  if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
  if (changed) {
    load();
    render();
  }
}
const drafts = { operator: "", management: "" };
function openPaste(roc) {
  if (roc && !canManage()) return;
  manager = roc;
  editingKey = roc ? "management" : "operator";
  const ctx = shiftContext();
  $("reportText").value = drafts[editingKey];
  $("reportFiles").value = "";
  $("reportText").placeholder = roc
    ? "Enter a title on the first line, then the instruction…"
    : "Paste the complete passdown here…\n\nSite A and Site B: Shared update\nSite C: Separate update";
  document.querySelector("label[for=reportText]").textContent = roc
    ? "Management communication"
    : "Full shift report";
  $("reportDate").value = roc ? localDate() : ctx.date;
  $("reportShift").value = ctx.shift;
  $("reportType").selectedIndex = 0;
  $("reportPriority").value = "Medium";
  $("directiveType").selectedIndex = 0;
  $("managementAckMode").value = "required";
  $("managementAuthorSelect").value = "";
  $("managementAuthorSelect").parentElement.hidden = teamMode;
  if (teamMode) $("managementCustomAuthor").value = person();
  $("managementCustomAuthor").value = "";
  $("managementCustomAuthorWrap").hidden = true;
  $("managementCustomAuthorWrap").classList.remove("hidden");
  $("managementTarget").innerHTML = options(["All sites", "ROC", ...directory]);
  for (const id of ["targetField", "managementFields"]) $(id).classList.toggle("hidden", !roc);
  for (const id of ["shiftField", "operatorFields", "organizeOptionalBtn"])
    $(id).classList.toggle("hidden", roc);
  $("pasteTitle").textContent = roc ? "Post management update" : "New passdown";
  document.querySelector("#pasteModal .eyebrow").textContent = roc ? "MANAGEMENT" : "SHIFT HANDOVER";
  $("analyzeBtn").textContent = roc ? "Publish update" : "Submit passdown";
  resetReview();
  openModal("pasteModal");
  $("reportText").focus();
}
function resetReview() {
  proposed = [];
  $("reviewArea").classList.add("hidden");
  $("reviewArea").innerHTML = "";
  $("submissionHelper").textContent = manager
    ? "Appears in Management Updates only."
    : "Submit as written or organize to track individual issues.";
}
function review() {
  const reserved = new Set();
  proposed = parseReport($("reportText").value).map((p) => {
    const match = matchIssue(p),
      action = match && !reserved.has(match) ? match : "new";
    reserved.add(action);
    return {
      ...p,
      matchRev: item(action)?._rev,
      action,
      priority: item(action)?.priority || $("reportPriority").value,
    };
  });
  $("reviewArea").classList.remove("hidden");
  drawReview();
  $("reviewArea").scrollIntoView({ block: "nearest" });
}
function drawReview() {
  $("reviewArea").innerHTML = proposed.length
    ? `<div class="inline"><h3>Review ${proposed.length} updates</h3><button class="text-btn" id="skipReview">Keep post only</button></div>
 <p>Each site gets its own update. Review suggested matches before submitting.</p>` +
      proposed
        .map((p, i) => {
          const candidates = activeItems().filter((x) => x.site === p.site);
          return `<section class="preview" data-index="${i}"><p>${esc(p.summary)}</p><div class="form-grid">
 <label>Site${p.suggested ? " (suggested)" : ""}<select data-field="site">${options(labels, p.site)}</select></label>
 <label>Priority<select data-field="priority">${options(priorities, p.priority)}</select></label>
 <label>Action<select data-field="action"><option value="new">Create new</option>${candidates.map((x) => `<option value="${esc(x.id)}" ${x.id === p.action ? "selected" : ""}>Update · ${esc(x.title)} · ${formatDate(x.date)}</option>`).join("")}<option value="skip" ${p.action === "skip" ? "selected" : ""}>Post only</option></select></label></div>${item(p.action) ? `<small>Current issue · ${esc(item(p.action).summary)}</small>` : ""}</section>`;
        })
        .join("")
    : empty("No site details found. You can still submit the original post.");
}
function preparePost(files) {
  const ctx = shiftContext(),
    time = now(),
    text = $("reportText").value.trim(),
    date = $("reportDate").value || (manager ? localDate() : ctx.date);
  const first = text.split(/\r?\n/)[0];
  if (manager) {
    const chosen = $("managementAuthorSelect").value,
      submittedBy = teamMode
        ? account.name
        : chosen === "custom"
          ? $("managementCustomAuthor").value.trim()
          : chosen;
    if (!submittedBy || !text) throw Error("Enter the communication and choose who is posting it.");
    const type = $("directiveType").value;
    const x = {
      id: uid(),
      managementUpdate: true,
      site: $("managementTarget").value,
      type,
      category: type,
      priority: "High",
      status: "Active",
      title: clean(first).slice(0, 96) || "Management update",
      summary: text,
      submittedBy,
      createdAt: time,
      date,
      updated: date,
      attachments: files,
      ackRequired: $("managementAckMode").value === "required",
      acknowledgements: [],
      thread: [],
      history: [stamp(time) + " — Published by " + submittedBy],
    };
    return { records: [x, ...data], reports: posts, title: "Management update published", message: x.site };
  }
  const shift = $("reportShift").value || ctx.shift,
    type = $("reportType").value,
    id = uid(),
    records = data.slice(),
    links = [];
  for (const p of proposed) {
    if (p.action === "skip") continue;
    const { site, summary, title, priority } = p;
    const old = item(p.action);
    const entry = stamp(time) + " · " + shift + " — " + summary;
    if (old) {
      if (teamMode && old._rev !== p.matchRev)
        throw Error("An issue changed since preview. Organize again to review the latest version.");
      if (old.site !== site || finished(old) || isManagement(old) || links.includes(old.id))
        throw Error("Choose a different open issue or Create new for " + site + ".");
      records[records.indexOf(old)] = {
        ...old,
        priority,
        summary,
        shift,
        updated: date,
        modifiedAt: time,
        lastReviewedAt: time,
        attachments: [...(old.attachments || []), ...files],
        history: [...old.history, entry],
      };
      links.push(old.id);
    } else {
      const section =
        type === "Standing information"
          ? sections[3]
          : ["Critical", "High"].includes(priority)
            ? sections[0]
            : priority === "General"
              ? sections[2]
              : sections[1];
      const x = {
        id: uid(),
        site,
        title,
        summary,
        type,
        category: type,
        section,
        priority,
        status: "Active",
        date,
        shift,
        createdAt: time,
        updated: date,
        attachments: files,
        history: [entry],
      };
      records.unshift(x);
      links.push(x.id);
    }
  }
  const sites = unique((proposed.length ? proposed : parseReport(text)).map((p) => p.site));
  const post = {
    id,
    submittedBy: $("operatorName").value.trim(),
    title: reportHeader(first) || /^#/.test(first) ? clean(first) : shift + " passdown",
    text,
    sites,
    shift,
    date,
    itemCount: links.length,
    issueIds: links,
    createdAt: time,
    attachments: files,
    priority: $("reportPriority").value,
    type,
  };
  return {
    records,
    reports: [post, ...posts],
    title: shift + " passdown submitted",
    message:
      date === ctx.date && shift === ctx.shift
        ? "Overview updated"
        : "Saved in Passdowns for " + formatDate(date),
  };
}
async function submit() {
  if (busy) return;
  const files = Array.from($("reportFiles").files, (f) => ({
    name: f.name,
    key: (teamMode ? account.id + "/" : "") + uid(),
    file: f,
  }));
  if (files.reduce((n, f) => n + f.file.size, 0) > 10 * 1024 * 1024) {
    toast("Select up to 10 MB of attachments.");
    return;
  }
  let plan;
  try {
    plan = preparePost(files.map(({ key, name }) => ({ key, name })));
  } catch (e) {
    toast(e.message);
    return;
  }
  busy = true;
  $("pasteModal").querySelector(".modal").inert = true;
  let saved = false;
  try {
    await storeFiles(files);
    saved = teamMode ? await publishTeam(plan) : commit(plan.records, plan.reports);
    if (!saved) await storeFiles(files, true);
  } catch {
    toast("Attachments could not be saved. Check local storage or try without files.");
  } finally {
    busy = false;
    $("pasteModal").querySelector(".modal").inert = false;
  }
  if (!saved) return;
  drafts[editingKey] = "";
  $("reportText").value = "";
  $("reportFiles").value = "";
  resetReview();
  closeModal();
  if (manager) {
    $("rocSearch").value = "";
    $("rocSite").value = "";
    pendingOnly = false;
  } else {
    resetFilters();
    view = "posts";
    historyMode = "calendar";
    selectedDay = plan.reports[0].date;
    $("historySearch").value = $("historySite").value = "";
  }
  showPage(manager ? "roc" : "overview");
  notify(plan.title, plan.message);
}
function siteNames() {
  return unique([...directory, "ROC", ...data.map((x) => x.site).filter((s) => s !== "All sites")]).sort();
}
function renderFilters() {
  for (const id of ["passdownSiteFilter", "historySite", "rocSite", "siteDetailSelect"]) {
    const el = $(id),
      v = el.value;
    el.innerHTML =
      `<option value="">${id === "siteDetailSelect" ? "Choose a site…" : "All sites"}</option>` +
      options(siteNames(), v);
  }
}
function matchesPost(p, q, site) {
  const sites = p.sites || unique(parseReport(p.text || "").map((y) => y.site));
  const linked = (p.issueIds || []).map((id) => item(id)?.site);
  return (
    (!site || sites.includes(site) || linked.includes(site)) &&
    contains(q, p.text, p.title, p.date, p.shift, p.submittedBy, sites.join(" "), linked.join(" "))
  );
}
const matchesIssue = (x, q, site) =>
  (!site || x.site === site) &&
  contains(q, x.site, x.title, x.summary, x.action, x.status, x.date, x.history.join(" "));
const tags = (x) =>
  `<span class="tag ${priorities.includes(x.priority) ? x.priority : ""}">${esc(x.priority)}</span><span class="tag ${finished(x) ? "done" : ""}">${esc(x.status)}</span>`;
function reportBody(p) {
  const lines = String(p.text || "").split(/\r?\n/);
  if (clean(lines[0]) === clean(p.title)) lines.shift();
  return `<div class="report">${
    lines
      .filter((s) => s.trim())
      .map((s) => {
        const t = clean(s),
          m = t.match(heading);
        const label = m?.[1] || t.match(/^([^:]{2,34}):(?=\s)/)?.[1];
        return label
          ? `<p><b>${esc(label)}:</b> ${esc(t.slice(label.length).replace(/^\s*[:–—-]\s*/, ""))}</p>`
          : `<p>${esc(t)}</p>`;
      })
      .join("") || (!p.text ? "<p>No details entered.</p>" : "")
  }</div>${fileLinks(p.attachments)}`;
}
function postContents(p) {
  const links = (p.issueIds || []).map(item).filter(Boolean);
  return ` ${reportBody(p)}
 ${links.length ? `<div class="links">${links.map((x) => `<button class="mini-action" data-detail="${esc(x.id)}">${esc(x.site)} · ${esc(x.status)} →</button>`).join("")}</div>` : ""}
 <details class="source"><summary>Original post · ${stamp(p.createdAt)}</summary><pre>${esc(p.text)}</pre></details>`;
}
function postCard(p, open = false) {
  return `<details class="panel post" data-post="${esc(p.id)}" ${open ? "open" : ""}><summary><small>${esc(p.shift)} · ${formatDate(p.date)}${p.submittedBy ? " · " + esc(p.submittedBy) : ""} · ${p.itemCount || 0} tracked</small><h3>${esc(clean(p.title) || "Shift passdown")}</h3><span class="excerpt">${esc(
    clean(
      String(p.text || "")
        .split(/\r?\n/)
        .find((l) => !reportHeader(l) && l.trim()) || "No details entered.",
    ),
  )}</span></summary>
 ${postContents(p)}</details>`;
}
function card(x) {
  const id = esc(x.id);
  return `<article draggable="true" class="issue-card" data-id="${id}">
 <div class="inline"><b>${esc(x.site)}</b>${tags(x)}<small data-review="${id}"></small></div>
 <button class="issue-text" data-detail="${id}">${esc(x.summary || x.title)}</button>${x.action ? `<p>Next shift · ${esc(x.action)}</p>` : ""}
 <div class="issue-actions"><button data-detail="${id}">Update</button><button data-confirm="${id}">Still active</button><button data-resolve="${id}">Resolve</button>
 <div class="quick"><select aria-label="Section" data-set="section">${options(sections, x.section)}</select><select aria-label="Priority" data-set="priority">${options(priorities, x.priority)}</select></div></div></article>`;
}
let briefing,
  shiftKey = "";
function renderOverview() {
  const ctx = shiftContext();
  shiftKey = ctx.shift + ctx.date;
  const current = posts.find((p) => p.date === ctx.date && p.shift === ctx.shift);
  const post =
    current ||
    posts.find(
      (p) =>
        p.date <= ctx.date &&
        !(p.date === ctx.date && ctx.shift === "Day Shift" && p.shift === "Night Shift"),
    );
  if (briefing !== post && briefing) stopSpeech();
  const audio = document.querySelector(".briefing-actions");
  $("currentPassdownContent").before(audio);
  briefing = post;
  $("currentShiftTitle").textContent = ctx.shift + " · " + formatDate(ctx.date);
  $("currentShiftStatus").textContent = current
    ? "Current handover"
    : post
      ? "Previous handover"
      : "Ready for handover";
  $("currentShiftWindow").textContent = ctx.label + "  ·  Next up, " + ctx.next;
  $("currentPassdownContent").innerHTML = post
    ? `<details open><summary>${esc(clean(post.title))} <small>${esc(post.shift)} · ${formatDate(post.date)}</small></summary>${reportBody(post)}</details><small>Submitted ${stamp(post.createdAt)}${post.submittedBy ? " · " + esc(post.submittedBy) : ""}</small>`
    : `<h3>No passdown yet</h3><p>Paste the full report or start with a few notes for the next shift.</p>`;
  if (!post?.text && voiceAvailable) $("briefingVoiceStatus").textContent = "No briefing text to read.";
  else if (!utterance && voiceAvailable) $("briefingVoiceStatus").textContent = "";
  if (!current)
    $("currentPassdownContent").innerHTML +=
      `<button class="primary-btn" data-action="paste">＋ Start ${ctx.shift.toLowerCase()} passdown</button>`;
  document.querySelector(".briefing-actions").hidden = !post;
  $("readBriefingBtn").disabled = !post?.text || !voiceAvailable;
  const active = activeItems().sort(
    (a, b) => priorities.indexOf(a.priority) - priorities.indexOf(b.priority) || newest(a, b),
  );
  ["must", "ongoing", "general", "standing"].forEach((k, i) => {
    const rows = active.filter((x) => x.section === sections[i]);
    $(k + "Count").textContent = rows.length;
    $(k + "List").innerHTML =
      rows.map(card).join("") ||
      empty(
        [
          "No must-know items. Drag an issue here to mark it critical.",
          "No ongoing updates.",
          "No general updates.",
          "No standing updates.",
        ][i],
      );
    if (i < 3) $("stat" + k[0].toUpperCase() + k.slice(1)).textContent = rows.length;
  });
  $("statResolved").textContent = data.filter((x) => !isManagement(x) && finished(x)).length;
  $("navActiveCount").textContent = active.length;
  $("siteList").innerHTML = unique([...active.map((x) => x.site), ...directory])
    .slice(0, 6)
    .map(
      (s) =>
        `<button data-site="${esc(s)}">${esc(s)}<small>${active.filter((x) => x.site === s).length} open →</small></button>`,
    )
    .join("");
}

function resetFilters() {
  for (const id of ["searchInput", "passdownShiftFilter", "passdownSiteFilter"]) $(id).value = "";
  metric = "";
}
function matchesMetric(x, k) {
  if (k === "due") return reviewDue(x);
  if (k === "Ongoing") return x.section === "Ongoing";
  return !k || x.priority === k || x.section === k;
}
function renderAll() {
  const q = $("searchInput").value,
    site = $("passdownSiteFilter").value,
    shift = $("passdownShiftFilter").value;
  const active = activeItems();
  const reports = posts.filter((p) => (!shift || p.shift === shift) && matchesPost(p, q, site));
  const rows = active
    .filter(
      (x) =>
        (!shift || x.shift === shift) &&
        matchesIssue(x, q, site) &&
        matchesMetric(x, view === "due" ? "due" : metric),
    )
    .sort((a, b) => priorities.indexOf(a.priority) - priorities.indexOf(b.priority) || newest(a, b));
  all("[data-metric]").forEach((b) => {
    const k = b.dataset.metric;
    b.querySelector("strong").textContent = active.filter((x) => matchesMetric(x, k)).length;
    b.classList.toggle("active", k === metric || (k === "due" && view === "due"));
  });
  all("[data-pass-view]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.passView === view));
  const full = view === "posts";
  $("allList").classList.toggle("hidden", !full);
  $("issueList").classList.toggle("hidden", full);
  $("passdownViewDescription").textContent = full
    ? "Newest submissions first"
    : view === "due"
      ? "Overdue items stay open"
      : metric
        ? metric + " · Reset to see all"
        : "Confirm, update or resolve each item";
  $("resultCount").textContent = full ? reports.length + " shift posts" : rows.length + " open issues";
  if (full)
    $("allList").innerHTML =
      reports.map((p, i) => postCard(p, i === 0)).join("") || empty("No matching shift posts.");
  else $("issueList").innerHTML = rows.map(card).join("") || empty("No issues match this view.");
  updateTimers();
}

// Local noon avoids midnight and UTC offsets when navigating report dates.
let selectedDay = "",
  readingMode = "quick";
const dateAtNoon = (key) => new Date(key + "T12:00:00");
const dayKey = (d) => localDate(d).padStart(10, "0");
function validDay(key) {
  return /^\d{4}-\d\d-\d\d$/.test(key) && !key.startsWith("0000") && dayKey(dateAtNoon(key)) === key;
}
function shiftKind(shift) {
  return /^day(?: shift)?$/i.test(shift) ? "day" : /^night(?: shift)?$/i.test(shift) ? "night" : "other";
}
const dateTitle = (d) =>
  d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
function selectDay(key, focus = false) {
  if (!validDay(key)) return;
  selectedDay = key;
  renderCalendar();
  if (focus) $("monthDays").querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
}
function shiftMonth(step, focus = false) {
  const d = dateAtNoon(selectedDay);
  const current = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + step);
  const last = new Date(d);
  last.setMonth(last.getMonth() + 1, 0);
  d.setDate(Math.min(current, last.getDate()));
  selectDay(dayKey(d), focus);
}
function calendarPost(p, q) {
  const lines = p.text
    .split(/\r?\n/)
    .map(clean)
    .filter((s) => s && !reportHeader(s));
  const matchingLine = q || $("historySite").value;
  const start = matchingLine
    ? Math.max(
        0,
        lines.findIndex((s) => contains(matchingLine, s)),
      )
    : 0;
  const excerpt = lines.slice(start, start + 2).join(" · ") || "No details entered.";
  const title = clean(p.title);
  const meta = [
    p.submittedBy,
    stamp(p.createdAt),
    p.attachments?.length ? p.attachments.length + " file" + (p.attachments.length === 1 ? "" : "s") : "",
  ].filter(Boolean);
  return `<details class="panel daily-post" data-post="${esc(p.id)}" ${readingMode === "full" ? "open" : ""}>
    <summary>
      <span class="daily-heading"><span><i class="${shiftKind(p.shift)}-dot"></i>${esc(p.shift || "Shift post")}</span>
      <span class="expand-copy">Read full post ↓</span><span class="fold-copy">Collapse ↑</span></span>
      <small>${esc(meta.join(" · "))}</small>
      <span class="daily-preview">${esc(excerpt)}</span>
    </summary>
    ${title && title !== p.shift + " passdown" ? `<h3>${esc(title)}</h3>` : ""}
    ${postContents(p)}
  </details>`;
}
function renderCalendar(filterChanged = false) {
  const q = $("historySearch").value.trim(),
    site = $("historySite").value;
  const groups = new Map();
  for (const post of posts) {
    if (!validDay(post.date) || ((q || site) && !matchesPost(post, q, site))) continue;
    if (!groups.has(post.date)) groups.set(post.date, []);
    groups.get(post.date).push(post);
  }
  const dates = [...groups.keys()].sort();
  const today = localDate(),
    anchor = shiftContext().date;
  if (!validDay(selectedDay) || (filterChanged && !groups.has(selectedDay))) {
    selectedDay = dates.filter((k) => k <= anchor).at(-1) || dates[0] || anchor;
  }
  const d = dateAtNoon(selectedDay),
    month = selectedDay.slice(0, 7);
  $("historyDate").value = selectedDay;
  $("monthLabel").textContent = d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  document.querySelector('[data-month="-1"]').disabled = month === "0001-01";
  document.querySelector('[data-month="1"]').disabled = month === "9999-12";
  const cursor = new Date(d);
  cursor.setDate(1);
  const offset = cursor.getDay();
  const cells = [];
  let total = 0;
  while (cursor.getMonth() === d.getMonth()) {
    const key = dayKey(cursor),
      rows = groups.get(key) || [],
      selected = key === selectedDay;
    total += rows.length;
    const counts = ["day", "night", "other"]
      .map((kind) => [kind, rows.filter((p) => shiftKind(p.shift) === kind).length])
      .filter(([, n]) => n);
    const countText = counts.map(([kind, n]) => n + " " + kind).join(", ") || "No passdowns";
    const hint = rows
      .slice(0, 4)
      .map(
        (p) =>
          (p.shift || "Shift") +
          ": " +
          (
            clean(p.text.split(/\r?\n/).find((s) => s.trim() && !reportHeader(s))) || "No details entered."
          ).slice(0, 100),
      )
      .join("\n");
    cells.push(`<button class="calendar-day ${rows.length ? "has-post" : ""}" data-calendar-day="${key}"
        ${cells.length === 0 ? `style="grid-column-start:${offset + 1}"` : ""}
        aria-pressed="${selected}" ${today === key ? 'aria-current="date"' : ""} tabindex="${selected ? "0" : "-1"}"
        aria-label="${dateTitle(cursor)} · ${countText}" title="${esc(hint || countText)}">
        <span>${cursor.getDate()}</span>
        <span class="marks" aria-hidden="true">${counts.map(([kind]) => `<i class="${kind}-dot"></i>`).join("")}</span>
      </button>`);
    cursor.setDate(cursor.getDate() + 1);
  }
  $("monthDays").innerHTML = cells.join("");
  $("monthTotal").textContent = total + (total === 1 ? " post" : " posts");
  const rows = groups.get(selectedDay) || [];
  $("selectedDay").textContent = dateTitle(d);
  $("dayTotal").textContent =
    rows.length + (q || site ? " matching" : "") + (rows.length === 1 ? " passdown" : " passdowns");
  $("readModes").hidden = !rows.length;
  all("[data-reading]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.reading === readingMode));
  $("dailyPosts").innerHTML =
    rows.map((p) => calendarPost(p, q)).join("") ||
    empty(
      q || site
        ? "No matching passdowns on this date. Try another date or clear the filters."
        : "No passdowns were submitted for this date.",
    );
  for (const [id, target, arrow] of [
    ["earlierPost", dates.filter((k) => k < selectedDay).at(-1), "←"],
    ["laterPost", dates.find((k) => k > selectedDay), "→"],
  ]) {
    const b = $(id);
    b.hidden = !target;
    if (!target) continue;
    b.textContent = arrow === "←" ? `← ${formatDate(target)}` : `${formatDate(target)} →`;
    b.title = arrow === "←" ? "Previous day with posts" : "Next day with posts";
    b.onclick = () => selectDay(target, true);
  }
}
$("calendarToday").onclick = () => selectDay(localDate(), true);
$("historyDate").onchange = (e) => {
  if (validDay(e.target.value)) selectDay(e.target.value);
  else e.target.value = selectedDay;
};
$("historyClear").onclick = () => {
  $("historySite").value = $("historySearch").value = "";
  renderHistory();
};
$("monthDays").onkeydown = (e) => {
  const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
  if (delta) {
    e.preventDefault();
    const d = dateAtNoon(selectedDay);
    d.setDate(d.getDate() + delta);
    selectDay(dayKey(d), true);
  } else if (e.key === "PageUp" || e.key === "PageDown") {
    e.preventDefault();
    shiftMonth(e.key === "PageUp" ? -1 : 1, true);
  }
};

function renderHistory(filterChanged = false) {
  const q = $("historySearch").value,
    site = $("historySite").value;
  all("[data-history]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.history === historyMode));
  const calendar = historyMode === "calendar";
  $("historyCalendar").hidden = $("historyDate").hidden = !calendar;
  $("historyList").hidden = calendar;
  $("historyClear").disabled = !q && !site;
  if (calendar) {
    $("historyList").replaceChildren();
    renderCalendar(filterChanged);
    return;
  }
  $("historyList").innerHTML =
    (historyMode === "posts"
      ? posts
          .filter((p) => matchesPost(p, q, site))
          .map((p) => postCard(p))
          .join("")
      : data
          .filter((x) => !isManagement(x) && finished(x) && matchesIssue(x, q, site))
          .sort(newest)
          .map(
            (x) =>
              `<button class="panel history-item" data-detail="${esc(x.id)}"><div class="inline"><b>${esc(x.site)}</b>${tags(x)}<small>${formatDate(x.resolvedAt || x.updated)}</small></div><p>${esc(x.summary || x.title)}</p><span>View history →</span></button>`,
          )
          .join("")) || empty("No matching records.");
}

// The site directory stays short. Dates narrow the feed, never the open carryovers.
let siteMode = pref("roc-site-mode") === "extended" ? "extended" : "quick",
  sitePeriod = "today",
  siteOnlyActive = false,
  sitesLimit = 8,
  siteListLimit = 6;
function siteDate() {
  if (sitePeriod === "all") return "";
  if (sitePeriod === "custom") return $("siteDateSelect").value;
  const d = arizona();
  if (sitePeriod === "yesterday") d.setDate(d.getDate() - 1);
  return localDate(d);
}
function siteRow(x, detailed) {
  const date = String(x.updated || x.date || "").slice(0, 10);
  return `<button class="site-row" data-detail="${esc(x.id)}">
 <span class="inline">${isManagement(x) ? `<b>Management · ${x.withdrawnAt ? "Withdrawn" : "Standing"}</b>` : tags(x)}<small>${formatDate(date)}</small></span>
 <span class="${detailed ? "expanded-copy" : "excerpt"}">${esc(x.summary || x.title)}</span>
 ${detailed ? `<small>${esc(x.shift || x.submittedBy || "")} ${x.action ? " · " + esc(x.action) : ""} · View details →</small>` : `<span class="tip">${esc(x.title)} · ${esc(x.summary)} ${esc(x.action)}</span>`}
 </button>`;
}
function renderSites() {
  const date = siteDate(),
    detailed = siteMode === "extended",
    active = activeItems().sort(
      (a, b) => priorities.indexOf(a.priority) - priorities.indexOf(b.priority) || newest(a, b),
    );
  $("siteDateSelect").value = date;
  $("siteDetailSelect").value = selectedSite;
  all("[data-period]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.period === sitePeriod));
  all("[data-site-view]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.siteView === siteMode));
  $("onlyActive").setAttribute("aria-pressed", siteOnlyActive);
  const matches = siteNames().filter(
    (s) => contains($("findSite").value, s) && (!siteOnlyActive || active.some((x) => x.site === s)),
  );
  const entries = matches
    .map((s) => {
      const issues = active.filter((x) => x.site === s);
      return { s, issues, rank: issues.length ? (issues[0].priority === "Critical" ? 0 : 1) : 2 };
    })
    .sort((a, b) => a.rank - b.rank || a.s.localeCompare(b.s));
  if (!selectedSite || !siteNames().includes(selectedSite)) selectedSite = entries[0]?.s || "";
  if (
    entries.length &&
    ($("findSite").value.trim() || siteOnlyActive) &&
    !entries.some((x) => x.s === selectedSite)
  )
    selectedSite = entries[0].s;
  $("siteDetailSelect").value = selectedSite;
  $("siteCards").innerHTML =
    entries
      .slice(0, sitesLimit)
      .map(
        ({ s, issues }) =>
          `<button class="site-card" data-site="${esc(s)}" aria-pressed="${selectedSite === s}"><span>${esc(s)}</span>${issues.length ? `<small class="tag ${issues[0].priority === "Critical" ? "Critical" : "Medium"}">${issues.length}</small>` : "<small>—</small>"}</button>`,
      )
      .join("") || empty("No matching sites.");
  $("moreSites").hidden = entries.length <= 8;
  $("moreSites").textContent = sitesLimit === 8 ? `Show all ${entries.length} sites ↓` : "Show fewer ↑";
  $("siteDetailTitle").textContent = selectedSite || "Site updates";
  const rows = data.filter((x) => x.site === selectedSite).sort(newest);
  const onDate = (x) => !date || String(x.updated || x.date || "").slice(0, 10) === date;
  const open = active.filter((x) => x.site === selectedSite);
  const prior = open.filter((x) => !onDate(x));
  const events = [
    ...rows.filter(onDate),
    ...posts.filter((p) => onDate(p) && matchesPost(p, "", selectedSite)),
  ].sort(newest);
  $("siteDetailSubtitle").textContent =
    (SITE_DIRECTORY.find((x) => x.name === selectedSite)?.genType || "ROC") +
    " · " +
    (date ? formatDate(date) : "All dates");
  $("siteDetailCount").textContent = open.length + " open";
  $("siteDetailList").innerHTML =
    (prior.length
      ? `<section class="carry"><h4>Open on other dates · ${prior.length}</h4>${prior
          .slice(0, 2)
          .map((x) => siteRow(x, detailed))
          .join("")}${
          prior.length > 2
            ? `<details><summary>Show ${prior.length - 2} more open items</summary>${prior
                .slice(2)
                .map((x) => siteRow(x, detailed))
                .join("")}</details>`
            : ""
        }</section>`
      : "") +
    `<h4>${date ? "Activity on " + formatDate(date) : "All activity"} · ${events.length}</h4>` +
    (events
      .slice(0, siteListLimit)
      .map((x) => {
        if (!posts.includes(x)) return siteRow(x, detailed);
        const excerpt =
          parseReport(x.text).find((y) => y.site === selectedSite)?.summary ||
          clean(x.text.split(/\r?\n/).find((s) => contains(selectedSite, s)) || x.text);
        return `<details class="site-report" ${detailed ? "open" : ""}><summary>${esc(x.shift)} · ${formatDate(x.date)}<span class="excerpt">${esc(excerpt || "No details entered.")}</span></summary>${postContents(x)}</details>`;
      })
      .join("") || empty("No dated activity. Choose another day or All dates.")) +
    (events.length > siteListLimit
      ? `<button class="text-btn" id="moreActivity">Show more activity ↓</button>`
      : "");
}
$("moreSites").onclick = () => {
  sitesLimit = sitesLimit === 8 ? Infinity : 8;
  renderSites();
};
$("onlyActive").onclick = () => {
  siteOnlyActive = !siteOnlyActive;
  sitesLimit = 8;
  renderSites();
};
$("findSite").oninput = () => {
  sitesLimit = 8;
  renderSites();
};
$("findSite").onkeydown = (e) => {
  if (e.key === "Enter") $("siteCards").querySelector("button")?.click();
};
$("siteDateSelect").onchange = (e) => {
  sitePeriod = e.target.value ? "custom" : "all";
  siteListLimit = 6;
  renderSites();
};
$("siteDetailSelect").onchange = (e) => {
  if (e.target.value) selectSite(e.target.value);
  else renderSites();
};
$("page-sites").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.period) {
    sitePeriod = b.dataset.period;
    siteListLimit = 6;
  } else if (b.dataset.siteView) {
    siteMode = b.dataset.siteView;
    setPref("roc-site-mode", siteMode);
  } else if (b.id === "moreActivity") siteListLimit += 6;
  else return;
  renderSites();
});

function openDetail(id) {
  const x = item(id);
  if (!x) return;
  if (isManagement(x)) {
    pendingOnly = false;
    $("rocSearch").value = "";
    $("rocSite").value = "";
    showPage("roc");
    all(".management-post")
      .find((el) => el.dataset.management === id)
      ?.scrollIntoView({ block: "center" });
    return;
  }
  detailID = id;
  $("detailModal").dataset.version = String(x._rev);
  $("detailTitle").textContent = x.title;
  $("detailEyebrow").textContent = x.site + " · " + (x.category || x.type || "Shift update");
  $("detailMeta").textContent =
    (x.shift || "") + " · Reported " + formatDate(x.date) + " · Updated " + formatDate(x.updated);
  $("detailBody").innerHTML =
    `<p class="multiline">${esc(x.summary)}</p>${x.impact ? `<p>Impact · ${esc(x.impact)}</p>` : ""}${x.action ? `<p>Next action · ${esc(x.action)}</p>` : ""}${fileLinks(x.attachments)}
 <details ${finished(x) ? "open" : ""}><summary>Update history · ${x.history.length}</summary>${x.history.map((h) => `<p class="history-line">${esc(h)}</p>`).join("")}</details>
 <label>Update or resolution note<textarea id="detailUpdate" placeholder="Add the latest information…"></textarea></label>
 <div class="form-grid"><label>Site<select id="editSite">${options(unique([...labels, x.site]), x.site)}</select></label>
 <label>Status<select id="editStatus">${options(unique(["Active", "Monitoring", "Awaiting Update", "Resolved", "Closed", x.status]), x.status)}</select></label>
 <label>Priority<select id="editPriority">${options(priorities, x.priority)}</select></label>
 <label>Section<select id="editSection">${options(sections, x.section)}</select></label></div>
 <div class="modal-actions"><button class="secondary-btn" id="closeDetail">${finished(x) ? "Reopen issue" : "Close issue"}</button><button class="primary-btn" id="saveDetail">Save update</button></div>`;
  openModal("detailModal");
}
async function saveDetail(toggle) {
  const x = item(detailID),
    note = $("detailUpdate").value.trim();
  if (teamMode && $("detailModal").dataset.version !== String(x._rev)) {
    toast("Another operator updated this issue. Copy your note and reopen it.");
    return;
  }
  const fields = {
    site: $("editSite").value,
    status: toggle ? (finished(x) ? "Active" : "Closed") : $("editStatus").value,
    priority: $("editPriority").value,
    section: $("editSection").value,
  };
  const changes = Object.keys(fields)
    .filter((k) => x[k] !== fields[k])
    .map((k) => k + " changed from " + x[k] + " to " + fields[k]);
  if (note) {
    changes.push(note);
    fields.summary = note;
  }
  if (!changes.length) {
    closeModal();
    return;
  }
  if (await edit(x, fields, changes.join(" · "), !!note)) {
    closeModal();
    notify(finished(fields) ? "Moved to History" : "Issue updated", fields.site);
  }
}
const person = () => account?.name || $("operatorName").value.trim() || "Operator";
const pending = (x) =>
  isOperator() &&
  !x.withdrawnAt &&
  x.ackRequired &&
  !(x.acknowledgements || []).some((a) =>
    teamMode ? a.userId === account?.id : normalized(a.operator) === normalized(person()),
  );
const replies = new Map();
function renderROC() {
  const q = $("rocSearch").value,
    site = $("rocSite").value;
  const list = data.filter(isManagement).sort(newest),
    count = list.filter(pending).length;
  drawAlerts();
  $("pendingOnly").textContent = pendingOnly ? "Show all updates" : "Needs acknowledgement (" + count + ")";
  const rows = list.filter(
    (x) =>
      (!pendingOnly || pending(x)) &&
      (!site || x.site === site || x.site === "All sites") &&
      contains(
        q,
        x.site,
        x.title,
        x.summary,
        x.action,
        x.type,
        x.submittedBy,
        x.withdrawalReason,
        ...(x.thread || []).map((t) => t.author + " " + t.message),
      ),
  );
  $("rocCount").textContent = rows.length + " management updates";
  $("rocList").innerHTML =
    rows
      .map((x) => {
        const id = esc(x.id),
          thread = x.thread || [],
          acks = x.acknowledgements || [],
          versions = x.amendments || [],
          draft = replies.get(x.id);
        const text = String(x.summary || "");
        const body =
          clean(text.split(/\r?\n/)[0]) === x.title ? text.split(/\r?\n/).slice(1).join("\n") : text;
        return `<article class="panel management-post" data-management="${id}">
 <div class="inline"><b>${esc(x.site)} · ${esc(x.type)}</b><span class="tag ${x.withdrawnAt ? "Critical" : "done"}">${x.withdrawnAt ? "No longer valid" : "Standing · No expiry"}</span></div>
 <h2>${esc(x.title)}</h2><small>${esc(x.submittedBy || "Management")} · ${stamp(x.createdAt) || formatDate(x.date)} ${x.amendedAt ? " · Amended " + stamp(x.amendedAt) + " by " + esc(x.amendedBy) : ""}</small>
 ${x.withdrawnAt ? `<p class="warning">Withdrawn ${stamp(x.withdrawnAt)} · ${esc(x.withdrawalReason || "Do not use this instruction.")}</p>` : ""}
 <div ${x.withdrawnAt ? 'class="obsolete"' : ""}><p class="multiline">${esc(body)}</p>${x.action ? `<p>Next action · ${esc(x.action)}</p>` : ""}${fileLinks(x.attachments)}</div>
 <div class="inline">
 ${pending(x) ? `<button class="primary-btn" data-m="ack">Acknowledge as ${esc(person())}</button>` : unreadInfo(x) ? `<button class="secondary-btn" data-m="read">Mark as read</button>` : !x.withdrawnAt && isOperator() ? `<small>${x.ackRequired ? "Acknowledged" : "Informational"}</small>` : ""}
 ${canManage() ? (x.withdrawnAt ? `<button class="mini-action" data-m="restore">Restore as valid</button>` : `<button class="mini-action" data-m="amend">Amend update</button><button class="text-btn" data-m="withdraw">Mark no longer valid</button>`) : ""}</div>
 ${managerProgress(x)}
 ${acks.length ? `<details><summary>Acknowledged by ${acks.length}</summary>${acks.map((a) => `<p>${esc(a.operator)} · ${esc(a.at)}</p>`).join("")}</details>` : ""}
 ${
   versions.length
     ? `<details><summary>Previous versions · ${versions.length}</summary>${[...versions]
         .reverse()
         .map(
           (v) =>
             `<div class="history-line"><small>Replaced ${esc(v.at)} · ${esc(v.by)}</small><h3>${esc(v.title)}</h3><p class="multiline">${esc(v.summary)}</p><p>${esc(v.action)}</p><small>${esc((Array.isArray(v.acknowledgements) ? v.acknowledgements : []).map((a) => a?.operator).join(", "))}</small></div>`,
         )
         .join("")}</details>`
     : ""
 }
 <section class="conversation"><h3>Comments & replies · ${thread.length}</h3>
 ${thread.map((t) => `<div class="reply"><b>${esc(t.author)}</b> <small>${esc(t.at)}</small><p class="multiline">${esc(t.message)}</p></div>`).join("")}
 <form class="reply-form"><input ${teamMode ? "readonly" : ""} name="author" aria-label="Your name" placeholder="Your name" value="${esc(draft?.author ?? $("operatorName").value)}"><input name="message" aria-label="Reply" placeholder="Reply or ask a question…" value="${esc(draft?.message)}" required><button class="secondary-btn">Post reply</button></form></section></article>`;
      })
      .join("") || empty("No management updates match this view.");
}
async function managementAction(x, action) {
  if (action === "read") {
    setPref(sessionKey() + "-read-" + alertKey(x), "1");
    renderROC();
    return;
  }
  if (!canManage() && action !== "ack") return;
  if (action === "amend" && !x.withdrawnAt) {
    $("amendManagementId").value = x.id;
    $("amendManagementId").dataset.edition = String(x.edition);
    $("amendManagementName").value = x.title;
    $("amendManagementText").value = x.summary;
    $("amendManagementAction").value = x.action || "";
    $("amendBy").value = $("operatorName").value;
    openModal("amendManagementModal");
    return;
  }
  if (action === "ack" && pending(x)) {
    const operator =
      $("operatorName").value.trim() ||
      prompt("Enter your display name to acknowledge this update.")?.trim();
    if (!operator) return;
    $("operatorName").value = operator;
    if (!teamMode) setPref(NAME, operator);
    if (!pending(x)) {
      renderROC();
      toast("Already acknowledged.");
      return;
    }
    if (pendingOnly && data.filter(isManagement).filter(pending).length === 1) pendingOnly = false;
    if (
      await edit(
        x,
        { acknowledgements: [...(x.acknowledgements || []), { operator, at: stamp(now()) }] },
        "Acknowledged by " + operator,
      )
    )
      toast("Acknowledged by " + operator);
  }
  if (action === "withdraw") {
    const reason = prompt("Mark this instruction no longer valid? Enter an optional reason or cancel.");
    if (reason === null) return;
    if (
      await edit(
        x,
        { withdrawnAt: now(), withdrawnBy: person(), withdrawalReason: reason },
        "Withdrawn by " + person() + " · " + reason,
      )
    )
      notify("Management update withdrawn", x.title);
  }
  if (
    action === "restore" &&
    confirm("Restore this instruction and request fresh acknowledgements if required?")
  ) {
    if (
      await edit(
        x,
        { edition: (x.edition || 1) + 1, withdrawnAt: null, withdrawalReason: "", acknowledgements: [] },
        "Restored by " + person(),
      )
    )
      notify("Management update restored", x.title);
  }
}
async function amend() {
  const x = item($("amendManagementId").value),
    title = $("amendManagementName").value.trim(),
    summary = $("amendManagementText").value.trim(),
    action = $("amendManagementAction").value.trim(),
    by = $("amendBy").value.trim() || "Management";
  if (teamMode && String(x.edition) !== $("amendManagementId").dataset.edition) {
    toast("The directive changed. Copy your edits and reopen it.");
    return;
  }
  if (!title || !summary) {
    toast("Enter a title and instruction.");
    return;
  }
  if (x.title === title && x.summary === summary && (x.action || "") === action) {
    closeModal();
    return;
  }
  const version = {
    title: x.title,
    summary: x.summary,
    action: x.action,
    by,
    at: stamp(now()),
    acknowledgements: x.acknowledgements,
  };
  if (
    await edit(
      x,
      {
        title,
        summary,
        action,
        amendedBy: by,
        edition: (x.edition || 1) + 1,
        amendedAt: now(),
        amendments: [...(x.amendments || []), version],
        acknowledgements: [],
      },
      "Amended by " + by,
    )
  ) {
    closeModal();
    notify("Management update amended", title);
  }
}

const voiceAvailable = !!(window.speechSynthesis && window.SpeechSynthesisUtterance);
let voiceRun = 0,
  paused = false,
  utterance,
  watchdog;
function stopSpeech(msg = "") {
  voiceRun++;
  paused = false;
  clearTimeout(watchdog);
  if (voiceAvailable && utterance) speechSynthesis.cancel();
  utterance = null;
  $("pauseBriefingBtn").disabled = $("stopBriefingBtn").disabled = true;
  $("pauseBriefingBtn").textContent = "Ⅱ Pause";
  $("briefingVoiceStatus").textContent = msg;
}
function readBriefing() {
  if (!voiceAvailable || !briefing?.text) return;
  stopSpeech();
  const token = voiceRun;
  const text =
    briefing.shift +
    " " +
    formatDate(briefing.date) +
    ". " +
    briefing.text.split(/\r?\n/).map(clean).join(" ");
  const chunks = text.match(/.{1,185}(?:\s|$)|.{1,185}/g) || [];
  let i = 0;
  function next() {
    if (token !== voiceRun) return;
    if (i >= chunks.length) {
      stopSpeech("Briefing finished.");
      return;
    }
    try {
      utterance = new SpeechSynthesisUtterance(chunks[i++]);
      utterance.lang = "en-US";
      utterance.rate = 0.98;
      const current = utterance;
      const fail = () => {
        if (token === voiceRun && current === utterance)
          stopSpeech("Voice unavailable. Check your device’s speech settings.");
      };
      watchdog = setTimeout(fail, 9000);
      utterance.onstart = () => {
        if (token !== voiceRun) return;
        clearTimeout(watchdog);
        $("pauseBriefingBtn").disabled = false;
        $("briefingVoiceStatus").textContent = "Reading " + i + " of " + chunks.length;
      };
      utterance.onend = () => {
        if (token === voiceRun && utterance === current) {
          clearTimeout(watchdog);
          next();
        }
      };
      utterance.onerror = fail;
      speechSynthesis.speak(utterance);
    } catch {
      stopSpeech("Speech playback unavailable.");
    }
  }
  $("stopBriefingBtn").disabled = false;
  $("briefingVoiceStatus").textContent = "Starting…";
  speechSynthesis.resume();
  next();
}
$("readBriefingBtn").onclick = readBriefing;
$("pauseBriefingBtn").onclick = () => {
  if (!utterance) return;
  paused = !paused;
  if (paused) speechSynthesis.pause();
  else speechSynthesis.resume();
  $("pauseBriefingBtn").textContent = paused ? "▶ Resume" : "Ⅱ Pause";
  $("briefingVoiceStatus").textContent = paused ? "Paused" : "Reading…";
};
$("stopBriefingBtn").onclick = () => stopSpeech("Stopped");
if (!voiceAvailable) $("briefingVoiceStatus").textContent = "Read aloud is unavailable in this browser.";
function updateTimers() {
  for (const el of all("[data-review]")) {
    const x = item(el.dataset.review);
    if (!x) continue;
    const mins = Math.ceil((dueTime(x) - Date.now()) / 60000);
    el.textContent =
      mins <= 0 ? "Review due" : "Review in " + Math.floor(mins / 60) + "h " + (mins % 60) + "m";
    el.classList.toggle("due", mins <= 0);
  }
}
function render() {
  $("todayLabel").textContent = arizona().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  renderNotes();
  renderFilters();
  renderROC();
  if (page === "overview") renderOverview();
  if (page === "communications") renderAll();
  if (page === "sites") renderSites();
  if (page === "history") renderHistory();
  updateTimers();
}
function showPage(name) {
  if (name !== "overview" && utterance) stopSpeech();
  page = name;
  all(".page").forEach((p) => p.classList.toggle("active", p.id === "page-" + name));
  all(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.page === name));
  $("sidebar").classList.remove("open");
  $("notificationPanel").classList.add("hidden");
  $("crumbCurrent").textContent = {
    overview: "Overview",
    communications: "Passdowns",
    sites: "Sites",
    roc: "Management updates",
    history: "History",
  }[name];
  $("newPost").dataset.action = name === "roc" ? "roc" : "paste";
  $("newPost").textContent = name === "roc" ? "＋ Management update" : "＋ New passdown";
  if (teamMode) showRole();
  render();
  window.scrollTo(0, 0);
}
function selectSite(s) {
  selectedSite = s;
  siteListLimit = 6;
  if (!contains($("findSite").value, s)) $("findSite").value = "";
  if (siteOnlyActive && !activeItems().some((x) => x.site === s)) siteOnlyActive = false;
  if (page !== "sites") {
    sitePeriod = "today";
    $("findSite").value = "";
    siteOnlyActive = false;
    showPage("sites");
  } else {
    renderSites();
    if (window.innerWidth <= 770) document.querySelector(".site-feed").scrollIntoView({ block: "start" });
  }
}
function showIssues(k = "") {
  resetFilters();
  view = k === "due" ? "due" : "issues";
  metric = k;
  showPage("communications");
}
async function move(x, fields) {
  const msg = Object.keys(fields)
    .map((k) => k + " changed from " + x[k] + " to " + fields[k])
    .join(" · ");
  if (await edit(x, fields, msg)) notify(x.site, msg);
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button,a");
  if (!e.target.closest("#notificationPanel,#notificationButton"))
    $("notificationPanel").classList.add("hidden");
  if (!e.target.closest("#sidebar,#mobileMenu")) $("sidebar").classList.remove("open");
  if (!b || busy || saving) return;
  const d = b.dataset;
  if (d.alert) {
    openAlert(d.alert);
    return;
  }
  if (d.page) {
    e.preventDefault();
    if (d.page === "history" && page !== "history") historyMode = "calendar";
    if (d.page === "roc" && page !== "roc") pendingOnly = false;
    if (d.page === "communications" && page !== "communications") {
      resetFilters();
      view = "posts";
    }
    showPage(d.page);
  } else if (d.action) openPaste(d.action === "roc");
  else if (d.close) closeModal();
  else if (d.detail) openDetail(d.detail);
  else if (d.download) download(b);
  else if (d.site) selectSite(d.site);
  else if (d.m) managementAction(item(b.closest("[data-management]").dataset.management), d.m);
  else if (d.pending !== undefined) {
    pendingOnly = true;
    $("rocSearch").value = "";
    $("rocSite").value = "";
    showPage("roc");
  } else if (d.stat === "3") {
    historyMode = "closed";
    $("historySearch").value = "";
    $("historySite").value = "";
    showPage("history");
  } else if (d.stat) showIssues(sections[+d.stat]);
  else if (d.metric || d.openIssues !== undefined) showIssues(d.metric);
  else if (d.passView) {
    view = d.passView;
    metric = "";
    renderAll();
  } else if (d.calendarDay) {
    selectDay(d.calendarDay, true);
  } else if (d.month) {
    shiftMonth(Number(d.month));
  } else if (d.reading) {
    readingMode = d.reading;
    renderCalendar();
  } else if (d.history) {
    historyMode = d.history;
    renderHistory();
  } else if (d.confirm) {
    const x = item(d.confirm);
    if (await edit(x, { reviewBy: person() }, "Confirmed active by " + person(), true))
      notify("Confirmed active", x.site + " · Next review in 12 hours");
  } else if (d.resolve) {
    const note = prompt("Resolve this issue? Add a note if useful. Cancel to keep it open.");
    if (
      note !== null &&
      (await edit(item(d.resolve), { status: "Resolved" }, "Resolved by " + person() + " · " + note))
    )
      notify("Resolved", "Saved in History");
  } else
    switch (b.id) {
      case "analyzeBtn":
        submit();
        break;
      case "organizeOptionalBtn":
        review();
        break;
      case "skipReview":
        resetReview();
        break;
      case "saveDetail":
      case "closeDetail":
        saveDetail(b.id === "closeDetail");
        break;
      case "saveManagementAmendment":
        amend();
        break;
      case "mobileMenu":
        $("sidebar").classList.toggle("open");
        break;
      case "pendingOnly":
        pendingOnly = !pendingOnly;
        renderROC();
        break;
      case "clearFilters":
        resetFilters();
        if (view === "due") view = "issues";
        renderAll();
        break;
      case "notificationButton":
        $("notificationPanel").classList.toggle("hidden");
        break;
      case "clearNotifications":
        notes = [];
        if (!teamMode) setPref(NOTE_KEY, "[]");
        renderNotes();
        break;
    }
});
document.addEventListener("input", (e) => {
  const form = e.target.closest(".reply-form");
  if (form)
    replies.set(
      form.closest("[data-management]").dataset.management,
      Object.fromEntries(new FormData(form)),
    );
});
document.addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target.closest(".reply-form");
  if (!form) return;
  const x = item(form.closest("[data-management]").dataset.management);
  const author = teamMode ? person() : form.elements.author.value.trim() || person(),
    message = form.elements.message.value.trim();
  if (!message) {
    toast("Write a reply first.");
    return;
  }
  const thread = [...(x.thread || []), { author, message, at: stamp(now()) }];
  if (await edit(x, { thread }, "Reply by " + author + " — " + message)) {
    replies.delete(x.id);
    renderROC();
    toast("Reply posted");
  }
});
document.addEventListener("change", (e) => {
  const el = e.target;
  if (el.dataset.set) move(item(el.closest("[data-id]").dataset.id), { [el.dataset.set]: el.value });
  if (el.dataset.field) {
    const p = proposed[el.closest("[data-index]").dataset.index];
    p[el.dataset.field] = el.value;
    if (el.dataset.field === "site") {
      p.suggested = false;
      p.action = matchIssue(p) || "new";
    }
    if (el.dataset.field !== "priority") {
      if (item(p.action)) {
        p.priority = item(p.action).priority;
        p.matchRev = item(p.action)._rev;
      }
      const idx = el.closest("[data-index]").dataset.index;
      drawReview();
      document
        .querySelector(`[data-index="${idx}"] [data-field="${el.dataset.field}"]`)
        ?.focus({ preventScroll: true });
    }
  }
});
$("managementAuthorSelect").onchange = (e) =>
  ($("managementCustomAuthorWrap").hidden = e.target.value !== "custom");
$("reportText").oninput = (e) => {
  drafts[editingKey] = e.target.value;
  if (!$("reviewArea").classList.contains("hidden")) {
    resetReview();
    $("submissionHelper").textContent =
      "Text changed. Organize again to track issues, or submit as written.";
  }
};
$("reportPriority").onchange = (e) => {
  if (proposed.length) {
    proposed.forEach((p) => (p.priority = e.target.value));
    drawReview();
  }
};
$("operatorName").value = pref(NAME);
$("operatorName").onchange = (e) => {
  setPref(NAME, e.target.value.trim());
  renderROC();
};
for (const [ids, fn] of [
  [["searchInput", "passdownShiftFilter", "passdownSiteFilter"], renderAll],
  [["historySearch", "historySite"], () => renderHistory(true)],
  [["rocSite", "rocSearch"], renderROC],
]) {
  for (const id of ids) $(id).addEventListener($(id).tagName === "SELECT" ? "change" : "input", fn);
}
function layout(mode) {
  const value = ["compact", "balanced", "detailed"].includes(mode) ? mode : "balanced";
  $("overviewLayoutSelect").value = value;
  $("page-overview").dataset.layout = value;
}
layout(pref(LAYOUT));
$("overviewLayoutSelect").onchange = (e) => {
  layout(e.target.value);
  setPref(LAYOUT, e.target.value);
};
document.addEventListener("keydown", (e) => {
  const m = modalOpen();
  if (e.key === "Escape") {
    if (m) closeModal();
    else {
      $("notificationPanel").classList.add("hidden");
      $("sidebar").classList.remove("open");
    }
  }
  if (m && e.key === "Tab") {
    const els = [...m.querySelectorAll("button,input,textarea,select,summary")].filter(
      (el) => !el.disabled && el.getClientRects().length,
    );
    if (document.activeElement === (e.shiftKey ? els[0] : els.at(-1))) {
      e.preventDefault();
      (e.shiftKey ? els.at(-1) : els[0])?.focus();
    }
  }
});
document.addEventListener("dragstart", (e) => {
  const el = e.target.closest("[draggable][data-id]");
  if (el) e.dataTransfer.setData("application/x-turnover", el.dataset.id);
});
sections.forEach((section, i) => {
  const el = $(["mustList", "ongoingList", "generalList", "standingList"][i]);
  el.ondragover = (e) => {
    e.preventDefault();
    el.classList.add("drop-ready");
  };
  el.ondragleave = () => el.classList.remove("drop-ready");
  el.ondrop = (e) => {
    e.preventDefault();
    el.classList.remove("drop-ready");
    const x = item(e.dataTransfer.getData("application/x-turnover"));
    if (x && !finished(x) && !isManagement(x)) move(x, i ? { section } : { section, priority: "Critical" });
  };
});
window.addEventListener("storage", (e) => {
  if (teamMode) return;
  if (e.key === NOTE_KEY) {
    try {
      notes = readRecords(NOTE_KEY);
      renderNotes();
      if (notes.length) toast(notes[0].title);
    } catch {}
    return;
  }
  if (e.key !== null && ![STORAGE_KEY, PASSDOWN_KEY].includes(e.key)) return;
  if (modalOpen()) {
    changed = true;
    return;
  }
  load();
  render();
  toast("Updated from another tab");
});
function tick() {
  if (teamMode && !account) return;
  $("azTime").textContent =
    new Date().toLocaleTimeString("en-US", {
      timeZone: "America/Phoenix",
      hour: "numeric",
      minute: "2-digit",
    }) + " MST";
  drawAlerts();
  if (page === "sites" && sitePeriod !== "custom" && siteDate() !== $("siteDateSelect").value)
    renderSites();

  const ctx = shiftContext();
  $("todayLabel").textContent = arizona().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  if (page === "overview" && shiftKey !== ctx.shift + ctx.date) render();
  else if (page === "communications" && view === "due") renderAll();
  else {
    updateTimers();
    $("passDueCount").textContent = activeItems().filter(reviewDue).length;
  }
}

// The shared workspace uses server-provided identities. The local preview never uploads its records.
const config = window.ROC_CONFIG;
const teamMode = !!(config?.url || config?.publishableKey);
let client = null,
  account = null,
  roster = [],
  revision = 0,
  syncing = false,
  saving = false;
const canManage = () => !teamMode || ["manager", "supervisor"].includes(account?.role);
const isOperator = () => !teamMode || account?.role === "operator";
const sessionKey = () => "roc-v29-" + (account?.id || normalized(person()));
const arizonaClock = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Phoenix",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
function arizona(d = new Date()) {
  const parts = Object.fromEntries(arizonaClock.formatToParts(d).map((p) => [p.type, p.value]));
  return new Date(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
}
function reminderAt(instant, reports) {
  const d = arizona(instant);
  if (![5, 17].includes(d.getHours()) || d.getMinutes() < 45) return null;
  const ctx = shiftContext(d);
  if (reports.some((p) => p.date === ctx.date && p.shift === ctx.shift)) return null;
  return { key: ctx.date + ctx.shift, shift: ctx.shift, deadline: d.getHours() === 5 ? "6 AM" : "6 PM" };
}
const alertKey = (x) =>
  [x.id, x.edition || x.amendedAt || x.createdAt || x.date, x.withdrawnAt || ""].join("-");
function desktopEnabled() {
  return pref(sessionKey() + "-desktop") === "on" && window.Notification?.permission === "granted";
}
function desktop(key, title, body, open) {
  if (!desktopEnabled() || pref(sessionKey() + "-sent-" + key)) return;
  try {
    const n = new Notification(title, { body, tag: "roc-" + key });
    setPref(sessionKey() + "-sent-" + key, "1");
    n.onclick = () => {
      window.focus();
      n.close();
      if (!modalOpen()) open();
      else toast("Finish editing, then open Alerts.");
    };
  } catch {
    setPref(sessionKey() + "-desktop", "off");
    toast("Desktop alerts unavailable. In-app alerts remain on.");
  }
}
function updateDesktop() {
  const b = $("desktopToggle");
  b.disabled = !window.Notification || Notification.permission === "denied";
  b.textContent = b.disabled
    ? "Desktop alerts unavailable"
    : desktopEnabled()
      ? "Turn off desktop alerts"
      : "Enable desktop alerts";
}
$("desktopToggle").onclick = async () => {
  try {
    if (desktopEnabled()) setPref(sessionKey() + "-desktop", "off");
    else if (
      window.Notification &&
      (Notification.permission === "granted" || (await Notification.requestPermission()) === "granted")
    ) {
      setPref(sessionKey() + "-desktop", "on");
      desktop(uid(), "Shift Turnover Hub", "Desktop alerts enabled while this hub is open.", () =>
        showPage("overview"),
      );
    }
  } catch {
    toast("Check browser notification permissions.");
  }
  updateDesktop();
};
function unreadInfo(x) {
  return isOperator() && (!x.ackRequired || x.withdrawnAt) && !pref(sessionKey() + "-read-" + alertKey(x));
}
function openAlert(id) {
  const x = item(id);
  if (!x) return;
  if (unreadInfo(x)) setPref(sessionKey() + "-read-" + alertKey(x), "1");
  openDetail(id);
  const a = all("[data-management]").find((e) => e.dataset.management === id);
  if (a) {
    a.classList.add("highlight-post");
    a.tabIndex = -1;
    a.focus({ preventScroll: true });
  }
}
function drawAlerts() {
  if (teamMode && !account) return;
  const targets = data
    .filter(isManagement)
    .filter((x) => pending(x) || unreadInfo(x))
    .sort(newest);
  const reminder = isOperator() ? reminderAt(new Date(), posts) : null;
  const urgent = targets.filter(pending).length;
  const due = $("shiftReminder");
  due.hidden = !reminder;
  if (reminder) {
    const copy = reminder.shift + " passdown due by " + reminder.deadline + " Arizona time";
    due.textContent = copy + " · Start passdown →";
    desktop(reminder.key, "Shift turnover", copy, () => openPaste(false));
  }
  const count = targets.length + Number(!!reminder);
  $("notificationCount").textContent = count;
  $("notificationCount").classList.toggle("hidden", !count);
  $("notificationButton").setAttribute("aria-label", "Alerts · " + count + " outstanding");
  $("notificationButton").classList.toggle("needs-action", count > 0);
  $("managementCount").hidden = !targets.length;
  $("managementCount").textContent = targets.length;
  const bar = $("ackNotice");
  bar.classList.toggle("hidden", !targets.length || page === "roc");
  bar.textContent = urgent
    ? urgent +
      " management " +
      (urgent === 1 ? "update needs" : "updates need") +
      " acknowledgement · Review →"
    : targets.length +
      " unread management " +
      (targets.length === 1 ? "update" : "updates") +
      " · Review →";
  if (!urgent && targets.length) bar.dataset.alert = targets[0].id;
  else delete bar.dataset.alert;
  const html =
    (reminder
      ? `<button class="inbox-alert" data-action="paste"><b>Shift change approaching</b><span>Submit the ${reminder.shift} passdown by ${reminder.deadline} MST →</span></button>`
      : "") +
    targets
      .map(
        (x) =>
          `<button class="inbox-alert" data-alert="${esc(x.id)}"><b>${x.withdrawnAt ? "Withdrawn" : pending(x) ? "Acknowledgement required" : "Management notice"}</b><span>${esc(x.title)} →</span></button>`,
      )
      .join("");
  if ($("alertList").innerHTML !== html) $("alertList").innerHTML = html;
  if (targets.length) {
    const latest = targets[0],
      key = alertKey(latest);
    desktop(
      key,
      "ROC management update",
      urgent ? "An update needs your acknowledgement." : "Open the hub to review a management notice.",
      () => openAlert(latest.id),
    );
  }
  updateDesktop();
}
function managerProgress(x) {
  if (!teamMode || !canManage() || !x.ackRequired || x.withdrawnAt) return "";
  const missing = roster.filter((op) => !x.acknowledgements.some((a) => a.userId === op.id));
  return `<details class="receipt"><summary>${roster.length ? roster.length - missing.length + " of " + roster.length + " operators acknowledged" : "No active operators"}</summary><p>${missing.length ? "Waiting for " + missing.map((o) => esc(o.name)).join(", ") : roster.length ? "Everyone has acknowledged this version." : "Add operators during team setup."}</p></details>`;
}
function setStatus(text, offline = false) {
  $("connection").textContent = text;
  $("connection").classList.toggle("stale", offline);
  $("offlineNotice").hidden = !offline;
}
function accessScreen(msg) {
  document.querySelector(".app-shell").hidden = true;
  $("access").hidden = false;
  $("accessMessage").textContent = msg;
}
let signingOut = false;
async function signOut() {
  if (signingOut) return;
  signingOut = true;
  if (utterance) stopSpeech();
  document.body.classList.add("signing-out");
  try {
    await Promise.race([client?.auth.signOut({ scope: "local" }), new Promise((r) => setTimeout(r, 2500))]);
  } catch {}
  sessionStorage.removeItem("roc-auth");
  location.reload();
}
$("logout").onclick = signOut;
$("switchAccount").onclick = signOut;
function applyTeam(result, refresh) {
  if (account && result.me.id !== account.id) {
    signOut();
    return;
  }
  const prev = revision,
    whoChanged = JSON.stringify([account, roster]) !== JSON.stringify([result.me, result.operators]);
  account = result.me;
  roster = result.operators;
  $("operatorName").value = account.name;
  $("operatorName").readOnly = $("amendBy").readOnly = true;
  $("accountRole").textContent = account.role + " · Team workspace";
  $("logout").hidden = false;
  const next = new Map(data.map((x) => [x.id, x])),
    reports = new Map(posts.map((p) => [p.id, p]));
  for (const row of result.rows) {
    const x = { ...row.body, _rev: row.rev };
    const arr = (v) => (Array.isArray(v) ? v : []);
    x.attachments = arr(x.attachments).filter((f) => typeof f?.key === "string");
    if (row.kind === "post") {
      x.sites = arr(x.sites);
      x.issueIds = arr(x.issueIds);
      x.text = String(x.text || "");
      reports.set(x.id, x);
    } else {
      x.managementUpdate = row.kind === "directive";
      x.history = arr(x.history);
      x.summary = String(x.summary || "");
      x.acknowledgements = arr(x.acknowledgements);
      x.amendments = arr(x.amendments);
      x.thread = arr(x.thread);
      next.set(x.id, x);
    }
  }
  revision = result.rev;
  setStatus("Team connected");
  if (!whoChanged && prev === revision) return;
  data = [...next.values()];
  posts = [...reports.values()].sort(newest);
  if (refresh) {
    // Keep draft content and keyboard focus when a teammate posts a reply.
    const active = document.activeElement;
    const expanded = all("details[data-post][open]").map((el) => el.dataset.post);
    const focused = active.closest(".reply-form")?.closest("[data-management]")?.dataset.management;
    const start = focused ? active.selectionStart : 0;
    showRole();
    render();
    for (const el of all("details[data-post]")) if (expanded.includes(el.dataset.post)) el.open = true;
    if (focused) {
      const input = all(".management-post")
        .find((el) => el.dataset.management === focused)
        ?.querySelector("input[name=message]");
      if (input) {
        input.focus({ preventScroll: true });
        input.setSelectionRange(start, start);
      }
    }
    const added = result.rows.filter((r) => r.kind === "post");
    if (added.length) notify(added[0].body.shift + " passdown submitted", "Open Passdowns to review.");
    if (result.rows.some((r) => r.kind === "directive" && pending(item(r.body.id))))
      toast("Management update awaiting your acknowledgement.");
  }
}
function showRole() {
  $("newPost").hidden = page === "roc" && !canManage();
  $("pendingOnly").hidden = !isOperator();
  document.querySelector(".profile").firstChild.textContent = "Signed in as";
}
async function remote(command = "read", payload = {}) {
  const { data: result, error } = await client
    .rpc("roc_sync", { since_rev: revision, command, payload })
    .abortSignal(AbortSignal.timeout(15000));
  if (error) throw error;
  return result;
}
function handleRemoteError(error) {
  const code = String(error?.message || "");
  if (/NO_MEMBERSHIP|JWT expired|invalid JWT/i.test(code) || error?.code === "PGRST301") {
    if (account) {
      signOut();
      return;
    }
    accessScreen("This account has no active ROC membership. Ask your administrator to check access.");
    return;
  }
  if (/STALE_RECORD/.test(code)) {
    toast("This item changed. Close it and review the latest version before retrying.");
    return;
  }
  if (/LEAD_ONLY/.test(code)) {
    toast("Only supervisors and managers can publish directives.");
    return;
  }
  setStatus("Connection interrupted", true);
  toast("Could not confirm the save. Check the latest posts before retrying.");
}
async function syncTeam() {
  if (!client || !account || syncing || saving || busy) return;
  syncing = true;
  try {
    const result = await remote();
    if (!saving && !busy && result.rev >= revision) applyTeam(result, true);
  } catch (e) {
    if (/NO_MEMBERSHIP|JWT expired|invalid JWT/i.test(e?.message) || e?.code === "PGRST301") signOut();
    else setStatus("Reconnecting…", true);
  } finally {
    syncing = false;
  }
}
async function teamWrite(command, payload) {
  if (saving || !account) return false;
  saving = true;
  try {
    const result = await remote(command, payload);
    applyTeam(result, false);
    return true;
  } catch (e) {
    handleRemoteError(e);
    return false;
  } finally {
    saving = false;
  }
}
function teamEdit(x, updated, fields) {
  if (!isManagement(x)) return teamWrite("issue", { issues: [updated] });
  const command = fields.thread
    ? "reply"
    : fields.withdrawnAt
      ? "withdraw"
      : fields.withdrawnAt === null
        ? "restore"
        : fields.amendments
          ? "amend"
          : "ack";
  return teamWrite(command, {
    id: x.id,
    edition: x.edition,
    summary: updated.summary,
    title: updated.title,
    action: updated.action,
    withdrawalReason: updated.withdrawalReason,
    message: fields.thread?.at(-1)?.message,
  });
}
function publishTeam(plan) {
  if (manager) return teamWrite("publish", plan.records[0]);
  const post = plan.reports[0];
  return teamWrite("handover", { post, issues: plan.records.filter((x) => post.issueIds.includes(x.id)) });
}
async function enterTeam() {
  try {
    applyTeam(await remote(), false);
    $("access").hidden = true;
    document.querySelector(".app-shell").hidden = false;
    showPage("overview");
  } catch (e) {
    if (e?.message?.includes("NO_MEMBERSHIP")) handleRemoteError(e);
    else accessScreen("Unable to load this workspace. Check your connection and team setup.");
  }
}
async function initHub() {
  if (!config || typeof config.url !== "string" || typeof config.publishableKey !== "string") {
    accessScreen("Configuration could not load. Check config.js in your published folder.");
    $("signForm").hidden = true;
    return;
  }
  if (!teamMode) {
    load();
    showPage("overview");
    return;
  }
  accessScreen("Sign in with your ROC team account.");
  if (
    !/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(config.url) ||
    !config.publishableKey?.startsWith("sb_publishable_") ||
    !window.supabase
  ) {
    accessScreen("Team setup is incomplete. Check config.js and the bundled Supabase client.");
    $("signForm").hidden = true;
    return;
  }
  client = window.supabase.createClient(config.url, config.publishableKey, {
    auth: { storage: sessionStorage, storageKey: "roc-auth", detectSessionInUrl: false },
  });
  client.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_OUT" && account) signOut();
  });
  $("signForm").onsubmit = async (e) => {
    e.preventDefault();
    $("signIn").disabled = true;
    try {
      const { error } = await client.auth.signInWithPassword({
        email: $("email").value.trim(),
        password: $("password").value,
      });
      $("password").value = "";
      if (error) accessScreen("Sign-in failed. Check your email and password.");
      else await enterTeam();
    } catch {
      accessScreen("Unable to connect. Check your network and try again.");
    } finally {
      $("signIn").disabled = false;
    }
  };
  const {
    data: { session },
  } = await client.auth.getSession();
  if (session) await enterTeam();
  setInterval(syncTeam, 15000);
  window.addEventListener("focus", syncTeam);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) syncTeam();
  });
}

setInterval(tick, 15000);
window.addEventListener("focus", tick);
initHub().then(tick);
