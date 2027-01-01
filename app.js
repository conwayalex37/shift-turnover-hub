let serverOffset = 0;
const clock = () => Date.now() + serverOffset;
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
const now = () => new Date(clock()).toISOString(),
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
  priorities = ["Critical", "Urgent", "High", "Normal", "Medium", "Low", "Informational", "General"];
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
  const t = Date.parse(/^\d{4}-\d\d-\d\d$/.test(value) ? value + "T00:00:00-07:00" : value);
  return (isNaN(t) ? 0 : t) + 43200000;
}
const reviewDue = (x) => !isManagement(x) && !finished(x) && clock() >= dueTime(x);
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
        (n) => `<div><b>${esc(n.title)}</b><p>${esc(n.message)}</p><small>${stamp(n.created)}</small></div>`,
      )
      .join("") || empty("No notifications");
}
async function edit(x, fields, event, review = false) {
  const time = now();
  if (x.priority === "Critical" && fields.priority && fields.priority !== "Critical") {
    const why = prompt("Reason for lowering Critical at " + x.site)?.trim();
    if (!why) {
      render();
      return false;
    }
    fields.overrideReason = why;
    event += " · Reason · " + why;
  }
  const updated = {
    ...x,
    ...fields,
    updated: localDate(),
    modifiedAt: time,
    history: [...x.history, stamp(time) + " · " + person() + " — " + event],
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
  endLocalTasks();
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
    if (Math.abs(a.length - k.length) > 1 || a.match(/\d/g)?.join() !== k.match(/\d/g)?.join()) return false;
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
    if (
      !line ||
      reportHeader(line) ||
      (!group && !entries.length && /^#/.test(raw) && !heading.test(line) && !line.includes(":"))
    )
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
      // Equipment subheadings and indented bullets belong to the site above them.
      const subheading =
        /^(?:[a-z]+[\w.-]*\d[\w.-]*|(?:megapack|inverter|turbine|unit|block|pcs|rack|feeder|battery)\s*#?\s*[\w.-]+)\s*:/i.test(
          value,
        );
      if (group && !guess && subheading && group.sites.some((site) => site !== "Unassigned")) {
        group.lines.push(value);
        continue;
      }
      if (group && !guess && (!/^\s*[-*•]\s+/.test(raw) || /^\s/.test(raw) || !group.lines.join("").trim())) {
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
  const logs = normalized(logCodes(p.summary));
  if (logs) {
    const hits = activeItems().filter(
      (x) => x.site === p.site && [x.logs, logCodes(x.summary)].some((v) => v && normalized(v) === logs),
    );
    if (hits.length === 1) return hits[0].id;
  }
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

// The same attachment metadata is used for local posts, team posts, and procedure versions.
const MB = 1024 * 1024,
  attachmentLimit = 10 * MB;
const freshDraft = () => ({ rows: [], steps: false, request: "", site: "" });
const attachmentDrafts = { operator: freshDraft(), management: freshDraft() };
let draft = freshDraft(),
  amending = false,
  planNumber = 0,
  proposedGuide = null,
  dragFrom = -1;
const draftFiles = new Map();
const packSize = (rows) => rows.reduce((sum, r) => sum + (r.file?.size || Number(r.size) || 0), 0);
const displaySize = (n) => (n >= MB ? (n / MB).toFixed(1) + " MB" : Math.ceil(n / 1024) + " KB");
const attachmentText = (rows) =>
  (rows || []).map((f) => [f.name, f.caption].filter(Boolean).join(" ")).join(" ");
const attachmentLabel = (rows) => {
  if (!rows?.length) return "";
  const steps = rows.some((r) => r.step);
  return rows.length + (steps ? " step" : " attachment") + (rows.length === 1 ? "" : "s");
};
function approvedRows(p) {
  return Array.isArray(p?.organized)
    ? p.organized.filter((row) => row && typeof row.summary === "string" && typeof row.site === "string")
    : [];
}
function visibleText(p) {
  const rows = approvedRows(p);
  if (rows.length)
    return rows.map((row) => (row.site === "Unassigned" ? "" : row.site + ": ") + row.summary).join("\n");
  if (p?.guideOnly && p.attachments?.some((x) => x.step)) return "";
  return p?.text || "";
}
function publishedLine(row) {
  const label = row.site === "Unassigned" ? "General" : row.site;
  const priority = priorities.includes(row.priority) ? row.priority : "General";
  const content = row.summary
    .split(/\r?\n/)
    .map((line, i) => {
      const sub = line.match(/^([^:\n]{1,36}):\s+(.*)$/);
      const body = sub ? `<strong>${esc(sub[1])}:</strong> ${esc(sub[2])}` : esc(line);
      return i || sub ? `<span class="brief-cont">${body}</span>` : body;
    })
    .join("");
  return `<div class="brief-line"><div><b>${esc(label)}:</b> ${content}${(row.logs && !row.summary.includes(row.logs)) || row.next ? `<small class="row-meta">${esc([row.summary.includes(row.logs) ? "" : row.logs, row.next].filter(Boolean).join(" · "))}</small>` : ""}</div><span class="tag ${priority}">${priority}</span></div>`;
}
const briefingText = (p) =>
  [
    approvedRows(p).length
      ? approvedRows(p)
          .map((r) =>
            [
              critical(r) || r.priority === "High" ? r.priority : "",
              r.site === "Unassigned" ? "" : r.site,
              r.summary,
              r.next,
            ]
              .filter(Boolean)
              .join(". "),
          )
          .join(". ")
      : visibleText(p),
    p?.next,
    p?.guideSite && p.guideSite !== "Unassigned" ? p.guideSite : "",
    ...(p?.attachments || []).map((f) =>
      f.caption ? (f.step ? "Step " + f.step + ". " : "") + f.caption : "",
    ),
  ]
    .filter(Boolean)
    .join(". ");
function fileKind(name, type = "") {
  const ext = String(name || "")
    .toLowerCase()
    .split(".")
    .pop();
  if (
    ["png", "gif", "jpg", "jpeg", "webp", "bmp", "avif"].includes(ext) ||
    /^image\/(png|jpeg|gif|bmp|webp|avif)$/.test(type)
  )
    return "image";
  if (ext === "pdf" || type === "application/pdf") return "pdf";
  if (["docx", "pptx", "xlsx"].includes(ext)) return ext;
  if (["txt", "md", "csv", "log", "json", "tsv"].includes(ext) || type === "text/plain") return "text";
  if (["mp4", "webm", "mov", "m4v"].includes(ext)) return "video";
  if (["wav", "mp3", "m4a", "ogg"].includes(ext)) return "audio";
  return "";
}
function previewSlot(f) {
  return `<roc-preview data-key="${esc(f.key)}" data-file="${esc(f.name)}" data-type="${esc(f.type)}"><small>Loading preview…</small></roc-preview>`;
}
function displayRow(f, index, editor) {
  const step = editor ? (draft.steps ? index + 1 : 0) : Number(f.step) || 0;
  const title = f.note ? "Instruction" : f.name || "Attachment";
  const available = f.key && !f.note;
  const preview = available ? previewSlot(f) : f.note ? "" : "<small>Older record · filename only</small>";
  const drag = editor
    ? `<button type="button" draggable="true" class="drag-handle" title="Drag to reorder" aria-label="Drag attachment ${index + 1}">⠿</button>`
    : "";
  const tools = editor
    ? `<div class="row-moves">
 <button data-move="-1" aria-label="Move item ${index + 1} up" ${!index ? "disabled" : ""}>↑</button>
 <button data-move="1" aria-label="Move item ${index + 1} down" ${index === draft.rows.length - 1 ? "disabled" : ""}>↓</button>
 <button data-remove-file aria-label="Remove item ${index + 1}">×</button></div>`
    : "";
  return `<section class="file-entry" data-row="${index}">
 <div class="file-bar">${drag}${step ? `<b class="step-num">Step ${step}</b>` : ""}<strong>${esc(title)}</strong>${tools}</div>
 ${editor ? `<textarea class="file-caption" aria-label="Description for item ${index + 1}" rows="2" placeholder="${step ? "Describe this step…" : "Add a caption (optional)…"}">${esc(f.caption)}</textarea>` : f.caption ? `<p class="step-copy">${esc(f.caption)}</p>` : ""}
 ${preview}
 <div class="file-actions">${available || f.note ? `<button type="button" class="text-btn" data-enlarge>${step ? "View step" : "Expand"}</button>` : ""}
 ${available && !editor ? `<button class="text-btn" data-download="${esc(f.key)}" data-name="${esc(title)}">Download ${esc(title)}</button>` : ""}</div>
 </section>`;
}
function fileLinks(files = []) {
  if (!Array.isArray(files) || !files.length) return "";
  const groups = [];
  for (const row of files.filter(Boolean)) {
    if (!groups.length || groups.at(-1)[0].batch !== row.batch) groups.push([]);
    groups.at(-1).push(row);
  }
  return groups
    .map(
      (
        group,
      ) => `<section class="post-files ${group[0].step ? "walkthrough" : ""}"><div class="file-heading"><b>${group[0].step ? "Step-by-step guide" : "Attachments"} · ${group.length}</b>
 ${group[0].step ? '<button class="text-btn" data-start-guide>Walk through →</button>' : ""}</div>
 <div class="file-set">${group.map((f, i) => displayRow(f, i, false)).join("")}</div></section>`,
    )
    .join("");
}

let documentTools;
function loadTools() {
  if (window.rocDocs) return Promise.resolve(window.rocDocs);
  if (!documentTools)
    documentTools = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "preview-engine.js?v=320a";
      script.onload = () => (window.rocDocs ? resolve(window.rocDocs) : reject(Error()));
      script.onerror = () => {
        documentTools = null;
        reject(Error());
      };
      document.head.append(script);
    });
  return documentTools;
}
// Render only text nodes from Office documents. Do not process macros, embedded HTML or external resources.
async function officeText(file, kind) {
  const { unzipSync } = await loadTools();
  const paths = {
    docx: /^word\/document.xml$/,
    pptx: /^ppt\/slides\/slide\d+\.xml$/,
    xlsx: /^xl\/(sharedStrings|worksheets\/sheet\d+)\.xml$/,
  };
  let budget = 8 * MB;
  const xml = unzipSync(new Uint8Array(await file.arrayBuffer()), {
    filter(entry) {
      if (!paths[kind].test(entry.name)) return false;
      budget -= entry.originalSize;
      if (budget < 0 || entry.originalSize > 5 * MB) throw Error();
      return true;
    },
  });
  const tags = (node, name) => [...node.getElementsByTagNameNS("*", name)];
  const doc = (path) => {
    const raw = new TextDecoder().decode(xml[path]);
    if (/<!DOCTYPE|<!ENTITY/i.test(raw)) throw Error();
    const tree = new DOMParser().parseFromString(raw, "application/xml");
    if (tags(tree, "parsererror").length) throw Error();
    return tree;
  };
  const strings = xml["xl/sharedStrings.xml"]
    ? tags(doc("xl/sharedStrings.xml"), "si").map((t) => t.textContent)
    : [];
  const lines = [];
  for (const path of Object.keys(xml).sort((a, b) => a.localeCompare(b, "en", { numeric: true }))) {
    if (path === "xl/sharedStrings.xml") continue;
    const tree = doc(path);
    if (kind === "xlsx") {
      lines.push("Sheet " + path.match(/\d+/)[0]);
      for (const row of tags(tree, "row")) {
        if (lines.length > 1500) break;
        lines.push(
          tags(row, "c")
            .map((c) => {
              const v = tags(c, "v")[0]?.textContent ?? tags(c, "t")[0]?.textContent ?? "";
              return c.getAttribute("r") + " " + (c.getAttribute("t") === "s" ? strings[+v] || "" : v);
            })
            .join("    "),
        );
      }
    } else {
      if (kind === "pptx") lines.push("Slide " + path.match(/\d+/)[0]);
      for (const p of tags(tree, "p"))
        lines.push(
          tags(p, "t")
            .map((t) => t.textContent)
            .join(""),
        );
    }
  }
  const value = lines.join("\n").trim();
  if (!value) throw Error();
  return value.slice(0, 60000) + (value.length > 60000 || lines.length > 1500 ? "\n[Preview shortened]" : "");
}
const fetching = new Map();
async function getFile(key) {
  if (draftFiles.has(key)) return draftFiles.get(key);
  if (!fetching.has(key)) {
    const job = (async () => {
      if (teamMode) {
        const { data: blob, error } = await client.storage.from("roc-attachments").download(key);
        if (error) throw error;
        return blob;
      }
      const db = await fileStore();
      return new Promise((resolve, reject) => {
        const req = db.transaction("files").objectStore("files").get(key);
        req.onsuccess = () => (req.result ? resolve(req.result) : reject(Error("Missing file")));
        req.onerror = () => reject(req.error);
      });
    })().finally(() => fetching.delete(key));
    fetching.set(key, job);
  }
  return fetching.get(key);
}
async function download(b) {
  try {
    const file = await getFile(b.dataset.download);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = b.dataset.name || "attachment";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  } catch {
    toast("File unavailable. Check your connection and access.");
  }
}
const previewObserver =
  typeof IntersectionObserver === "function"
    ? new IntersectionObserver(
        (entries) => {
          for (const e of entries)
            if (e.isIntersecting) {
              previewObserver.unobserve(e.target);
              e.target.start();
            }
        },
        { rootMargin: "160px" },
      )
    : null;
class RocPreview extends HTMLElement {
  connectedCallback() {
    if (previewObserver) previewObserver.observe(this);
    else
      queueMicrotask(() => {
        if (this.isConnected) this.start();
      });
  }
  disconnectedCallback() {
    previewObserver?.unobserve(this);
    this.run = null;
    if (this.objectURL) URL.revokeObjectURL(this.objectURL);
    this.pdf?.destroy()?.catch(() => {});
    this.pdf = null;
  }
  fallback(copy = "Preview unavailable. You can still save the original file.") {
    this.replaceChildren();
    const msg = document.createElement("small");
    msg.textContent = copy;
    this.append(msg);
  }
  async start() {
    if (!this.isConnected || this.run) return;
    const token = (this.run = {});
    const current = () => this.isConnected && token === this.run;
    try {
      const file = await getFile(this.dataset.key);
      if (!current()) return;
      const kind = fileKind(this.dataset.file, this.dataset.type || file.type);
      if (!kind || file.size > attachmentLimit) return this.fallback();
      if (kind === "pdf") {
        const { getDocument } = await loadTools();
        const bytes = new Uint8Array(await file.arrayBuffer());
        if (!current()) return;
        this.pdf = getDocument({
          data: bytes,
          isEvalSupported: false,
          useWasm: false,
          useSystemFonts: true,
          maxImageSize: 16000000,
          stopAtErrors: true,
        });
        const pdf = await this.pdf.promise;
        if (!current()) return;
        this.innerHTML =
          '<div class="pdf-page"></div><div class="pdf-controls"><button type="button" class="mini-action" aria-label="Previous PDF page">‹</button><small aria-live="polite"></small><button type="button" class="mini-action" aria-label="Next PDF page">›</button></div>';
        const [prev, next] = this.querySelectorAll("button");
        let n = 1;
        const show = async (pageNo) => {
          prev.disabled = next.disabled = true;
          try {
            const p = await pdf.getPage(pageNo);
            if (!current()) return;
            const v = p.getViewport({ scale: 1 }),
              scale = Math.min(3, 1600 / v.width, 2400 / v.height);
            const viewport = p.getViewport({ scale });
            const canvas = document.createElement("canvas");
            canvas.width = Math.ceil(viewport.width);
            canvas.height = Math.ceil(viewport.height);
            canvas.setAttribute("aria-label", "PDF page " + pageNo);
            await p.render({ canvas, canvasContext: canvas.getContext("2d"), viewport }).promise;
            if (!current()) return;
            n = pageNo;
            this.firstElementChild.replaceChildren(canvas);
            this.querySelector("small").textContent = "Page " + n + " of " + pdf.numPages;
            prev.disabled = n === 1;
            next.disabled = n === pdf.numPages;
          } catch {
            if (current()) this.fallback();
          }
        };
        prev.onclick = () => show(n - 1);
        next.onclick = () => show(n + 1);
        await show(Number(this.dataset.page) || 1);
        return;
      }
      if (["text", "docx", "pptx", "xlsx"].includes(kind)) {
        const text =
          kind === "text"
            ? (await file.slice(0, 64000).text()) + (file.size > 64000 ? "\n[Preview shortened]" : "")
            : await officeText(file, kind);
        if (!current()) return;
        const pre = document.createElement("pre");
        pre.textContent = text;
        this.replaceChildren(pre);
        if (kind !== "text") {
          const label = document.createElement("small");
          label.textContent = "Text preview · Check the original for layout and graphics.";
          this.prepend(label);
        }
        return;
      }
      const media = document.createElement(kind === "image" ? "img" : kind);
      if (kind === "image") {
        media.alt = this.dataset.file;
        media.onclick = () => this.closest(".file-entry")?.querySelector("[data-enlarge]")?.click();
      } else {
        media.controls = true;
        media.preload = "metadata";
      }
      media.onerror = () => {
        if (current()) this.fallback();
      };
      this.objectURL = URL.createObjectURL(file);
      media.src = this.objectURL;
      this.replaceChildren(media);
    } catch {
      if (current()) this.fallback("Unable to preview this file. Check the file format or connection.");
    }
  }
}
customElements.define("roc-preview", RocPreview);

const viewer = $("fileViewer");
let slides = [],
  slideNumber = 0;
function presentSlide(n) {
  const row = slides[n];
  if (!row) return;
  slideNumber = n;
  const caption =
    row.querySelector(".file-caption")?.value || row.querySelector(".step-copy")?.textContent || "";
  $("viewerTitle").textContent = row.querySelector("strong").textContent;
  $("viewerCaption").textContent = caption;
  $("viewerCaption").hidden = !caption;
  $("viewerPosition").textContent =
    (row.querySelector(".step-num") ? "Step " : "Item ") + (n + 1) + " of " + slides.length;
  $("viewerPrev").disabled = n === 0;
  $("viewerNext").disabled = n === slides.length - 1;
  const original = row.querySelector("roc-preview");
  const target = $("viewerMedia");
  target.replaceChildren();
  target.classList.remove("zoomed");
  $("zoomFile").hidden =
    !original || !["image", "pdf"].includes(fileKind(original.dataset.file, original.dataset.type));
  $("zoomFile").textContent = "Zoom in";
  if (original) {
    const copy = original.cloneNode(false);
    copy.dataset.page = original.querySelector(".pdf-controls small")?.textContent.match(/\d+/)?.[0] || "1";
    copy.textContent = "Loading preview…";
    target.append(copy);
  } else if (!caption) target.textContent = "No preview available.";
}
document.addEventListener("click", (e) => {
  const trigger = e.target.closest("[data-enlarge],[data-start-guide]");
  if (!trigger) return;
  const container = trigger.closest(".post-files") || $("attachmentList");
  slides = [...container.querySelectorAll(".file-entry")];
  const start = Math.max(0, slides.indexOf(trigger.closest(".file-entry")));
  if (!slides.length) return;
  container.querySelectorAll("video,audio").forEach((el) => el.pause());
  viewer.showModal();
  presentSlide(start);
});
$("zoomFile").onclick = () => {
  $("zoomFile").textContent = $("viewerMedia").classList.toggle("zoomed") ? "Fit to view" : "Zoom in";
};
$("viewerPrev").onclick = () => presentSlide(slideNumber - 1);
$("viewerNext").onclick = () => presentSlide(slideNumber + 1);
$("viewerClose").onclick = () => viewer.close();
viewer.addEventListener("close", () => {
  slides = [];
  $("viewerMedia").replaceChildren();
});
viewer.addEventListener("keydown", (e) => {
  if (e.target.matches("video,audio")) return;
  if (e.key === "ArrowLeft") presentSlide(slideNumber - 1);
  if (e.key === "ArrowRight") presentSlide(slideNumber + 1);
});
function editAttachments(where) {
  amending = !!where;
  draft = where
    ? {
        ...freshDraft(),
        steps: where.attachments?.some((x) => x.step),
        rows: (where.attachments || []).map((f) => ({ ...f })),
      }
    : attachmentDrafts[editingKey];
  $(where ? "amendSlot" : "composeSlot").append($("attachmentEditor"));
  $("reportFiles").value = "";
  $("guideRequest").value = draft.request;
  $("includeFiles").checked = false;
  $("procedureTools").open = false;
  $("aiGuide").hidden = $("includeLabel").hidden = !teamMode;
  $("aiHelp").textContent = teamMode
    ? "AI sends your instructions, report, captions, site names and filenames to OpenAI. Include file contents only if approved."
    : "Local sorting works offline. Team mode with the optional OpenAI setup enables AI suggestions.";
  invalidateGuide();
  drawFiles();
}
function drawFiles() {
  draftFiles.clear();
  draft.rows.forEach((f) => {
    if (f.file) draftFiles.set(f.key, f.file);
  });
  $("stepsToggle").checked = !!draft.steps;
  $("attachmentCount").textContent = draft.rows.length
    ? displaySize(packSize(draft.rows)) + " of 10 MB"
    : "10 MB total";
  $("attachmentList").innerHTML = draft.rows.map((r, i) => displayRow(r, i, true)).join("");
  $("addInstruction").hidden = !draft.steps;
  $("attachmentList").classList.toggle("walkthrough", !!draft.steps);
}
function addFiles(files) {
  if (!files.length || busy) return;
  if (packSize(draft.rows) + files.reduce((n, f) => n + f.size, 0) > attachmentLimit) {
    toast("These files would exceed 10 MB. Remove a file or select a smaller one.");
    return;
  }
  invalidateGuide();
  const start = draft.rows.length;
  for (const file of files)
    draft.rows.push({
      file,
      name: file.name || "Attachment",
      size: file.size,
      type: file.type || "",
      caption: "",
      key: uid(),
    });
  drawFiles();
  $("attachmentList").children[start]?.scrollIntoView({ block: "nearest" });
}
function packGuide() {
  const batch = uid();
  const rows = draft.rows
    .filter((f) => !f.note || f.caption?.trim())
    .map((f, i) => ({
      ...f,
      key: f.file ? (teamMode ? account.id + "/" : "") + uid() : f.key,
      batch,
      step: draft.steps ? i + 1 : 0,
    }));
  return { files: rows.filter((f) => f.file), metadata: rows.map(({ file, ...attrs }) => attrs) };
}
$("reportFiles").onchange = (e) => {
  addFiles([...e.target.files]);
  e.target.value = "";
};
const dropZone = $("fileDrop");
dropZone.ondragover = (e) => {
  e.preventDefault();
  dropZone.classList.add("drop-ready");
};
dropZone.ondragleave = () => dropZone.classList.remove("drop-ready");
dropZone.ondrop = (e) => {
  e.preventDefault();
  dropZone.classList.remove("drop-ready");
  addFiles([...e.dataTransfer.files]);
};
document.addEventListener("paste", (e) => {
  if (!e.target.closest("#pasteModal,#amendManagementModal") || !e.clipboardData?.files?.length) return;
  e.preventDefault();
  addFiles([...e.clipboardData.files]);
});
$("stepsToggle").onchange = (e) => {
  invalidateGuide();
  draft.steps = e.target.checked;
  drawFiles();
};
$("addInstruction").onclick = () => {
  invalidateGuide();
  draft.rows.push({ note: true, key: uid(), caption: "" });
  drawFiles();
  $("attachmentList").lastElementChild.querySelector("textarea").focus();
};
function rearrange(i, j) {
  if (i < 0 || j < 0 || j >= draft.rows.length || i === j) return;
  invalidateGuide();
  draft.rows.splice(j, 0, draft.rows.splice(i, 1)[0]);
  drawFiles();
  $("attachmentList").children[j]?.querySelector(".drag-handle").focus();
}
const editorRows = $("attachmentList");
editorRows.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const i = Number(b.closest("[data-row]").dataset.row);
  if (b.hasAttribute("data-remove-file")) {
    draft.source = undefined;
    invalidateGuide();
    draft.rows.splice(i, 1);
    drawFiles();
  }
  if (b.dataset.move) rearrange(i, i + Number(b.dataset.move));
});
editorRows.oninput = (e) => {
  if (!e.target.matches(".file-caption")) return;
  draft.rows[Number(e.target.closest("[data-row]").dataset.row)].caption = e.target.value;
  invalidateGuide();
};
editorRows.ondragstart = (e) => {
  if (!e.target.closest(".drag-handle")) return;
  dragFrom = Number(e.target.closest("[data-row]").dataset.row);
  e.dataTransfer.setData("application/x-roc-step", String(dragFrom));
};
editorRows.ondragover = (e) => {
  if (dragFrom >= 0) e.preventDefault();
};
editorRows.ondrop = (e) => {
  if (dragFrom < 0) return;
  e.preventDefault();
  const row = e.target.closest("[data-row]");
  if (row) rearrange(dragFrom, Number(row.dataset.row));
  dragFrom = -1;
};
editorRows.ondragend = () => (dragFrom = -1);

// Draft only. No automatic publishing and no automatic transfer of file contents.
function invalidateGuide() {
  planNumber++;
  proposedGuide = null;
  $("guideReview").replaceChildren();
  $("guideStatus").textContent = "";
  $("aiGuide").disabled = false;
}
for (const id of ["guideRequest", "reportText", "amendManagementText", "includeFiles", "managementTarget"]) {
  $(id).addEventListener("input", () => {
    draft.request = $("guideRequest").value;
    invalidateGuide();
  });
}
function localGuide(text, request, rows) {
  const site = mentions(request)[0] || mentions(text)[0] || "";
  const lines = text.split(/\r?\n/).filter((s) => s.trim());
  const first = lines[0] || "";
  if (/^#/.test(first) && lines.length > 1) lines.shift();
  const numbered = lines.some((s) => /^\s*(?:step\s*)?\d+[.:)]\s+/i.test(s));
  const steps = [];
  for (const line of lines) {
    const start = /^\s*(?:step\s*)?\d+[.:)]\s+/i;
    if (numbered && !start.test(line) && steps.length) steps.at(-1).text += "\n" + line.trim();
    else
      steps.push({
        text: clean(line.replace(start, "")),
        attachment: steps.length < rows.length ? steps.length + 1 : 0,
      });
  }
  if (!steps.length) rows.forEach((r, i) => steps.push({ text: r.caption || "", attachment: i + 1 }));
  return {
    site,
    steps,
    review: "Steps follow the source order. Check the file paired with each instruction.",
  };
}
async function aiFile(row) {
  const kind = fileKind(row.name, row.type);
  if (!["pdf", "image", "text", "docx", "pptx", "xlsx"].includes(kind)) return null;
  const file = row.file || (await getFile(row.key));
  if (["text", "docx", "pptx", "xlsx"].includes(kind)) {
    const text = kind === "text" ? await file.text() : await officeText(file, kind);
    if (text.length > 16000 || text.includes("[Preview shortened]"))
      throw Error("Document too long. Paste the relevant section or exclude file contents.");
    return { text };
  }
  if (file.size > 4 * MB)
    throw Error("AI accepts up to 4 MB of source files. Deselect file contents to use captions.");
  const type = kind === "pdf" ? "application/pdf" : file.type || row.type;
  if (!["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(type))
    throw Error("Choose a JPG, PNG, WebP or PDF for AI review, or exclude file contents.");
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ data: reader.result });
    reader.onerror = () => reject(Error("Unable to read the selected file."));
    reader.readAsDataURL(file.slice(0, file.size, type));
  });
}
async function organizeGuide(ai) {
  invalidateGuide();
  const id = planNumber;
  const request = $("guideRequest").value.trim(),
    text = $(amending ? "amendManagementText" : "reportText").value.trim();
  const rows = draft.rows.slice();
  if (!text && !rows.length && !request) {
    $("guideStatus").textContent = "Add source notes or files first.";
    return;
  }
  try {
    let answer;
    if (ai) {
      if (!client || !account) throw Error("Sign in to team mode to use AI.");
      const include = $("includeFiles").checked;
      $("guideStatus").textContent = "Preparing a draft…";
      $("aiGuide").disabled = true;
      const files = [];
      for (const [i, row] of rows.entries()) {
        const content = include && !row.note ? await aiFile(row) : null;
        if (id !== planNumber) return;
        files.push({ number: i + 1, name: row.name || "Text step", caption: row.caption || "", ...content });
      }
      const body = {
        request,
        text,
        files,
        sites: ["ROC", ...directory],
        site: amending
          ? item($("amendManagementId").value)?.site
          : manager
            ? $("managementTarget").value
            : "",
      };
      if (JSON.stringify(body).length > 5800000)
        throw Error("The AI request is too large. Use fewer files or exclude file contents.");
      const { data: result, error } = await client.functions.invoke("organize-procedure", {
        body,
        signal: AbortSignal.timeout(65000),
      });
      if (error || !result?.steps)
        throw Error("AI unavailable. Check the team function and API key, or use local sorting.");
      answer = result;
    } else answer = localGuide(text, request, rows);
    if (id !== planNumber) return;
    if (!Array.isArray(answer.steps) || !answer.steps.length)
      throw Error(answer.review || "No steps found. Add the source instructions first.");
    const used = new Set();
    const proposedRows = answer.steps.map((s) => {
      const i = Number(s.attachment) - 1;
      const row = i >= 0 && !used.has(i) && rows[i];
      if (row) used.add(i);
      const content = String(s.text || row?.caption || "");
      const caption = row?.caption && !content.includes(row.caption) ? content + "\n" + row.caption : content;
      return { ...(row || { key: uid(), note: true }), caption };
    });
    rows.forEach((r, i) => {
      if (!used.has(i)) proposedRows.push({ ...r });
    });
    proposedGuide = proposedRows;
    const suggested = amending
      ? item($("amendManagementId").value)?.site
      : canonical(answer.site) || draft.site || (manager ? $("managementTarget").value : "");
    $("guideStatus").textContent =
      answer.review || "Review every instruction and verify it against the source.";
    $("guideReview").innerHTML =
      `<h3>${ai ? "AI" : "Local"} draft · ${proposedRows.length} steps</h3><label>Site<select id="guideSite" ${amending ? "disabled" : ""}>${options(manager || amending ? ["All sites", ...labels] : ["Unassigned", ...labels.filter((s) => s !== "Unassigned")], suggested)}</select></label>
 <ol>${proposedRows.map((r) => `<li>${esc(r.caption)} ${r.name ? `<small> · ${esc(r.name)}</small>` : ""}</li>`).join("")}</ol>
 <p>Applying keeps your original report. Edit and verify each step before posting.</p>
 <button type="button" class="primary-btn" id="applySteps">Use these steps</button> <button id="cancelSteps" class="text-btn">Discard draft</button>`;
    $("cancelSteps").onclick = invalidateGuide;
    $("applySteps").onclick = () => {
      if (!proposedGuide) return;
      draft.rows = proposedGuide;
      draft.steps = true;
      draft.source = text;
      draft.site = $("guideSite").value;
      if (manager && !amending) {
        $("managementTarget").value = draft.site;
        $("directiveType").value = "New procedure / work instruction";
      }
      invalidateGuide();
      drawFiles();
      $("procedureTools").open = false;
      $("attachmentList").scrollIntoView({ block: "start" });
      toast("Steps added to your draft. Review before publishing.");
    };
    $("guideReview").scrollIntoView({ block: "nearest" });
  } catch (err) {
    if (id === planNumber)
      $("guideStatus").textContent = err.message || "Unable to organize. Use local sorting.";
  } finally {
    if (id === planNumber) $("aiGuide").disabled = false;
  }
}
$("localGuide").onclick = () => organizeGuide(false);
$("aiGuide").onclick = () => organizeGuide(true);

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
      const { error } = await client.storage.from("roc-attachments").upload(f.key, f.file, { upsert: false });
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
  closeNavigation();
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
  invalidateGuide();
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
function openPaste(roc, shared = false) {
  if (roc && !canManage()) return;
  manager = roc;
  editingKey = shared ? "shared" : roc ? "management" : "operator";
  if (!shared) sharedPlan = null;
  $("reportText").readOnly = shared;
  $("reportShift").disabled = $("reportDate").disabled = shared;
  $("individual").hidden = roc;
  $("individual").open = false;
  $("suggestAI").hidden = roc || !teamMode;
  $("defaultLogs").value = $("defaultNext").value = "";
  $("audienceList").innerHTML = roc
    ? `<details><summary>Additional sites</summary><div class="inline checks">${directory.map((site) => `<label><input type="checkbox" value="${esc(site)}">${esc(site)}</label>`).join("")}</div></details>`
    : "";
  $("liveChecks").innerHTML = roc ? "" : checkHints(drafts[editingKey]);
  const ctx = shiftContext();
  $("reportText").value = drafts[editingKey];
  editAttachments(null);
  $("reportFiles").value = "";
  $("reportText").placeholder = roc
    ? "Enter a title on the first line, then the instruction…"
    : "Paste the complete passdown here…\n\nSite A and Site B: Shared update\nSite C: Separate update";
  document.querySelector("label[for=reportText]").textContent = roc ? "Management communication" : "Passdown";
  $("reportDate").value = roc ? localDate() : ctx.date;
  $("reportShift").value = ctx.shift;
  $("reportType").selectedIndex = 0;
  $("reportPriority").value = "Normal";
  $("directiveType").selectedIndex = 0;
  $("managementAckMode").value = "required";
  $("managementAuthorSelect").value = "";
  $("managementAuthorSelect").parentElement.hidden = teamMode;
  if (teamMode) $("managementCustomAuthor").value = person();
  if (!teamMode) $("managementCustomAuthor").value = "";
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
  if (shared) {
    $("reportDate").value = pad.ctx.date;
    $("reportShift").value = pad.ctx.shift;
    $("pasteTitle").textContent = "Review shared passdown";
    $("submissionHelper").textContent = "Submit together or organize first. Close to edit the live draft.";
  }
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
    const hint = detect(p.summary, p.site);
    return {
      ...p,
      matchRev: item(action)?._rev,
      action,
      logs: logCodes(p.summary) || item(action)?.logs || $("defaultLogs").value,
      next: item(action)?.next || $("defaultNext").value,
      hint: hint.hint,
      rule: hint.rule,
      priority: higher(hint.priority, item(action)?.priority || $("reportPriority").value),
    };
  });
  $("reviewArea").classList.remove("hidden");
  drawReview();
  if (proposed.length) priorityBanner();
  $("reviewArea").scrollIntoView({ block: "nearest" });
}
function drawReview() {
  $("reviewArea").innerHTML = proposed.length
    ? `<div class="inline"><h3>Review ${proposed.length} updates</h3><button class="text-btn" id="skipReview">Use original text</button></div>
 <p>This is how each entry will appear on Overview. Post only keeps the entry in the briefing without tracking an issue.</p>` +
      proposed
        .map((p, i) => {
          const candidates = activeItems().filter((x) => x.site === p.site);
          return `<section class="preview" data-index="${i}"><div class="report">${publishedLine(p)}</div>${reviewExtras(p)}<div class="form-grid">
 <label>Site${p.suggested ? " (suggested)" : ""}<select data-field="site">${options(labels, p.site)}</select></label>
 <label>Priority<select data-field="priority">${options(priorities, p.priority)}</select></label>
 <label>Action<select data-field="action"><option value="new">Create new</option>${candidates.map((x) => `<option value="${esc(x.id)}" ${x.id === p.action ? "selected" : ""}>Update · ${esc(x.title)} · ${formatDate(x.date)}</option>`).join("")}<option value="skip" ${p.action === "skip" ? "selected" : ""}>Post only</option></select></label></div>${item(p.action) ? `<small>Current issue · ${esc(item(p.action).summary)}</small><label class="check-line"><input type="checkbox" data-resolve-upon ${p.resolve ? "checked" : ""}>Resolve this issue on submission</label>` : ""}</section>`;
        })
        .join("")
    : empty("No site details found. You can still submit the original post.");
}
function preparePost(files) {
  const ctx = shiftContext(),
    time = now(),
    text =
      $("reportText").value.trim() ||
      (manager && files.length ? $("managementTarget").value + " · " + $("directiveType").value : ""),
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
      audience: all("#audienceList input:checked").map((c) => c.value),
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
    let reason = "";
    if (old?.priority === "Critical" && priority !== "Critical") {
      reason = prompt("Reason for lowering Critical at " + site)?.trim();
      if (!reason) throw Error("Keep Critical or provide a reason.");
    }
    const entry =
      stamp(time) +
      " · " +
      person() +
      " · " +
      shift +
      " — " +
      summary +
      (reason ? " · Priority changed · " + reason : "");
    if (old) {
      if (teamMode && old._rev !== p.matchRev)
        throw Error("An issue changed since preview. Organize again to review the latest version.");
      if (old.site !== site || finished(old) || isManagement(old) || links.includes(old.id))
        throw Error("Choose a different open issue or Create new for " + site + ".");
      records[records.indexOf(old)] = {
        ...old,
        logs: p.logs,
        next: p.next,
        overrideReason: reason,
        ...(p.resolve ? { status: "Resolved", resolvedAt: time } : {}),
        section: critical(p) ? "Must Know" : old.section,
        priority,
        summary,
        shift,
        updated: date,
        modifiedAt: time,
        lastReviewedAt: time,
        attachments: [...(old.attachments || []), ...files],
        history: [...old.history, entry + (p.resolve ? " · Resolved" : "")],
      };
      links.push(old.id);
      p.issue = old.id;
    } else {
      const section =
        type === "Standing information"
          ? sections[3]
          : ["Critical", "Urgent", "High"].includes(priority)
            ? sections[0]
            : priority === "General"
              ? sections[2]
              : sections[1];
      const x = {
        id: uid(),
        site,
        logs: p.logs,
        next: p.next,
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
      p.issue = x.id;
    }
  }
  const sites = unique((proposed.length ? proposed : parseReport(text)).map((p) => p.site));
  if (draft.site && draft.site !== "Unassigned" && !sites.includes(draft.site)) sites.push(draft.site);
  const post = {
    id,
    submittedBy: $("operatorName").value.trim(),
    title: reportHeader(first) || /^#/.test(first) ? clean(first) : shift + " passdown",
    text,
    sites,
    shift,
    date,
    // Keep the exact approval independent of mutable issue records.
    ...sharedPlan,
    logs: $("defaultLogs").value.trim() || (!proposed.length ? logCodes(text) : ""),
    next: $("defaultNext").value.trim(),
    follow: snapshotActions(),
    organized: proposed.map(({ site, summary, priority, logs, next, rule, issue, action }) => ({
      site,
      summary,
      priority,
      logs,
      next,
      rule,
      issue: action === "skip" ? undefined : issue,
    })),
    guideOnly: !proposed.length && draft.steps && draft.source === text && files.length > 0,
    guideSite: draft.steps && files.length ? draft.site : "",
    itemCount: links.length,
    issueIds: links,
    createdAt: time,
    attachments: files,
    priority: proposed.reduce((pr, p) => higher(p.priority, pr), $("reportPriority").value),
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
  if (sharedPlan && !teamMode) {
    const n = Object.keys(localStorage).filter((k) =>
      k.startsWith("roc-pad3-" + sharedPlan.room + ":"),
    ).length;
    if (n !== sharedPlan.padSeq) {
      toast("The shared draft changed. Reopen it to review.");
      return;
    }
  }
  if ($("reportFiles").files.length && !draft.rows.length) addFiles([...$("reportFiles").files]);
  if (proposedGuide) {
    toast("Use or discard the draft steps before submitting.");
    $("procedureTools").open = true;
    return;
  }
  const { files, metadata } = packGuide();
  if (files.reduce((n, f) => n + f.file.size, 0) > 10 * 1024 * 1024) {
    toast("Select up to 10 MB of attachments.");
    return;
  }
  let plan;
  try {
    if (
      sharedPlan &&
      (pad.room !== sharedPlan.room ||
        pad.seq !== sharedPlan.padSeq ||
        pad.queue.length ||
        pad.published ||
        posts.some((p) => p.room === sharedPlan.room))
    )
      throw Error("Draft changed or was submitted. Reopen the latest version.");
    if (packSize(metadata) > attachmentLimit) throw Error("Choose up to 10 MB.");
    plan = preparePost(metadata);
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
  endLocalTasks();
  attachmentDrafts[editingKey] = freshDraft();
  draft = attachmentDrafts[editingKey];
  drawFiles();
  drafts[editingKey] = "";
  if (sharedPlan) {
    pad.published = plan.reports[0].id;
    sharedPlan = null;
    drawPad();
  } else saveIndividualDraft(editingKey, "");
  $("briefStyle").selectedIndex = 0;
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
  if (!manager) {
    const board = activeBoard(),
      id = plan.reports[0].id;
    if (!board.order.includes("overview") || board.folded.includes("overview") || briefing?.id !== id) {
      postView(id);
    } else if (board.order[0] !== "overview" || window.scrollY > 150) {
      (window.requestAnimationFrame || window.setTimeout)(() =>
        $("tile-overview").scrollIntoView?.({ block: "start" }),
      );
    }
  }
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
    contains(
      q,
      p.logs,
      p.next,
      p.contributors?.join(" "),
      ...approvedRows(p).map((r) => [r.logs, r.next, r.priority].join(" ")),
      visibleText(p),
      attachmentText(p.attachments),
      p.text,
      p.title,
      p.date,
      p.shift,
      p.submittedBy,
      sites.join(" "),
      linked.join(" "),
    )
  );
}
const matchesIssue = (x, q, site) =>
  (!site || x.site === site) &&
  contains(
    q,
    x.logs,
    x.next,
    x.priority,
    attachmentText(x.attachments),
    x.site,
    x.title,
    x.summary,
    x.action,
    x.status,
    x.date,
    x.history.join(" "),
  );
const tags = (x) =>
  `<span class="tag ${priorities.includes(x.priority) ? x.priority : ""}">${esc(x.priority)}</span><span class="tag ${finished(x) ? "done" : ""}">${esc(x.status)}</span>`;
function reportBody(p) {
  const reviewed = approvedRows(p);
  const guideHeading =
    p.guideSite && p.guideSite !== "Unassigned" ? `<h3 class="guide-site">${esc(p.guideSite)}</h3>` : "";
  const media = guideHeading + fileLinks(p.attachments);
  if (reviewed.length)
    return `<div class="report organized">${reviewed.map(publishedLine).join("")}</div>${media}`;
  if (p.rich && window.richText?.(p.rich))
    return `<div class="report rich">${window.richText(p.rich)}</div>${media}`;
  if (p.guideOnly && p.attachments?.some((x) => x.step)) return media;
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
      .join("") || (!p.text && !p.attachments?.length ? "<p>No details entered.</p>" : "")
  }</div>${media}`;
}
function postContents(p) {
  const links = (p.issueIds || []).map(item).filter(Boolean);
  return ` ${reportBody(p)}${postMeta(p)}${pastActions(p)}${reviewedList(p) ? `<p>Reviewed · ${esc(reviewedList(p))}</p>` : ""}
 ${links.length ? `<div class="links">${links.map((x) => `<button class="mini-action" data-detail="${esc(x.id)}">${esc(x.site)} · ${esc(x.status)} →</button>`).join("")}</div>` : ""}
 <details class="source"><summary>Original post · ${stamp(p.createdAt)}</summary><pre>${esc(p.text)}</pre></details>`;
}
function postCard(p, open = false) {
  return `<details class="panel post" data-post="${esc(p.id)}" ${open ? "open" : ""}><summary><small>${esc(p.shift)} · ${formatDate(p.date)}${p.submittedBy ? " · " + esc(p.submittedBy) : ""} · ${p.itemCount || 0} tracked${p.attachments?.length ? " · " + attachmentLabel(p.attachments) : ""}</small><h3>${esc(clean(p.title) || "Shift passdown")}</h3><span class="excerpt">${esc(
    clean(
      visibleText(p)
        .split(/\r?\n/)
        .find((l) => !reportHeader(l) && l.trim()) ||
        attachmentText(p.attachments) ||
        "No details entered.",
    ),
  )}</span></summary>
 ${postContents(p)}</details>`;
}
function card(x) {
  const id = esc(x.id);
  return `<article draggable="true" class="issue-card" data-id="${id}">
 <div class="inline"><b>${esc(x.site)}</b>${tags(x)}<small data-review="${id}"></small></div>
 <button class="issue-text" data-detail="${id}">${esc(x.summary || x.title)}</button>${x.logs || x.next || x.action ? `<p>${esc([x.logs, x.next || x.action].filter(Boolean).join(" · "))}</p>` : ""}
 <div class="issue-actions"><button data-detail="${id}">Update</button><button data-confirm="${id}">Still active</button>${btn("Remind", "new-task", x.id)}<button data-resolve="${id}">Resolve</button>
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
    posts
      .slice()
      .sort(
        (a, b) =>
          String(b.date).localeCompare(a.date) || String(b.shift).localeCompare(a.shift) || newest(a, b),
      )
      .find(
        (p) =>
          p.date <= ctx.date &&
          !(p.date === ctx.date && ctx.shift === "Day Shift" && p.shift === "Night Shift"),
      );
  if (briefing !== post && briefing) stopSpeech();
  const audio = document.querySelector(".briefing-actions");
  $("briefTools").append(audio);
  briefing = post;
  document.querySelector(".shift-briefing-hero").dataset.sky = ctx.shift === "Day Shift" ? "day" : "night";
  $("currentShiftTitle").textContent = ctx.shift;
  $("page-overview").dataset.sky = ctx.shift === "Day Shift" ? "day" : "night";
  $("shiftDate").innerHTML =
    symbols[ctx.shift === "Day Shift" ? "sun" : "moon-star"] +
    esc(
      new Date(ctx.date + "T12:00:00").toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
    );

  $("currentShiftStatus").textContent = current
    ? "Current passdown"
    : post
      ? "Previous handover"
      : "Shift passdown";
  $("currentShiftWindow").textContent = ctx.label + " · Arizona";
  $("currentPassdownContent").innerHTML = post
    ? `<header class="brief-title"><h3>${esc(clean(post.title))}</h3><small>${esc(post.shift)} · ${formatDate(post.date)}</small></header>${reportBody(post)}<small>Submitted ${stamp(post.createdAt)}${post.submittedBy ? " · " + esc(post.submittedBy) : ""}</small>`
    : `<h3>No passdown yet</h3><p>Paste the full report or start with a few notes for the next shift.</p>`;
  if (!briefingText(post) && voiceAvailable)
    $("briefingVoiceStatus").textContent = "No briefing text to read.";
  else if (!utterance && voiceAvailable) $("briefingVoiceStatus").textContent = "";
  if (!current)
    $("currentPassdownContent").innerHTML +=
      `<button class="primary-btn" data-action="paste">＋ Start ${ctx.shift.toLowerCase()} passdown</button>`;
  renderBrief();
  document.querySelector(".briefing-actions").hidden = !post;
  $("readBriefingBtn").disabled = !briefingText(post) || !voiceAvailable;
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
  $("navActiveCount").hidden = !active.length;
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
  if (k === "hot") return critical(x);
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
  all(".passdown-metric[data-metric]").forEach((b) => {
    const k = b.dataset.metric;
    b.querySelector("strong").textContent = active.filter((x) => matchesMetric(x, k)).length;
    b.classList.toggle("active", k === metric || (k === "due" && view === "due"));
  });
  all("[data-pass-view]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.passView === view));
  $("issueBoard").hidden = view !== "board";
  document.querySelector("#page-communications .toolbar").hidden = view === "board";
  document.querySelector("#page-communications .results-meta").hidden = view === "board";
  document.querySelector("#page-communications .passdown-summary").hidden =
    view === "posts" || view === "board";
  const full = view === "posts";
  $("allList").classList.toggle("hidden", !full);
  $("issueList").classList.toggle("hidden", full || view === "board");
  $("passdownViewDescription").textContent = full
    ? "Newest submissions first"
    : view === "due"
      ? "Overdue items stay open"
      : metric
        ? (metric === "hot" ? "Critical & urgent" : metric) + " · Reset to see all"
        : "Confirm, update or resolve each item";
  $("resultCount").textContent = full
    ? reports.length + (reports.length === 1 ? " shift post" : " shift posts")
    : rows.length + (rows.length === 1 ? " open issue" : " open issues");
  if (full)
    $("allList").innerHTML =
      reports
        .map((p, i) =>
          postCard(
            p,
            lookup("communications").expand === "all" ||
              (lookup("communications").expand !== "none" && i === 0),
          ),
        )
        .join("") || empty("No matching shift posts.");
  else $("issueList").innerHTML = rows.map(card).join("") || empty("No issues match this view.");
  if (onPage("tasks")) renderTasks();
  if (onPage("library")) renderLibrary();
  if (onPage("live")) startPad();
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
  const lines = visibleText(p)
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
  const excerpt =
    lines.slice(start, start + 2).join(" · ") || attachmentText(p.attachments) || "No details entered.";
  const title = clean(p.title);
  const meta = [p.submittedBy, stamp(p.createdAt), attachmentLabel(p.attachments)].filter(Boolean);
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
            clean(
              visibleText(p)
                .split(/\r?\n/)
                .find((s) => s.trim() && !reportHeader(s)),
            ) ||
            attachmentText(p.attachments) ||
            "No details entered."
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
 ${detailed ? `<small>${esc(x.shift || x.submittedBy || "")} ${x.action ? " · " + esc(x.action) : ""} · View details →</small>` : `<span class="tip">${esc(x.site)} · ${esc(x.status || x.priority)} · ${esc(x.summary || x.title)} ${esc(x.action)}</span>`}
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
  const pins = readSetting("pins", []);
  const entries = matches
    .map((s) => {
      const issues = active.filter((x) => x.site === s);
      return { s, issues, rank: pins.includes(s) ? -1 : issues.length ? (critical(issues[0]) ? 0 : 1) : 2 };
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
          `<button class="site-card" data-site="${esc(s)}" aria-pressed="${selectedSite === s}"><span>${pins.includes(s) ? "★ " : ""}${esc(s)}</span>${issues.length ? `<small class="tag ${issues[0].priority === "Critical" ? "Critical" : "Medium"}">${issues.length}</small>` : "<small>—</small>"}</button>`,
      )
      .join("") || empty("No matching sites.");
  $("moreSites").hidden = entries.length <= 8;
  $("moreSites").textContent = sitesLimit === 8 ? `Show all ${entries.length} sites ↓` : "Show fewer ↑";
  $("siteDetailTitle").textContent = selectedSite || "Site updates";
  siteLinks();
  const rows = data
    .filter(
      (x) =>
        x.site === selectedSite ||
        x.audience?.includes(selectedSite) ||
        (isManagement(x) && x.site === "All sites"),
    )
    .filter(inSiteView)
    .sort(newest);
  const onDate = (x) => !date || String(x.updated || x.date || "").slice(0, 10) === date;
  const open = active.filter((x) => x.site === selectedSite);
  const prior = open.filter((x) => !onDate(x) && inSiteView(x));
  const events = [
    ...rows.filter(onDate),
    ...posts.filter((p) => inSiteView(p) && onDate(p) && matchesPost(p, "", selectedSite)),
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
          (approvedRows(x).length ? approvedRows(x) : parseReport(visibleText(x))).find(
            (y) => y.site === selectedSite,
          )?.summary ||
          clean(
            visibleText(x)
              .split(/\r?\n/)
              .find((s) => contains(selectedSite, s)) || visibleText(x),
          ) ||
          attachmentText(x.attachments);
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
    updateLook({ mode: siteMode });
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
 ${detailExtras(x)}<label>Update or resolution note<textarea id="detailUpdate" placeholder="Add the latest information…"></textarea></label>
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
  if (!x) {
    closeModal();
    return;
  }
  if (teamMode && $("detailModal").dataset.version !== String(x._rev)) {
    toast("Another operator updated this issue. Copy your note and reopen it.");
    return;
  }
  const fields = {
    logs: $("editLogs").value.trim(),
    next: $("editNext").value.trim(),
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
  $("inlineManager").hidden = !multi() || !canManage();
  const q = $("rocSearch").value,
    site = $("rocSite").value;
  const list = data.filter(isManagement).sort(newest),
    count = list.filter(pending).length;
  drawAlerts();
  $("pendingOnly").textContent = pendingOnly ? "Show all updates" : "Needs acknowledgement (" + count + ")";
  const rows = list.filter(
    (x) =>
      (!pendingOnly || pending(x)) &&
      (!site || x.site === site || x.site === "All sites" || x.audience?.includes(site)) &&
      contains(
        q,
        x.site,
        x.title,
        x.summary,
        x.action,
        x.type,
        x.submittedBy,
        x.withdrawalReason,
        attachmentText(x.attachments),
        ...(x.thread || []).map((t) => t.author + " " + t.message),
      ),
  );
  if (lookup("roc").order === "pending") rows.sort((a, b) => Number(pending(b)) - Number(pending(a)));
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
 <div class="inline"><b>${esc(unique([x.site, ...(x.audience || [])]).join(", "))} · ${esc(x.type)}</b><span class="tag ${x.withdrawnAt ? "Critical" : "done"}">${x.withdrawnAt ? "No longer valid" : "Standing · No expiry"}</span></div>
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
             `<div class="history-line"><small>Replaced ${esc(v.at)} · ${esc(v.by)}</small><h3>${esc(v.title)}</h3><p class="multiline">${esc(v.summary)}</p><p>${esc(v.action)}</p>${fileLinks(v.attachments)}<small>${esc((Array.isArray(v.acknowledgements) ? v.acknowledgements : []).map((a) => a?.operator).join(", "))}</small></div>`,
         )
         .join("")}</details>`
     : ""
 }
 <details class="conversation" ${lookup("roc").discussion === "fold" ? "" : "open"}><summary>Comments & replies · ${thread.length}</summary>
 ${thread.map((t) => `<div class="reply"><b>${esc(t.author)}</b> <small>${esc(t.at)}</small><p class="multiline">${esc(t.message)}</p></div>`).join("")}
 <form class="reply-form"><input ${teamMode ? "readonly" : ""} name="author" aria-label="Your name" placeholder="Your name" value="${esc(draft?.author ?? $("operatorName").value)}"><input name="message" aria-label="Reply" placeholder="Reply or ask a question…" value="${esc(draft?.message)}" required><button class="secondary-btn">Post reply</button></form></details></article>`;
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
    $("amendSlot").hidden = teamMode && !account?.attachmentEdits;
    $("amendHint").hidden = !$("amendSlot").hidden;
    if (!$("amendSlot").hidden) editAttachments(x);

    openModal("amendManagementModal");
    return;
  }
  if (action === "ack" && pending(x)) {
    const operator =
      $("operatorName").value.trim() || prompt("Enter your display name to acknowledge this update.")?.trim();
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
  const enabled = !$("amendSlot").hidden;
  if (enabled && proposedGuide) {
    toast("Use or discard the proposed steps first.");
    return;
  }
  const { files, metadata } = enabled ? packGuide() : { files: [], metadata: x.attachments };
  const signature = (rows) => JSON.stringify((rows || []).map((f) => [f.key, f.caption || "", f.step || 0]));
  const changedFiles = enabled && signature(metadata) !== signature(x.attachments);
  if (!changedFiles && x.title === title && x.summary === summary && (x.action || "") === action) {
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
    attachments: x.attachments,
  };
  busy = true;
  try {
    await storeFiles(files);
  } catch {
    toast("File save failed. Check your connection and try again.");
    return;
  } finally {
    busy = false;
  }
  if (
    await edit(
      x,
      {
        title,
        summary,
        action,
        amendedBy: by,
        attachments: changedFiles ? metadata : x.attachments,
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
  } else if (files.length && !teamMode) await storeFiles(files, true);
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
  if (!voiceAvailable || !briefingText(briefing)) return;
  stopSpeech();
  const token = voiceRun;
  const text =
    briefing.shift +
    " " +
    formatDate(briefing.date) +
    ". " +
    briefingText(briefing).split(/\r?\n/).map(clean).join(" ");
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
    const mins = Math.ceil((dueTime(x) - clock()) / 60000);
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
  $("navActiveCount").textContent = activeItems().length;
  $("navActiveCount").hidden = !activeItems().length;
  renderFilters();
  renderROC();
  if (onPage("overview") || page === "communications") renderOverview();
  if (onPage("communications")) renderAll();
  if (onPage("sites")) renderSites();
  if (onPage("history")) renderHistory();
  if (onPage("tasks")) renderTasks();
  if (onPage("library")) renderLibrary();
  if (onPage("live")) startPad();
  updateTimers();
}
function updateTopButton() {
  $("toTop").hidden = inDrawer() || window.scrollY < 460;
}
window.addEventListener("scroll", updateTopButton, { passive: true });
$("toTop").onclick = () => {
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  });
  $("page-" + page)
    .querySelector("h1")
    ?.focus({ preventScroll: true });
};
function showPage(name, entering = true) {
  const back = document.body.classList.contains("in-pane");
  if (multi() && !back && name !== "overview") priorTile = document.activeElement;
  if (name !== "overview" && utterance) stopSpeech();
  page = name;
  restoreLook(entering);
  all(".page").forEach((p) => p.classList.toggle("active", p.id === "page-" + name));
  all(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.page === name));
  closeNavigation();
  $("notificationPanel").classList.add("hidden");
  $("crumbCurrent").textContent =
    {
      overview: "Overview",
      communications: "Passdowns",
      sites: "Sites",
      roc: "Management updates",
      history: "History",
    }[name] || names[name];
  $("newPost").dataset.action = name === "roc" ? "roc" : "paste";
  $("newPost").textContent = name === "roc" ? "＋ Management update" : "＋ New passdown";
  if (teamMode) showRole();
  arrange();
  render();
  if (inDrawer()) {
    $("pageStage").scrollTop = 0;
    $("backToTiles").focus({ preventScroll: true });
  } else if (!back || !multi()) window.scrollTo(0, 0);
  updateTopButton();
  const title = $("page-" + name).querySelector("h1");
  title.tabIndex = -1;
  document.title = names[name] + " · Shift Turnover";
  if (!inDrawer() && !back && entering && document.activeElement?.closest(".nav,#altNav"))
    title.focus({ preventScroll: true });
}
function selectSite(s) {
  selectedSite = s;
  siteFilter = "All";
  siteListLimit = 6;
  if (!contains($("findSite").value, s)) $("findSite").value = "";
  if (siteOnlyActive && !activeItems().some((x) => x.site === s)) siteOnlyActive = false;
  if (page !== "sites") {
    sitePeriod = "today";
    $("findSite").value = "";
    siteOnlyActive = false;
    showPage("sites", false);
  } else {
    renderSites();
    if (window.innerWidth <= 770) document.querySelector(".site-feed").scrollIntoView({ block: "start" });
  }
}
function showIssues(k = "") {
  resetFilters();
  view = k === "due" ? "due" : "issues";
  metric = k;
  showPage("communications", false);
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
  if (!e.target.closest("#sidebar,#mobileMenu")) closeNavigation();
  if (!b || busy) return;
  const d = b.dataset;
  if (sheet.open && (d.site || d.detail)) sheet.close?.();
  if (d.alert) {
    openAlert(d.alert);
    return;
  }
  if (d.page && Object.hasOwn(names, d.page)) {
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
    showPage("history", false);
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
        if ($("sidebar").classList.contains("open")) closeNavigation();
        else {
          $("sidebar").classList.add("open");
          $("mobileMenu").setAttribute("aria-expanded", "true");
          $("sidebar").querySelector(".nav-item.active")?.focus({ preventScroll: true });
        }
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
    replies.set(form.closest("[data-management]").dataset.management, Object.fromEntries(new FormData(form)));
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
  if (el.dataset.resolveUpon !== undefined) {
    proposed[+el.closest("[data-index]").dataset.index].resolve = el.checked;
    return;
  }
  if (el.dataset.field) {
    const p = proposed[el.closest("[data-index]").dataset.index];
    p[el.dataset.field] = el.value;
    if (["action", "site"].includes(el.dataset.field)) p.resolve = false;
    priorityBanner();
    if (["summary", "logs", "next"].includes(el.dataset.field)) return;
    if (el.dataset.field === "site") {
      p.suggested = false;
      p.action = matchIssue(p) || "new";
      const hint = detect(p.summary, p.site);
      p.hint = hint.hint;
      p.rule = hint.rule;
      p.priority = higher(hint.priority, $("reportPriority").value);
    }
    if (el.dataset.field === "priority")
      el.closest("[data-index]").querySelector(".report").innerHTML = publishedLine(p);
    if (el.dataset.field !== "priority") {
      if (item(p.action)) {
        p.priority = higher(detect(p.summary, p.site).priority, item(p.action).priority);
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
  if (editingKey !== "shared") saveIndividualDraft(editingKey, e.target.value);
  if (!manager) $("liveChecks").innerHTML = checkHints(e.target.value);
  if (!$("reviewArea").classList.contains("hidden")) {
    resetReview();
    $("submissionHelper").textContent = "Text changed. Organize again to track issues, or submit as written.";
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
  ownPrefs = {};
  startUI();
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
  updateLook({ density: e.target.value });
};
document.addEventListener("keydown", (e) => {
  if (viewer.open || sheet.open || studio.open || modalKeys(e)) return;
  const m = modalOpen();
  if (e.key === "Escape") {
    if (m) closeModal();
    else {
      $("notificationPanel").classList.add("hidden");
      closeNavigation();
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
    new Date(clock()).toLocaleTimeString("en-US", {
      timeZone: "America/Phoenix",
      hour: "numeric",
      minute: "2-digit",
    }) + " MST";
  drawAlerts();
  renderTaskTime();
  if (onPage("sites") && sitePeriod !== "custom" && siteDate() !== $("siteDateSelect").value) renderSites();

  const ctx = shiftContext();
  $("todayLabel").textContent = arizona().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  if (onPage("overview") && shiftKey !== ctx.shift + ctx.date) render();
  else if (onPage("communications") && view === "due") renderAll();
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
const canManage = () => !teamMode || ["manager", "supervisor", "admin"].includes(account?.role);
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
function arizona(d = new Date(clock())) {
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
  extraAlerts();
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
  const reminder = isOperator() ? reminderAt(new Date(clock()), posts) : null;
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
    : targets.length + " unread management " + (targets.length === 1 ? "update" : "updates") + " · Review →";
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
  extraAlerts();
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
  if (account)
    for (const key of ["operator", "management"])
      sessionStorage.removeItem("roc-unposted:" + account.id + key);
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
  if (result.version !== 3) throw Error("NEEDS_UPGRADE");
  if (result.serverTime) serverOffset = Date.parse(result.serverTime) - Date.now();
  account = result.me;
  staff = result.members || [];
  roster = result.operators;
  $("operatorName").value = account.name;
  $("operatorName").readOnly = $("amendBy").readOnly = true;
  $("accountRole").textContent = account.role + " · Team workspace";
  $("logout").hidden = false;
  const next = new Map(data.map((x) => [x.id, x])),
    reports = new Map(posts.map((p) => [p.id, p]));
  for (const row of result.rows) {
    const x = { ...row.body, _rev: row.rev };
    if (["task", "personal", "rules", "receipt"].includes(row.kind)) {
      extras.set(x.id, { ...x, kind: row.kind });
      if (row.kind === "personal" && !settingsDirty) ownPrefs = x.prefs || {};
      continue;
    }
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
    added.forEach(shiftPostAlert);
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
    attachments: updated.attachments,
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
    startUI();
  } catch (e) {
    if (e?.message?.includes("NO_MEMBERSHIP")) handleRemoteError(e);
    else if (e.message === "NEEDS_UPGRADE")
      accessScreen("Team setup requires the included v3 database upgrade.");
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
    startUI();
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
  setInterval(syncTeam, 5000);
  window.addEventListener("focus", syncTeam);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) syncTeam();
  });
}

// Page layouts are private browser preferences. Team mode uses the signed-in member ID.
const viewFields = {
  density: ["Spacing", { balanced: "Balanced", compact: "Compact", detailed: "Spacious" }],
  size: ["Reading text", { standard: "Standard", large: "Large", extra: "Extra large" }],
  width: ["Page width", { normal: "Standard", narrow: "Focused", wide: "Wide" }],
  tone: ["Accent", { lagoon: "Lagoon", ocean: "Ocean", iris: "Iris", grove: "Grove" }],
  media: ["Attachments", { auto: "Inline", gallery: "Gallery", small: "Small previews" }],
};
const pageFields = {
  overview: {
    rail: ["Classic shortcuts", { right: "After briefing", left: "Before briefing", none: "Hidden" }],
    stats: ["Summary counts", { show: "Show", hide: "Hide" }],
  },
  communications: {
    start: [
      "Start on",
      { posts: "Shift posts", issues: "Open issues", due: "Review due", board: "By section" },
    ],
    expand: ["Shift posts", { first: "Open newest", all: "Open all", none: "Collapsed" }],
  },
  history: {
    start: ["Start on", { calendar: "Calendar", posts: "Shift posts", closed: "Resolved & closed" }],
    side: ["Calendar position", { left: "Left", right: "Right", top: "Above posts" }],
    daily: ["Daily posts", { quick: "Quick glance", full: "Full view" }],
  },
  sites: {
    side: ["Directory", { left: "Left", right: "Right", none: "Selector only" }],
    start: ["Start on", { today: "Today", yesterday: "Yesterday", all: "All dates" }],
    mode: ["Site updates", { quick: "Quick", extended: "Extended" }],
  },
  roc: {
    discussion: ["Comments", { open: "Expanded", fold: "Collapsed" }],
    order: ["Display order", { recent: "Newest first", pending: "Awaiting review first" }],
  },
};
let look = {};
const lookKey = () => sessionKey() + "-layouts-" + page;
function savedLooks() {
  try {
    const state = readSetting("page-" + page, parseJSON(pref(lookKey()), {}));
    return { current: state.current || {}, saved: Array.isArray(state.saved) ? state.saved : [] };
  } catch {
    return { current: {}, saved: [] };
  }
}
function setLook(settings, restore = false) {
  const el = $("page-" + page);
  const fields = { ...viewFields, ...pageFields[page] };
  look = {};
  for (const [k, [label, values]] of Object.entries(fields)) {
    const fallback = Object.keys(values)[0];
    const selected = Object.hasOwn(values, settings[k]) ? settings[k] : fallback;
    el.dataset[k] = look[k] = selected;
  }
  document.body.dataset.theme = look.tone;
  if (page === "overview") {
    layout(look.density);
    if (wasReady && $("tile-issues")) renderTiles();
  }
  if (restore) {
    if (page === "history") {
      historyMode = look.start;
      readingMode = look.daily;
    }
    if (page === "communications") view = look.start;
    if (page === "sites") {
      siteMode = look.mode;
      sitePeriod = look.start;
      siteListLimit = 6;
    }
  }
}
function restoreLook(entering = true) {
  const state = savedLooks();
  if (!teamMode && !Object.keys(state.current).length) {
    if (page === "overview") state.current.density = pref(LAYOUT);
    if (page === "sites") state.current.mode = pref("roc-site-mode");
  }
  setLook(state.current, entering);
  closeSettings();
  $("customize").setAttribute("aria-expanded", "false");
}
function updateLook(part) {
  const state = savedLooks();
  const settings = { ...look, ...part };
  state.current = settings;
  setting("page-" + page, state);
  setLook(settings);
  if (page === "communications" && part.start) {
    view = part.start;
    resetFilters();
  }
  if (page === "history") {
    if (part.start) historyMode = part.start;
    if (part.daily) readingMode = part.daily;
  }
  if (page === "sites") {
    if (part.mode) siteMode = part.mode;
    if (part.start) sitePeriod = part.start;
  }
  if (page === "sites" && (part.mode || part.start)) renderSites();
  if (page === "history" && (part.start || part.daily)) renderHistory();
  if (page === "communications" && (part.start || part.expand)) renderAll();
  if (page === "roc" && (part.order || part.discussion)) renderROC();
  if ($("layoutPanel").hidden === false)
    for (const el of all("[data-setting]")) el.value = look[el.dataset.setting];
}
function showSettings() {
  globalLooks();
  $("lookShade").hidden = false;
  const state = savedLooks();
  $("customize").setAttribute("aria-expanded", "true");
  $("layoutPanel").hidden = false;
  $("settingsTitle").textContent = $("crumbCurrent").textContent + " layout";
  $("lookFields").innerHTML = Object.entries({ ...viewFields, ...pageFields[page] })
    .map(
      ([key, [label, values]]) =>
        `<label>${esc(label)}<select data-setting="${key}">${Object.entries(values)
          .map(([k, l]) => `<option value="${k}" ${look[key] === k ? "selected" : ""}>${esc(l)}</option>`)
          .join("")}</select></label>`,
    )
    .join("");
  $("lookList").innerHTML = state.saved
    .map(
      (s, i) =>
        `<span><button class="mini-action" data-load-look="${i}">${esc(s.name)}</button><button aria-label="Remove ${esc(s.name)}" data-del-look="${i}">×</button></span>`,
    )
    .join("");
  $("lookName").value = "";
  if (!$("layoutPanel").contains(document.activeElement)) $("closeLook").focus({ preventScroll: true });
}
$("customize").onclick = () => {
  if ($("layoutPanel").hidden) showSettings();
  else {
    closeSettings();
    $("customize").setAttribute("aria-expanded", "false");
  }
};
$("lookFields").onchange = (e) => {
  if (e.target.dataset.setting) updateLook({ [e.target.dataset.setting]: e.target.value });
};
$("closeLook").onclick = () => $("customize").click();
$("saveLook").onclick = () => {
  const state = savedLooks(),
    name = $("lookName").value.trim();
  if (!name) {
    $("lookName").focus();
    toast("Enter a name for your saved layout.");
    return;
  }
  const same = state.saved.find((s) => s.name === name);
  const bundle = { name, settings: look, workspace: JSON.parse(JSON.stringify(workspace)) };
  if (same) Object.assign(same, bundle);
  else state.saved.push(bundle);
  state.current = look;
  setting("page-" + page, state);
  showSettings();
  toast("Layout saved on this browser.");
};
function switchLook(settings) {
  const state = savedLooks();
  setLook(settings, true);
  state.current = look;
  setting("page-" + page, state);
  if (page === "communications") resetFilters();
  render();
  showSettings();
}
$("resetLook").onclick = () => switchLook({});
$("lookList").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const state = savedLooks();
  if (b.dataset.loadLook !== undefined) {
    const preset = state.saved[Number(b.dataset.loadLook)];
    if (preset.workspace) {
      workspace = restoreWorkspace(JSON.parse(JSON.stringify(preset.workspace)));
      cleanStaleLayouts();
      saveWorkspace();
    }
    switchLook(preset.settings);
  }
  if (b.dataset.delLook !== undefined) {
    state.saved.splice(Number(b.dataset.delLook), 1);
    setting("page-" + page, state);
    showSettings();
  }
};

// Shared records and personal layouts
const extras = new Map(),
  LOCAL3 = "roc-data-v3",
  names = {
    overview: "Overview",
    live: "Live draft",
    tasks: "Follow-ups",
    communications: "Passdowns",
    sites: "Sites",
    roc: "Management",
    history: "History",
    library: "Reference",
  };
let staff = [],
  ownPrefs = {},
  prefTimer,
  settingsDirty = false;
const parseJSON = (str, def) => {
  try {
    return JSON.parse(str) ?? def;
  } catch {
    return def;
  }
};
const extraList = (kind) => [...extras.values()].filter((x) => x.kind === kind);
function localExtras() {
  if (teamMode) return;
  extras.clear();
  for (const x of parseJSON(pref(LOCAL3), [])) extras.set(x.id, x);
}
async function persist(kind, obj, action = "", note = "") {
  const val = { ...obj, kind, event: action, note };
  if (teamMode) {
    if (!(await teamWrite(kind, val))) return false;
  } else {
    localExtras();
    const prior = extras.get(obj.id);
    if (prior?._rev !== obj._rev && kind !== "receipt") {
      toast("Changed in another tab. Reopen this record.");
      return false;
    }
    const { history, ...previous } = prior || {};
    const historyRow = { event: action, note, at: now(), by: person(), due: prior?.due || obj.due, previous };
    const updated = {
      ...val,
      modifiedAt: now(),
      modifiedBy: person(),
      history: [...(history || []), historyRow],
      _rev: uid(),
    };
    extras.set(obj.id, updated);
    try {
      localStorage.setItem(LOCAL3, JSON.stringify([...extras.values()]));
    } catch {
      localExtras();
      toast("Storage full. No change saved.");
      return false;
    }
  }
  render();
  return true;
}
const readSetting = (k, fallback) => ownPrefs[k] ?? parseJSON(pref(sessionKey() + "-v3-" + k), fallback);
function setting(k, v) {
  ownPrefs[k] = v;
  setPref(sessionKey() + "-v3-" + k, JSON.stringify(v));
  if (teamMode && account) {
    settingsDirty = true;
    clearTimeout(prefTimer);
    prefTimer = setTimeout(pushSettings, 700);
  }
}
async function pushSettings() {
  if (!account || !settingsDirty) return;
  if (busy || saving) {
    prefTimer = setTimeout(pushSettings, 800);
    return;
  }
  const prev = extras.get("person:" + account.id);
  const prefs = JSON.stringify(ownPrefs);
  if (
    (await teamWrite("personal", { _rev: prev?._rev, prefs: JSON.parse(prefs) })) &&
    prefs === JSON.stringify(ownPrefs)
  )
    settingsDirty = false;
  else if (settingsDirty) toast("Preferences saved on this browser. Check team sync.");
}
window.addEventListener("storage", (e) => {
  if (e.key === LOCAL3 && !teamMode) {
    localExtras();
    render();
  }
});
const sheet = $("sheet"),
  inside = $("sheetBody");
function displaySheet(title, html) {
  $("sheetHeading").textContent = title;
  inside.innerHTML = html;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
  inside.querySelector("input:not([type=hidden]),textarea")?.focus();
}
$("hideSheet").onclick = () => sheet.close();
const field = (id, label, value = "", type = "text", props = "") =>
  `<label>${esc(label)}<input id="${id}" type="${type}" value="${esc(value)}" ${props}></label>`;
const chooser = (id, label, items, selected = "") =>
  `<label>${esc(label)}<select id="${id}">${options(items, selected)}</select></label>`;
const btn = (label, key, val = "", primary = false) =>
  `<button type="button" class="${primary ? "primary-btn" : "mini-action"}" data-${key}="${esc(val)}">${esc(label)}</button>`;
const defaults = () => ({
  mode: "Workspace",
  layoutVersion: 32,
  theme: "Light",
  nav: "Sidebar",
  home: "overview",
  order: Object.keys(names),
  visible: ["overview", "live", "tasks", "sites", "roc", "history"],
  collapsed: [],
  wide: ["overview", "communications", "sites", "history"],
  heights: {},
  tiles: makeBoard("Turnover"),
});
let workspace,
  wasReady = false;
const multi = () => workspace.mode === "Workspace";
const onPage = (n) => page === n || (multi() && n === "overview");
const lookup = (n) => readSetting("page-" + n, {}).current || {};
function startUI() {
  localExtras();
  workspace = restoreWorkspace(readSetting("interface", {}));
  cleanStaleLayouts();
  for (const k of ["operator", "management"]) drafts[k] = loadIndividualDraft(k);
  wasReady = true;
  for (const n of Object.keys(names)) {
    page = n;
    restoreLook();
  }
  showPage(Object.hasOwn(names, workspace.home) ? workspace.home : "overview");
}
const alt = document.createElement("div");
alt.id = "altNav";
document.querySelector(".topbar").after(alt);
const symbols = {
  "triangle-alert":
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /> <path d="M12 9v4" /> <path d="M12 17h.01" /></svg>',
  "clipboard-list":
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="8" height="4" x="8" y="2" rx="1" ry="1" /> <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /> <path d="M12 11h4" /> <path d="M12 16h4" /> <path d="M8 11h.01" /> <path d="M8 16h.01" /></svg>',
  "moon-star":
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5h4" /> <path d="M20 3v4" /> <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" /></svg>',
  sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /> <path d="M12 2v2" /> <path d="M12 20v2" /> <path d="m4.93 4.93 1.41 1.41" /> <path d="m17.66 17.66 1.41 1.41" /> <path d="M2 12h2" /> <path d="M20 12h2" /> <path d="m6.34 17.66-1.41 1.41" /> <path d="m19.07 4.93-1.41 1.41" /></svg>',
  "message-circle":
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" /></svg>',
  paperclip:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551" /></svg>',
  dot: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="1" /></svg>',
  "circle-check-big":
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.801 10A10 10 0 1 1 17 3.335" /> <path d="m9 11 3 3L22 4" /></svg>',
  "grip-vertical":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="9" cy="12" r="1" /> <circle cx="9" cy="5" r="1" /> <circle cx="9" cy="19" r="1" /> <circle cx="15" cy="12" r="1" /> <circle cx="15" cy="5" r="1" /> <circle cx="15" cy="19" r="1" /></svg>',
  "arrow-up-right":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 7h10v10" /> <path d="M7 17 17 7" /></svg>',
  "list-checks":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M13 5h8" /> <path d="M13 12h8" /> <path d="M13 19h8" /> <path d="m3 17 2 2 4-4" /> <path d="m3 7 2 2 4-4" /></svg>',
  "notebook-pen":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4" /> <path d="M2 6h4" /> <path d="M2 10h4" /> <path d="M2 14h4" /> <path d="M2 18h4" /> <path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" /></svg>',
  "circle-check":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /> <path d="m16 9-5.5 5.5L8 12" /></svg>',
  "chevron-down": '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></svg>',
  "chevron-right": '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg>',
  "chevron-up": '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m18 15-6-6-6 6" /></svg>',
  "circle-alert":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /> <line x1="12" x2="12" y1="8" y2="12" /> <line x1="12" x2="12.01" y1="16" y2="16" /></svg>',
  "book-open":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 5v16" /> <path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z" /></svg>',
  megaphone:
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" /> <path d="M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14" /> <path d="M8 6v8" /></svg>',
  "map-pin":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /> <circle cx="12" cy="10" r="3" /></svg>',
  "calendar-days":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 2v3" /> <path d="M16 2v3" /> <rect x="3" y="3" width="18" height="18" rx="2" /> <path d="M3 9h18" /> <path d="M8 13h.01" /> <path d="M12 13h.01" /> <path d="M16 13h.01" /> <path d="M8 17h.01" /> <path d="M12 17h.01" /> <path d="M16 17h.01" /></svg>',
  files:
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M15 2h-4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8" /> <path d="M16.706 2.706A2.4 2.4 0 0 0 15 2v5a1 1 0 0 0 1 1h5a2.4 2.4 0 0 0-.706-1.706z" /> <path d="M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 1.732-1" /></svg>',
  "panels-top-left":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="3" rx="2" /> <path d="M3 9h18" /> <path d="M9 21V9" /></svg>',
  "arrow-left":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m12 19-7-7 7-7" /> <path d="M19 12H5" /></svg>',
  "arrow-right":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14" /> <path d="m12 5 7 7-7 7" /></svg>',
  "move-left":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 8-4 4 4 4" /> <path d="M2 12h20" /></svg>',
  "move-right":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m18 8 4 4-4 4" /> <path d="M2 12h20" /></svg>',
  "clock-3":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /> <path d="M12 6v6h4" /></svg>',
  "panel-top-open":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="3" rx="2" /> <path d="M3 9h18" /> <path d="m15 14-3 3-3-3" /></svg>',
  plus: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14" /> <path d="M12 5v14" /></svg>',
  minus: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14" /></svg>',
  check: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5" /></svg>',
  x: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M18 6 6 18" /> <path d="m6 6 12 12" /></svg>',
  copy: '<svg aria-hidden="true" viewBox="0 0 24 24"><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /> <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></svg>',
  printer:
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /> <path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" /> <rect x="6" y="14" width="12" height="8" rx="1" /></svg>',
  history:
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /> <path d="M3 3v5h5" /> <path d="M12 7v5l4 2" /></svg>',
  "check-check":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M18 6 7 17l-5-5" /> <path d="m22 10-7.5 7.5L13 16" /></svg>',
  "file-text":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /> <path d="M14 2v5a1 1 0 0 0 1 1h5" /> <path d="M10 9H8" /> <path d="M16 13H8" /> <path d="M16 17H8" /></svg>',
  "external-link":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M15 3h6v6" /> <path d="M10 14 21 3" /> <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /></svg>',
  "layout-grid":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><rect width="7" height="7" x="3" y="3" rx="1" /> <rect width="7" height="7" x="14" y="3" rx="1" /> <rect width="7" height="7" x="14" y="14" rx="1" /> <rect width="7" height="7" x="3" y="14" rx="1" /></svg>',
  "circle-dashed":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M10.1 2.182a10 10 0 0 1 3.8 0" /> <path d="M13.9 21.818a10 10 0 0 1-3.8 0" /> <path d="M17.609 3.721a10 10 0 0 1 2.69 2.7" /> <path d="M2.182 13.9a10 10 0 0 1 0-3.8" /> <path d="M20.279 17.609a10 10 0 0 1-2.7 2.69" /> <path d="M21.818 10.1a10 10 0 0 1 0 3.8" /> <path d="M3.721 6.391a10 10 0 0 1 2.7-2.69" /> <path d="M6.391 20.279a10 10 0 0 1-2.69-2.7" /></svg>',
  "pen-line":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M13 21h8" /> <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /></svg>',
  sunrise:
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v6" /> <path d="M16 17a4 4 0 0 0-8 0" /> <path d="m19.07 9.93-1.41 1.41" /> <path d="M2 17h2" /> <path d="M20 17h2" /> <path d="M22 21H2" /> <path d="m4.93 9.93 1.41 1.41" /> <path d="m9 6 3-3 3 3" /></svg>',
  moon: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" /></svg>',
  "arrow-up":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 12 7-7 7 7" /> <path d="M12 19V5" /></svg>',
  "arrow-down":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 5v14" /> <path d="m19 12-7 7-7-7" /></svg>',
  "unfold-vertical":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M10 12H8" /> <path d="M12 16v6" /> <path d="M12 2v6" /> <path d="M16 12h-2" /> <path d="M22 12h-2" /> <path d="M4 12H2" /> <path d="m9 19 3 3 3-3" /> <path d="m9 5 3-3 3 3" /></svg>',
  "calendar-clock":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M16 2v3" /> <path d="M17 15.5v1.7l1 .625" /> <path d="M21 8.936V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.935" /> <path d="M3 9h9.873" /> <path d="M8 2v3" /> <circle cx="17" cy="17" r="5" /></svg>',
  "chart-no-axes-column":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 21v-6" /> <path d="M12 21V3" /> <path d="M19 21V9" /></svg>',
  "list-filter":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 5h20" /> <path d="M6 12h12" /> <path d="M9 19h6" /></svg>',
  "arrow-right-left":
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m16 3 4 4-4 4" /> <path d="M20 7H4" /> <path d="m8 21-4-4 4-4" /> <path d="M4 17h16" /></svg>',
};
// Tile order is a single list. Each tile has one copy of its content and a preferred width.
const tileInfo = {
  overview: ["Passdown", "clipboard-list", "Current passdown"],
  issues: ["Open issues", "circle-alert", "Active items by priority"],
  tasks: ["Follow-ups", "list-checks", "Upcoming reminders"],
  roc: ["Management updates", "megaphone", "Notices and procedures"],
  shortcuts: ["Quick access", "layout-grid", "Tools for the shift"],
  live: ["Live draft", "notebook-pen", "Prepare a shift report"],
  sites: ["Sites", "map-pin", "Pinned and active sites"],
  history: ["History", "calendar-days", "Recent shifts"],
  communications: ["Passdowns", "files", "Reports from the team"],
  library: ["Reference", "book-open", "Rules and team notes"],
};
const tileKeys = Object.keys(tileInfo);
const presets = {
  Turnover: ["overview", "roc", "shortcuts"],
  Dashboard: ["overview", "issues", "tasks", "roc", "live", "sites", "history"],
  Essentials: ["overview", "roc"],
  Everything: tileKeys.filter((k) => k !== "shortcuts"),
};
const makeBoard = (label) => ({ order: [...presets[label]], sizes: { overview: 2 }, folded: [] });
function loadBoard(o) {
  const good = (k) => tileKeys.includes(k);
  if (!o.tiles) {
    const old = o.order.filter((k) => o.visible.includes(k) && good(k));
    o.tiles = {
      order: unique(["overview", "issues", ...old]),
      sizes: { overview: 2 },
      folded: o.collapsed.filter(good),
    };
  }
  const b = o.tiles;
  b.order = unique((b.order || []).filter(good));
  if (!b.order.length) b.order = ["overview"];
  b.sizes = b.sizes || {};
  b.folded = (b.folded || []).filter(good);
}
const copyBoard = (b) => JSON.parse(JSON.stringify(b));
const tileSize = (b, k) => ([1, 2, 3].includes(b.sizes[k]) ? b.sizes[k] : 1);
const studio = $("tileStudio"),
  grid = $("tileGrid");
let studioBoard,
  selectedTile,
  tileDrag = null;
const titleFor = (k) => tileInfo[k][0];
const tileIcon = (k) => `<span class="tile-icon glyph-${k}">${symbols[tileInfo[k][1]]}</span>`;
const studioButtons = (a, disabled = false) =>
  disabled ? ' disabled aria-disabled="true"' : a ? ' aria-pressed="true"' : ' aria-pressed="false"';
function editTiles() {
  $("applyGrid").textContent = multi() ? "Save layout" : "Open All-in-One";
  studioBoard = copyBoard(workspace.tiles);
  selectedTile = studioBoard.order[0];

  studio.showModal();
  drawEditor();
  $("tileMap").querySelector("button")?.focus({ preventScroll: true });
  studio.querySelector(".studio-scroll").scrollTop = 0;
}
$("editTiles").onclick = editTiles;
$("discardGrid").onclick = $("cancelGrid").onclick = () => studio.close();
$("applyGrid").onclick = () => {
  workspace.tiles = copyBoard(studioBoard);
  workspace.mode = "Workspace";
  studio.close();
  setting("interface", workspace);
  showPage("overview", false);
  toast("Tile layout saved");
};
function drawEditor(msg = "") {
  const b = studioBoard,
    order = b.order,
    n = selectedTile,
    index = order.indexOf(n);
  $("presetStrip").innerHTML = `<span>Presets</span>${Object.keys(presets)
    .map(
      (k) =>
        `<button data-preset="${k}" ${studioButtons(JSON.stringify(makeBoard(k)) === JSON.stringify(b))}>${k}</button>`,
    )
    .join("")}`;
  $("tileMap").innerHTML = order
    .map(
      (k) =>
        `<button type="button" data-piece="${k}" style="--columns:${tileSize(b, k)}" aria-pressed="${n === k}" aria-label="${titleFor(k)}, position ${order.indexOf(k) + 1}"><span class="gripper">${symbols["grip-vertical"]}</span>${tileIcon(k)}<strong>${titleFor(k)}</strong><small>${["", "Small", "Wide", "Full"][tileSize(b, k)]}</small></button>`,
    )
    .join("");
  const available = tileKeys.filter((k) => !order.includes(k));
  $("offBoard").innerHTML = available.length
    ? `<span>Add tiles</span>${available.map((k) => `<button data-add-piece="${k}">${symbols.plus}${titleFor(k)}</button>`).join("")}`
    : "";
  $("tileTools").innerHTML =
    `<strong>${titleFor(n)}</strong><div class="seg" aria-label="Tile width" role="group">${["Small", "Wide", "Full"].map((s, i) => `<button data-tile-size="${i + 1}"${studioButtons(tileSize(b, n) === i + 1)}>${s}</button>`).join("")}</div>
 <div class="move-set"><button title="Move earlier" aria-label="Move earlier" data-step="-1" ${index === 0 ? "disabled" : ""}>${symbols["arrow-left"]}</button><button data-step="1" aria-label="Move later" title="Move later" ${index === order.length - 1 ? "disabled" : ""}>${symbols["arrow-right"]}</button></div><button id="removeTile" ${order.length === 1 ? "disabled" : ""}>${symbols.minus}Remove</button>`;
  $("mapStatus").textContent = msg || order.length + " tiles";
}
function reorderTile(n, i) {
  const a = studioBoard.order;
  a.splice(a.indexOf(n), 1);
  a.splice(Math.max(0, Math.min(a.length, i)), 0, n);
  selectedTile = n;
  dirtyLayout = true;
  drawEditor(titleFor(n) + " moved to position " + (a.indexOf(n) + 1));
  const el = studio.querySelector('[data-piece="' + n + '"]');
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: "nearest" });
}
studio.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || !studio.open) return;
  const d = b.dataset;
  if (d.piece) {
    selectedTile = d.piece;
    drawEditor();
    studio.querySelector(`[data-piece="${d.piece}"]`).focus({ preventScroll: true });
    return;
  }
  const box = studioBoard;
  let focus = "";
  if (d.preset) {
    studioBoard = makeBoard(d.preset);
    selectedTile = studioBoard.order[0];
    focus = '[data-preset="' + d.preset + '"]';
  } else if (d.addPiece) {
    box.order.push(d.addPiece);
    selectedTile = d.addPiece;
    box.folded = box.folded.filter((k) => k !== selectedTile);
  } else if (d.tileSize) {
    box.sizes[selectedTile] = +d.tileSize;
    focus = '[data-tile-size="' + d.tileSize + '"]';
  } else if (d.step) {
    reorderTile(selectedTile, box.order.indexOf(selectedTile) + Number(d.step));
    return;
  } else if (b.id === "removeTile" && box.order.length > 1) {
    const i = box.order.indexOf(selectedTile);
    box.order.splice(i, 1);
    selectedTile = box.order[Math.min(i, box.order.length - 1)];
  } else return;
  drawEditor();
  const target = studio.querySelector(focus || `[data-piece="${selectedTile}"]`);
  target?.focus({ preventScroll: true });
  if (d.addPiece || d.tileSize)
    studio.querySelector(`[data-piece="${selectedTile}"]`)?.scrollIntoView({ block: "nearest" });
});
$("tileMap").onkeydown = (e) => {
  const n = e.target.dataset.piece;
  if (!n || !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
  e.preventDefault();
  reorderTile(n, studioBoard.order.indexOf(n) + (["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 1));
};
// Use pointer capture for mouse, pen and touch. Dragging never writes preferences until Save.
const tileMap = $("tileMap");
tileMap.onpointerdown = (e) => {
  const target = e.target.closest("[data-piece]");
  if (!target || !e.isPrimary || e.button !== 0) return;
  tileDrag = { target, x: e.clientX, y: e.clientY, id: e.pointerId };
  target.setPointerCapture?.(e.pointerId);
};
tileMap.onpointermove = (e) => {
  const d = tileDrag;
  if (!d || d.id !== e.pointerId) return;
  if (!d.ghost) {
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 7) return;
    const r = d.target.getBoundingClientRect();
    d.ghost = d.target.cloneNode(true);
    d.ghost.removeAttribute("data-piece");
    d.ghost.classList.add("tile-shadow");
    d.ghost.style.width = r.width + "px";
    d.ghost.style.height = r.height + "px";
    d.dx = d.x - r.left;
    d.dy = d.y - r.top;
    studio.appendChild(d.ghost);
    d.target.classList.add("lifting");
  }
  const doc = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-piece]");
  d.over?.classList.remove("target-piece");
  d.over = doc;
  if (doc && doc !== d.target) doc.classList.add("target-piece");
  d.ghost.style.transform = `translate(${e.clientX - d.dx}px,${e.clientY - d.dy}px) rotate(-2deg)`;
  const scroll = studio.querySelector(".studio-scroll"),
    bounds = scroll.getBoundingClientRect();
  if (e.clientY < bounds.top + 25) scroll.scrollTop -= 15;
  if (e.clientY > bounds.bottom - 25) scroll.scrollTop += 15;
};
function endTileDrag(e) {
  const d = tileDrag;
  if (!d) return;
  tileDrag = null;
  if (!d.ghost) return;
  d.ghost.remove();
  d.over?.classList.remove("target-piece");
  d.target.classList.remove("lifting");
  if (e.type === "pointerup" && d.over && d.target !== d.over)
    reorderTile(d.target.dataset.piece, studioBoard.order.indexOf(d.over.dataset.piece));
}
tileMap.onpointerup = tileMap.onpointercancel = tileMap.onlostpointercapture = endTileDrag;
studio.onclose = () => endTileDrag({ type: "close" });
const classicBoard = { order: ["overview", "issues", "tasks", "roc"], sizes: { overview: 3 }, folded: [] };
const singleBoard = { order: ["overview"], sizes: { overview: 3 }, folded: [] };
function activeBoard() {
  if (multi()) return workspace.tiles;
  if (workspace.mode === "Focus") return singleBoard;
  const options = lookup("overview");
  return {
    ...classicBoard,
    order:
      options.rail === "none"
        ? ["overview"]
        : options.rail === "left"
          ? ["issues", "tasks", "roc", "overview"]
          : classicBoard.order,
    folded: workspace.classicFold || [],
  };
}
let tileSignature = "",
  layoutFrame = 0;
function sizeGrid() {
  if (!grid.clientWidth) return;
  const mainWidth = document.querySelector("main.main").clientWidth;
  if (mainWidth) $("page-overview").style.setProperty("--screen-span", mainWidth / 2 + "px");
  // Shortest free horizontal span, with the original order as the tie breaker.
  // Every tile grows with its contents, so no inner scrollbars are necessary.
  if (grid.classList.contains("turnover-grid")) return;
  const count = grid.clientWidth >= 951 ? 3 : grid.clientWidth >= 650 ? 2 : 1;
  const free = Array(count).fill(0),
    gap = grid.clientWidth >= 650 ? 18 : 12;
  grid.style.setProperty("--grid-count", count);
  const nodes = Array.from(grid.children).filter((x) => !x.hidden);
  for (const el of nodes) {
    const size = Math.min(+el.dataset.span || 1, count);
    el.style.gridColumn = "span " + size;
  }
  const heights = nodes.map((el) => Math.ceil(el.getBoundingClientRect().height));
  let minLine = 0;
  nodes.forEach((el, i) => {
    const width = Math.min(count, +el.dataset.span || 1);
    let start = 0,
      top = Infinity;
    for (let j = 0; j <= count - width; j++) {
      const y = Math.max(minLine, ...free.slice(j, j + width));
      if (y < top) {
        top = y;
        start = j;
      }
    }
    minLine = top;
    el.style.gridColumn = `${start + 1} / span ${width}`;
    el.style.gridRow = `${top + 1} / span ${Math.max(1, heights[i])}`;
    for (let j = start; j < start + width; j++) free[j] = top + heights[i] + gap;
  });
}
function scheduleGrid() {
  if (layoutFrame) return;
  layoutFrame = (window.requestAnimationFrame || window.setTimeout)(() => {
    layoutFrame = 0;
    sizeGrid();
  });
}
const tileWatch = window.ResizeObserver ? new ResizeObserver(scheduleGrid) : null;
window.addEventListener("resize", scheduleGrid);
function positionTiles() {
  const b = activeBoard(),
    sig = JSON.stringify([b, workspace.mode]);
  if (sig === tileSignature) {
    scheduleGrid();
    return;
  }
  tileSignature = sig;
  const standard =
    multi() &&
    ["Turnover", "Essentials"].some((key) => JSON.stringify(b.order) === JSON.stringify(presets[key])) &&
    b.order.every((k) => tileSize(b, k) === (k === "overview" ? 2 : 1));
  grid.classList.toggle("turnover-grid", standard);
  $("page-overview").classList.toggle(
    "lead-brief",
    b.order[0] === "overview" && !b.folded.includes("overview"),
  );
  $("page-overview").classList.toggle("lead-notices", standard && !b.folded.includes("roc"));
  for (const k of [...b.order, ...tileKeys.filter((k) => !b.order.includes(k))]) {
    let el = $("tile-" + k);
    if (!el) {
      el = document.createElement("article");
      el.className = "hub-tile";
      el.id = "tile-" + k;
      el.dataset.hubTile = k;
      el.innerHTML = `<header class="tile-top">${tileIcon(k)}<button class="tile-jump" data-jump="${k}" title="Open ${titleFor(k)}">${titleFor(k)}${symbols["arrow-up-right"]}</button><span class="tile-total"></span><button class="collapse-tile" data-collapse="${k}"></button></header><div class="tile-inside"></div>`;
    }
    if (k === "shortcuts") {
      const jump = el.querySelector(".tile-jump");
      if (jump?.tagName === "BUTTON") jump.outerHTML = '<h3 class="tile-jump">Quick access</h3>';
    }
    if (standard) {
      el.style.gridRow = "";
      el.style.gridColumn = "";
    }
    grid.appendChild(el);
    el.hidden = !b.order.includes(k);
    el.dataset.span = tileSize(b, k);
    el.classList.toggle("closed-tile", b.folded.includes(k));
    const handle = el.querySelector("[data-collapse]");
    const isFold = b.folded.includes(k);
    handle.hidden = workspace.mode === "Focus";
    handle.setAttribute("aria-label", (isFold ? "Expand " : "Collapse ") + titleFor(k));
    handle.setAttribute("aria-expanded", String(!isFold));
    handle.title = handle.getAttribute("aria-label");
    handle.innerHTML = symbols[isFold ? "chevron-down" : "chevron-up"];
    tileWatch?.observe(el);
  }
  scheduleGrid();
}
function foldTile(k) {
  const b = activeBoard();
  b.folded = b.folded.includes(k) ? b.folded.filter((x) => x !== k) : [...b.folded, k];
  if (!multi()) workspace.classicFold = b.folded;
  setting("interface", workspace);
  positionTiles();
  renderTiles();
}
function tileMarkup(k, count, html) {
  const tile = $("tile-" + k);
  if (!tile || tile.hidden) return;
  const el = tile.querySelector(".tile-inside"),
    total = tile.querySelector(".tile-total");
  total.textContent = count ?? "";
  total.hidden = count === undefined;
  if (el.lastHTML === html) return;
  el.lastHTML = html;
  el.innerHTML = html;
}
const tileFoot = (attr, label, icon = "arrow-right") =>
  `<button class="tile-link" ${attr}>${esc(label)}${symbols[icon]}</button>`;
const tileEmpty = (label) =>
  `<div class="tile-empty">${symbols["circle-check"]}<span>${esc(label)}</span></div>`;
const tileLine = (attr, head, note, aux = "", dot = "") =>
  `<button class="tile-row" ${attr}>${dot}<span><b>${esc(head)}</b>${note ? `<small>${esc(note)}</small>` : ""}</span>${aux || symbols["chevron-right"]}</button>`;
const tagFor = (p) => `<span class="tile-tag" data-level="${esc(p)}">${esc(p)}</span>`;
// Keep the signed-off report intact. Show live status separately so an older
// critical item stays visible until it is closed, even if omitted this shift.
let expandCritical = false,
  priorityReportId;
function paintPriority(live) {
  const box = $("briefPriorities"),
    p = briefing;
  if (priorityReportId !== p?.id) {
    priorityReportId = p?.id;
    expandCritical = false;
  }
  const entries = live
    .filter(critical)
    .map((x) => ({
      site: x.site,
      summary: x.summary || x.title,
      priority: x.priority,
      note: [
        reviewDue(x) ? "Review due" : p && x.date && x.date < p.date ? "Open · " + formatDate(x.date) : "",
        x.next || "",
      ]
        .filter(Boolean)
        .join(" · "),
      attr: `data-detail="${esc(x.id)}"`,
    }));
  if (p) {
    const saved = approvedRows(p),
      target = `data-post-id="${esc(p.id)}"`;
    if (saved.length) {
      for (const x of saved)
        if (!x.issue && critical(x)) entries.push({ ...x, attr: target, note: "Report only" });
    } else if (!p.issueIds?.length) {
      const hints = parseReport(p.text || "")
        .map((x) => ({ ...x, priority: detect(x.summary, x.site).priority }))
        .filter(critical);
      if (critical(p))
        entries.push({
          site: p.sites?.length === 1 ? p.sites[0] : "Shift report",
          summary: visibleText(p) || p.title,
          priority: p.priority,
          attr: target,
          note: "Report only",
        });
      else for (const x of hints) entries.push({ ...x, attr: target, note: "Flagged by keyword" });
    }
  }
  entries.sort((a, b) => rankOf(a.priority) - rankOf(b.priority));
  const N = entries.length,
    max = 2;
  box.hidden = false;
  box.classList.toggle("no-critical", !N);
  const html = N
    ? `<div class="alert-heading">${symbols["triangle-alert"]}<strong>Critical &amp; urgent</strong><span>${N}</span>
    ${N > max ? `<button data-priority-list aria-expanded="${expandCritical}">${expandCritical ? "Show fewer" : "Show all " + N} ${symbols[expandCritical ? "chevron-up" : "chevron-down"]}</button>` : ""}</div>
    ${entries
      .slice(0, expandCritical ? N : max)
      .map(
        (x) => `<button class="urgent-line" ${x.attr}>
    ${tagFor(x.priority)}<span class="urgent-text"><span><b>${esc(x.site === "Unassigned" ? "General" : x.site)}</b> ${esc(x.summary)}</span>${x.note ? `<small>${esc(x.note)}</small>` : ""}</span>${symbols["chevron-right"]}</button>`,
      )
      .join("")}`
    : `${symbols["circle-check"]}No open critical or urgent issues`;
  if (box.lastHTML !== html) {
    box.innerHTML = html;
    box.lastHTML = html;
  }
}
function paintNotices() {
  const needs = (x) => Boolean(pending(x) || unreadInfo(x));
  const notices = data
    .filter(isManagement)
    .filter((x) => !x.withdrawnAt || unreadInfo(x))
    .sort(
      (a, b) =>
        Number(needs(b)) - Number(needs(a)) ||
        Number(!!b.withdrawnAt) - Number(!!a.withdrawnAt) ||
        Number(!!pending(b)) - Number(!!pending(a)) ||
        newest(a, b),
    );
  const count = notices.filter(needs).length;
  const blurb = (x) => {
    const text = String(x.summary || "").split(/\r?\n/);
    if (clean(text[0]) === x.title) text.shift();
    return x.withdrawnAt ? x.withdrawalReason || "No longer valid" : text.join(" ").trim() || x.action || "";
  };
  const notice = (x) => {
    const lead = x.withdrawnAt
      ? "Withdrawn"
      : pending(x)
        ? "Needs acknowledgement"
        : unreadInfo(x)
          ? "Unread"
          : x.amendedAt
            ? "Amended"
            : x.ackRequired && isOperator()
              ? "Acknowledged"
              : "Standing";
    const modifiedAt = Date.parse(x.withdrawnAt || x.amendedAt || x.createdAt);
    const meta = [
      x.site,
      x.amendedBy || x.submittedBy || "Management",
      formatDate(Number.isFinite(modifiedAt) ? localDate(arizona(new Date(modifiedAt))) : x.date),
    ]
      .filter(Boolean)
      .join(" · ");
    const snippet = blurb(x);
    return `<button class="directive-preview" data-alert="${esc(x.id)}">
  <span class="notice-head"><span class="notice-status ${x.withdrawnAt ? "retired" : needs(x) ? "needs" : ""}">${lead}</span>
  ${x.attachments?.length ? `<span class="thread-count">${symbols.paperclip}${x.attachments.length}</span>` : ""}
  ${x.thread?.length ? `<span class="thread-count">${symbols["message-circle"]}${x.thread.length}</span>` : ""}
  ${symbols["chevron-right"]}</span>
  <strong>${esc(x.title)}</strong>
  ${snippet ? `<span class="directive-copy">${esc(snippet)}</span>` : ""}
  <span class="notice-meta">${esc(meta)}</span></button>`;
  };
  const body = notices.length
    ? notices.slice(0, 2).map(notice).join("")
    : `<div class="quiet-notices">${symbols["circle-check"]}<span>No current updates</span></div>`;
  const links = `<div class="notice-links">${tileFoot("data-jump=roc", "All updates" + (notices.length > 2 ? " (" + notices.length + ")" : ""))}${canManage() ? tileFoot('data-action="roc"', "Post update", "plus") : ""}</div>`;
  tileMarkup("roc", count || undefined, body + links);
  const mobile = $("compactNotices");
  mobile.hidden = !$("page-overview").classList.contains("lead-notices");
  if (!mobile.hidden) {
    const headline = notices[0];
    const label = count ? count + " to review" : "";
    const msg = headline
      ? (headline.withdrawnAt ? "Withdrawn · " : "") + headline.title
      : "No current updates";
    const html = `<button class="mobile-roc" ${headline && needs(headline) ? 'data-alert="' + esc(headline.id) + '"' : 'data-jump="roc"'}>${tileIcon("roc")}<span><strong>Management updates</strong><small>${esc(msg)}</small></span>${label ? `<b>${label}</b>` : ""}${symbols["chevron-right"]}</button>`;
    if (mobile.lastHTML !== html) {
      mobile.innerHTML = html;
      mobile.lastHTML = html;
    }
  }
}
function paintShortcuts(work) {
  const due = work.filter((t) => dueAt(t) <= clock() && mine(t)).length;
  const keys = ["live", "communications", "sites", "history", "tasks", "library"];
  const links = keys.map(
    (k) =>
      `<button data-jump="${k}">${symbols[tileInfo[k][1]]}<span>${esc(names[k])}</span>${k === "tasks" && due ? `<b>${due}</b>` : ""}</button>`,
  );
  tileMarkup("shortcuts", undefined, `<div class="short-grid">${links.join("")}</div>`);
}

function renderTiles() {
  if (!wasReady || !onPage("overview")) return;
  positionTiles();
  const actives = activeItems().sort((a, b) => rankOf(a.priority) - rankOf(b.priority) || newest(a, b));

  const prefs = lookup("overview");
  const count = prefs.stats === "hide" ? undefined : actives.length;
  tileMarkup(
    "issues",
    count,
    (actives
      .slice(0, 3)
      .map((x) =>
        tileLine(
          `data-detail="${esc(x.id)}"`,
          x.site,
          x.summary || x.title,
          tagFor(reviewDue(x) && !critical(x) ? "Review" : x.priority),
        ),
      )
      .join("") || tileEmpty("No open issues")) +
      tileFoot("data-open-issues", "View all issues") +
      tileFoot('data-board=""', "By section", "layout-grid"),
  );
  const work = taskRows()
    .filter(openTask)
    .sort((a, b) => dueAt(a) - dueAt(b));
  const soon = (t) => dueAt(t) <= clock();
  tileMarkup(
    "tasks",
    work.length || undefined,
    (work
      .slice(0, 3)
      .map((t) => {
        const time = stamp(dueAt(t)),
          can = canManage() || mine(t);
        return `<div class="tile-task">${can ? `<button data-complete="${esc(t.id)}" title="Complete reminder" aria-label="Complete ${esc(t.title)}">${symbols["circle-dashed"]}</button>` : ""}${tileLine(`data-locate="${esc(t.id)}"`, t.title, t.site + " · " + time, soon(t) ? tagFor("Due") : "")}</div>`;
      })
      .join("") || tileEmpty("No upcoming reminders")) + tileFoot("data-new-task", "Add reminder", "plus"),
  );
  paintNotices();
  paintPriority(actives);
  paintShortcuts(work);
  const list = unique([...readSetting("pins", []), ...actives.map((x) => x.site), ...directory]);
  tileMarkup(
    "sites",
    undefined,
    list
      .slice(0, 4)
      .map((s) => {
        const n = actives.filter((x) => x.site === s).length;
        return tileLine(`data-site="${esc(s)}"`, s, "", `<small>${n ? n + " open" : "Clear"}</small>`);
      })
      .join("") + tileFoot("data-jump=sites", "All sites"),
  );
  const recent = posts.slice().sort(newest);
  tileMarkup(
    "history",
    undefined,
    (recent
      .slice(0, 3)
      .map((x) =>
        tileLine(
          `data-post-id="${esc(x.id)}"`,
          x.shift + " · " + formatDate(x.date),
          x.submittedBy || x.title,
        ),
      )
      .join("") || tileEmpty("No past reports")) + tileFoot("data-calendar-home", "Open calendar"),
  );
  tileMarkup(
    "communications",
    undefined,
    (recent
      .slice(0, 2)
      .map((x) => tileLine(`data-post-id="${esc(x.id)}"`, x.title, visibleText(x).slice(0, 100)))
      .join("") || tileEmpty("No passdowns yet")) + tileFoot("data-jump=communications", "All passdowns"),
  );
  tileMarkup(
    "library",
    undefined,
    (rules()
      .slice(0, 3)
      .map((x) => tileLine("data-jump=library", x.phrase, x.site))
      .join("") || tileEmpty("No references added")) + tileFoot("data-jump=library", "Open reference"),
  );
  liveTile();
  scheduleGrid();
}
function liveTile() {
  if (!multi() || !workspace.tiles.order.includes("live") || !$("tile-live") || !onPage("overview")) return;
  const ctx = shiftContext();
  const room = roomOf(ctx);
  const published = posts.find((p) => p.room === room);
  const here = pad?.room === room && pad.loaded;
  const note = here ? pad.ui.text().trim() : "";
  tileMarkup(
    "live",
    undefined,
    tileLine(
      'data-jump="live"',
      ctx.shift + " · " + formatDate(ctx.date),
      published ? "Shared draft submitted" : note.slice(0, 135) || "Write together before turnover.",
    ) + tileFoot('data-jump="live"', published ? "View draft" : "Open live draft", "pen-line"),
  );
  scheduleGrid();
}

function globalLooks() {
  $("globalLooks").innerHTML =
    `<div class="form-grid">${chooser("themeMode", "Appearance", ["Light", "Dark", "System"], workspace.theme)}${chooser("navMode", "Navigation", ["Sidebar", "Top", "Dock"], workspace.nav)}${chooser("landing", "Open on", Object.values(names), names[workspace.home])}</div>`;
  $("navMode").onchange = (e) => {
    workspace.nav = e.target.value;
    saveWorkspace();
  };
  $("themeMode").onchange = (e) => {
    workspace.theme = e.target.value;
    saveWorkspace();
  };
  $("landing").onchange = (e) => {
    workspace.home = Object.keys(names).find((n) => names[n] === e.target.value);
    saveWorkspace();
  };
}
const inDrawer = () => multi() && page !== "overview";
let priorTile;
function arrange() {
  alt.innerHTML = Object.entries(names)
    .map(([n, label]) => `<button class="${page === n ? "active" : ""}" data-page="${n}">${label}</button>`)
    .join("");
  const active = alt.querySelector(".active");
  if (active)
    (window.requestAnimationFrame || window.setTimeout)(() => {
      if (active.isConnected && alt.clientWidth && alt.scrollWidth > alt.clientWidth)
        alt.scrollLeft +=
          active.getBoundingClientRect().left -
          alt.getBoundingClientRect().left +
          (active.offsetWidth - alt.clientWidth) / 2;
    });
  const root = document.body;
  root.dataset.nav = workspace.nav;
  root.dataset.appearance = workspace.theme;
  root.classList.toggle(
    "dark",
    workspace.theme === "Dark" ||
      (workspace.theme === "System" && window.matchMedia?.("(prefers-color-scheme:dark)").matches),
  );
  root.dataset.work = workspace.mode;
  const drawer = inDrawer();
  root.classList.toggle("in-pane", drawer);
  $("pageStage").hidden = page === "overview";
  $("stageShade").hidden = $("stageTools").hidden = !drawer;
  $("pageStage").classList.toggle("is-pane", drawer);
  for (const e of all("#sidebar,.topbar,#altNav,#page-overview,.signal-line")) e.inert = drawer;
  if (drawer) {
    $("pageStage").setAttribute("role", "dialog");
    $("pageStage").setAttribute("aria-label", names[page]);
  } else $("pageStage").removeAttribute("role");
  const dest = drawer ? "overview" : page;
  const heading = $("page-" + dest).querySelector(".page-heading");
  const alerts = document.querySelector(".signal-line");
  if (alerts.parentElement !== heading) heading.firstElementChild.after(alerts);
  for (const button of all(".nav [data-page],#altNav [data-page]")) {
    if (button.dataset.page === page) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  }
  const onHome = dest === "overview",
    top = document.querySelector(".topbar");
  root.classList.toggle("shift-home", onHome);
  if (onHome) {
    if ($("viewBar").parentElement !== top) top.insertBefore($("viewBar"), $("findAll"));
  } else if ($("viewBar").parentElement !== heading) heading.append($("viewBar"));
  $("editTiles").hidden = !onHome || workspace.mode === "Focus";
  for (const b of all("#modePicker button"))
    b.setAttribute("aria-pressed", String(b.dataset.work === workspace.mode));
  for (const k of Object.keys(names)) $("page-" + k).classList.toggle("active", onPage(k));
  $("inlineManager").hidden = !drawer || !canManage();
  positionTiles();
}
function saveWorkspace() {
  setting("interface", workspace);
  arrange();
}
function modeChange(mode) {
  if (!["Workspace", "Classic", "Focus"].includes(mode)) return;
  workspace.mode = mode;
  setting("interface", workspace);
  showPage(multi() ? "overview" : page, false);
}
function closeSettings() {
  $("layoutPanel").hidden = true;
  $("lookShade").hidden = true;
  $("customize").setAttribute("aria-expanded", "false");
}
function closeNavigation() {
  $("sidebar").classList.remove("open");
  $("mobileMenu").setAttribute("aria-expanded", "false");
}
function backToTiles() {
  showPage("overview", false);
  priorTile?.focus({ preventScroll: true });
  priorTile = null;
}
$("backToTiles").onclick = $("stageShade").onclick = backToTiles;
$("stageSettings").onclick = showSettings;
$("stageFocus").onclick = () => modeChange("Focus");
$("lookShade").onclick = closeSettings;
function briefMenu(open) {
  $("briefMenu").hidden = !open;
  $("briefMore").setAttribute("aria-expanded", String(open));
}
$("briefMore").onclick = () => briefMenu($("briefMenu").hidden);
document.addEventListener("click", (e) => {
  if (!e.target.closest("#briefMore")) briefMenu(false);
  const b = e.target.closest("button");
  if (!b || busy) return;
  const d = b.dataset;
  if (d.priorityList !== undefined) {
    expandCritical = !expandCritical;
    paintPriority(activeItems());
    $("briefPriorities").querySelector("[data-priority-list]")?.focus({ preventScroll: true });
    scheduleGrid();
  }
  if (d.collapse) foldTile(d.collapse);
  if (d.jump) {
    if (d.jump === "issues") showIssues();
    else {
      if (d.jump === "roc") {
        pendingOnly = false;
        $("rocSearch").value = $("rocSite").value = "";
      }
      if (d.jump === "communications") {
        view = "posts";
        resetFilters();
      }
      showPage(d.jump, d.jump !== "communications");
    }
  }
  if (d.calendarHome !== undefined) {
    historyMode = "calendar";
    $("historySite").value = $("historySearch").value = "";
    showPage("history", false);
  }
  if (d.board !== undefined) {
    resetFilters();
    view = "board";
    showPage("communications", false);
  }
});
function modalKeys(e) {
  if (studio.open || viewer.open || sheet.open || modalOpen()) return false;
  const layer = !$("layoutPanel").hidden
    ? $("layoutPanel")
    : $("sidebar").classList.contains("open")
      ? $("sidebar")
      : inDrawer()
        ? $("pageStage")
        : null;
  if (e.key === "Escape") {
    if ($("sidebar").classList.contains("open")) {
      closeNavigation();
      $("mobileMenu").focus();
      return true;
    }
    if (!$("briefMenu").hidden) {
      briefMenu(false);
      $("briefMore").focus();
      return true;
    }
    if (!$("layoutPanel").hidden) {
      closeSettings();
      (inDrawer() ? $("stageSettings") : $("customize")).focus();
      return true;
    }
    if (inDrawer()) {
      backToTiles();
      return true;
    }
  }
  if (layer && e.key === "Tab") {
    const els = [
      ...layer.querySelectorAll(
        "button,input,select,textarea,summary,[tabindex='0'],[contenteditable='true']",
      ),
    ].filter((el) => !el.disabled && el.getClientRects().length);
    const backwards = e.shiftKey;
    if (
      !layer.contains(document.activeElement) ||
      document.activeElement === els[backwards ? 0 : els.length - 1]
    ) {
      e.preventDefault();
      els[backwards ? els.length - 1 : 0]?.focus();
    }
    return true;
  }
  return false;
}
const appearanceListener = window.matchMedia?.("(prefers-color-scheme:dark)");
appearanceListener?.addEventListener?.("change", () => arrange());

workspace = defaults();
const taskRows = () => extraList("task").sort((a, b) => Date.parse(a.due) - Date.parse(b.due));
const openTask = (t) => t.state === "open" && !finished(item(t.issue) || {});
const dueAt = (t) => Date.parse(t.snoozed || t.due);
const dueTasks = () => taskRows().filter((t) => openTask(t) && dueAt(t) <= clock());
const ownerName = (owner) =>
  owner?.startsWith("id:") ? staff.find((x) => "id:" + x.id === owner)?.name || "Inactive member" : owner;
const mine = (t) =>
  t.owner === "Entire ROC" ||
  t.owner === shiftContext().shift ||
  t.owner === "id:" + account?.id ||
  (!teamMode && t.owner === person());
const azInput = (date) => {
  const d = arizona(date);
  return localDate(d) + "T" + [d.getHours(), d.getMinutes()].map((n) => String(n).padStart(2, "0")).join(":");
};
function nextDue(t) {
  const ms = Date.parse(t.due);
  let next;
  switch (t.frequency) {
    case "Once":
      return "";
    case "Every shift":
      next = ms + 43200000;
      break;
    case "Daily":
      next = ms + 86400000;
      break;
    case "Weekly":
      next = ms + 604800000;
      break;
    case "Selected days":
      next = ms + 86400000;
      for (let i = 0; i < 7 && !t.days.includes(arizona(new Date(next)).getDay()); i++) next += 86400000;
      break;
    default:
      next = ms + Number(t.interval) * 60000;
  }
  return t.endDate && azInput(new Date(next)).slice(0, 10) > t.endDate ? "" : new Date(next).toISOString();
}
function taskEditor(id = "", seed = {}) {
  const rec = extras.get(id),
    t = rec || {
      site: "ROC",
      priority: "Normal",
      owner: "Entire ROC",
      frequency: "Once",
      interval: 120,
      due: new Date(clock() + 3600000).toISOString(),
      ...seed,
    };
  const owners = [
    ["Entire ROC", "Entire ROC"],
    ["Day Shift", "Day Shift"],
    ["Night Shift", "Night Shift"],
    ...(teamMode ? staff.map((u) => ["id:" + u.id, u.name]) : [[person(), person()]]),
  ];
  const issueList = activeItems();
  displaySheet(
    rec ? "Edit reminder" : "New reminder",
    `<form id="taskForm">
 ${field("taskName", "What needs attention?", t.title, "text", 'required maxlength="200"')}
 <div class="form-grid">
 ${chooser("tSite", "Site", labels, t.site)}
 <label>Linked issue<select id="tIssue"><option value="">Independent responsibility</option>${issueList.map((x) => `<option value="${esc(x.id)}" ${x.id === t.issue ? "selected" : ""}>${esc(x.site + " · " + x.title)}</option>`).join("")}</select></label>
 ${field("tDue", "Next due · Arizona", azInput(new Date(t.due)), "datetime-local", "required")}
 ${chooser("tFreq", "Repeat", ["Once", "Interval", "Every shift", "Daily", "Weekly", "Selected days", "Until resolved"], t.frequency)}
 ${field("tInterval", "Interval in minutes", t.interval, "number", 'min="1" max="525600"')}
 ${field("tEnd", "End date, optional", t.endDate, "date")}
 ${chooser("tPriority", "Priority", priorities, t.priority)}
 <label>Assigned to<select id="tOwner">${owners.map(([v, name]) => `<option value="${esc(v)}" ${t.owner === v ? "selected" : ""}>${esc(name)}</option>`).join("")}</select></label>
 </div>
 <div class="inline checks" id="weekday">${"Sun Mon Tue Wed Thu Fri Sat"
   .split(" ")
   .map(
     (v, i) =>
       `<label><input type="checkbox" value="${i}" ${t.days?.includes(i) ? "checked" : ""}>${v}</label>`,
   )
   .join("")}</div>
 ${field("tLog", "Log IDs", t.logs)}
 <label>Reference procedure<select id="tProc"><option value="">None</option>${data
   .filter((x) => isManagement(x) && (!x.withdrawnAt || x.id === t.procedure))
   .map(
     (x) => `<option value="${esc(x.id)}" ${t.procedure === x.id ? "selected" : ""}>${esc(x.title)}</option>`,
   )
   .join("")}</select></label>
 <label>Instructions<textarea id="tInfo">${esc(t.info)}</textarea></label>
 ${canManage() ? `<label class="check-line"><input id="tStand" type="checkbox" ${t.standing ? "checked" : ""}>Management standing responsibility</label>` : ""}
 <p class="warning" id="taskError" hidden></p><button class="primary-btn">Save reminder</button></form>`,
  );
  const show = () => {
    $("tInterval").parentElement.hidden = !["Interval", "Until resolved"].includes($("tFreq").value);
    $("weekday").hidden = $("tFreq").value !== "Selected days";
  };
  $("tFreq").onchange = show;
  show();
  $("tIssue").onchange = (e) => {
    const x = item(e.target.value);
    if (x) {
      $("tSite").value = x.site;
      $("tLog").value = x.logs || "";
    }
  };
  $("taskForm").onsubmit = async (e) => {
    e.preventDefault();
    const val = (id) => $(id).value.trim(),
      bad = (msg) => {
        $("taskError").hidden = false;
        $("taskError").textContent = msg;
      };
    const task = {
      ...t,
      id: t.id || "task:" + uid(),
      title: val("taskName"),
      site: val("tSite"),
      issue: val("tIssue"),
      priority: val("tPriority"),
      logs: val("tLog"),
      state: "open",
      frequency: val("tFreq"),
      interval: Number(val("tInterval")),
      days: all("#weekday input:checked").map((c) => +c.value),
      owner: val("tOwner"),
      procedure: val("tProc"),
      info: val("tInfo"),
      standing: !!$("tStand")?.checked,
      due: new Date(val("tDue") + ":00-07:00").toISOString(),
      endDate: val("tEnd"),
      snoozed: "",
    };
    if (
      ["Interval", "Until resolved"].includes(task.frequency) &&
      (!Number.isInteger(task.interval) || task.interval < 1)
    )
      return bad("Enter a whole number of minutes.");
    if (!task.title) return bad("Enter the action.");
    if (task.frequency === "Until resolved" && !task.issue)
      return bad("Choose the linked issue or use Interval.");
    if (task.frequency === "Selected days" && !task.days.includes(arizona(new Date(task.due)).getDay()))
      return bad("Select the first due weekday too.");
    if (task.endDate && task.endDate < val("tDue").slice(0, 10))
      return bad("End date precedes the first due date.");
    if (await persist("task", task, rec ? "Rescheduled" : "Created")) {
      sheet.close();
      toast("Reminder saved");
    } else bad("Save failed. Check your connection and reopen the latest version.");
  };
}
function taskDisplay(t, full = false) {
  const due = dueAt(t),
    open = openTask(t),
    over = due <= clock();
  const status = !open
    ? t.state === "paused"
      ? "Paused"
      : t.state === "done"
        ? "Completed"
        : "Ended"
    : t.snoozed && !over
      ? "Snoozed"
      : over
        ? "Due now"
        : due - clock() <= 1800000
          ? "Due soon"
          : "Upcoming";
  const manage = canManage() || (!t.standing && (!t.owner.startsWith("id:") || mine(t)));
  const canDo = canManage() || mine(t);
  return `<article class="task-item" data-task-id="${esc(t.id)}"><div class="inline"><b>${esc(t.site)}</b><span class="tag ${open && over ? "Critical" : open ? "Medium" : "done"}">${status}</span>${t.standing ? "<small>Standing</small>" : ""}<small>${esc(t.priority)}</small></div>
 <h3>${esc(t.title)}</h3>
 <small>${stamp(due)} AZ · ${esc(t.frequency)}${["Interval", "Until resolved"].includes(t.frequency) ? " · " + t.interval + " min" : ""} · ${esc(ownerName(t.owner))} ${esc(t.logs)}</small>
 ${t.info ? `<p class="multiline">${esc(t.info)}</p>` : ""}
 <div class="inline">${t.issue ? btn("Issue", "detail", t.issue) : ""}${t.procedure ? btn(item(t.procedure)?.withdrawnAt ? "Withdrawn procedure" : "Procedure", "detail", t.procedure) : ""}
 ${full ? `${open && canDo ? btn("Complete", "complete", t.id, true) : ""}${manage && open ? btn("Snooze", "snooze", t.id) + btn("Edit", "change-task", t.id) + btn("Pause", "pause", t.id) : ""}${manage && t.state === "paused" ? btn("Resume", "resume", t.id) : ""}${manage && (open || t.state === "paused") ? btn("End", "end-task", t.id) : ""}${btn("Add to draft", "add-note", t.id)}` : btn("View", "locate", t.id)}</div></article>`;
}
function taskAction(id, op) {
  const t = extras.get(id);
  if (!t) return;
  const current = JSON.parse(JSON.stringify(t));
  displaySheet(
    { Completed: "Complete", Snoozed: "Snooze", Paused: "Pause", Resumed: "Resume", Ended: "End" }[op] +
      " reminder",
    `<div class="stacked"><h3>${esc(t.title)}</h3><small>Scheduled for ${stamp(t.due)} AZ</small>
 ${op === "Completed" && nextDue(t) ? `<p>Next occurrence · ${stamp(nextDue(t))} AZ. Previous missed dates remain due.</p>` : ""}
 ${op === "Snoozed" ? field("delay", "Snooze minutes", 15, "number", 'min="1" max="1440"') : ""}
 ${field("eventNote", "Notes or reason, optional")}
 <button id="taskConfirm" class="primary-btn">${op === "Completed" ? "Confirm completion" : "Confirm change"}</button></div>`,
  );
  $("taskConfirm").onclick = async () => {
    if (op === "Snoozed") {
      if (!$("delay").value || !$("delay").reportValidity()) return;
      current.snoozed = new Date(clock() + Number($("delay").value) * 60000).toISOString();
    } else if (op === "Completed") {
      const next = nextDue(t);
      current.snoozed = "";
      if (next) current.due = next;
      else current.state = "done";
    } else current.state = { Ended: "ended", Paused: "paused", Resumed: "open" }[op];
    if (await persist("task", current, op, $("eventNote").value)) {
      sheet.close();
      toast(op + " · " + t.title);
    } else {
      sheet.close();
      toast("Could not confirm. Check the latest schedule and assignment.");
    }
  };
}
function renderTasks() {
  const filter = $("taskPeriod").value,
    match = (t) =>
      contains($("taskQuery").value, t.site, t.title, t.logs, t.info, ownerName(t.owner)) &&
      ($("taskOwner").selectedIndex === 0 || mine(t));
  const tasks = taskRows().filter(match);
  const history = tasks
    .flatMap((t) => (t.history || []).map((h) => ({ ...h, title: h.previous?.title || t.title })))
    .sort((a, b) => b.at.localeCompare(a.at));
  const line = (h) =>
    `<div class="history-line"><b>${esc(h.title)} · ${esc(h.event)}</b><p>${esc(h.note)}</p><small>${esc(h.by)} · ${stamp(h.at)} AZ · Due ${stamp(h.due)}</small>${h.previous?.frequency ? `<small> · ${esc(h.previous.frequency)} · ${esc(ownerName(h.previous.owner || ""))}</small>` : ""}</div>`;
  $("taskList").innerHTML =
    (filter === "Completed"
      ? history.filter((h) => h.event === "Completed").map(line)
      : tasks
          .filter(
            (t) =>
              filter === "All schedules" || (openTask(t) && (filter !== "Due now" || dueAt(t) <= clock())),
          )
          .map((t) => taskDisplay(t, true))
    ).join("") || empty("No matching follow-ups.");
  $("taskHistory").innerHTML = history.map(line).join("") || empty("No changes yet.");
}
$("addTask").onclick = () => taskEditor();
for (const key of ["taskQuery", "taskOwner", "taskPeriod"]) $(key).oninput = renderTasks;
function locateTask(id) {
  $("taskQuery").value = "";
  $("taskOwner").selectedIndex = 0;
  $("taskPeriod").selectedIndex = 3;
  showPage("tasks");
  all("[data-task-id]")
    .find((e) => e.dataset.taskId === id)
    ?.scrollIntoView({ block: "center" });
}
function extraAlerts() {
  const due = dueTasks().filter(mine),
    reviews = activeItems().filter(reviewDue),
    hot = activeItems().filter((x) => ["Critical", "Urgent"].includes(x.priority));
  const actions = hot.length ? btn(hot.length + " critical / urgent", "hot") : "";
  const overdue = reviews.length
    ? btn(reviews.length + (reviews.length === 1 ? " review due" : " reviews due"), "metric", "due")
    : "";
  const follow = due.length
    ? btn(due.length + (due.length === 1 ? " follow-up due" : " follow-ups due"), "due-list")
    : "";
  const prev = previousShift();
  const missing =
    isOperator() &&
    !posts.some((p) => p.date === prev.date && p.shift === prev.shift) &&
    clock() >= trackingFrom;
  const banner =
    actions +
    overdue +
    follow +
    (missing ? btn("Missing " + prev.shift + " · " + formatDate(prev.date), "late") : "");
  $("urgentBar").hidden = !banner;
  $("urgentBar").innerHTML = banner;
  $("taskBadge").hidden = !due.length;
  $("taskBadge").textContent = due.length;
  $("moreAlerts").innerHTML =
    banner +
    due.map((t) => btn(t.title, "locate", t.id)).join("") +
    hot.map((x) => btn(x.site + " · " + x.priority, "detail", x.id)).join("");
  if (due.length + reviews.length + hot.length + Number(missing)) {
    $("notificationButton").classList.add("needs-action");
    const count =
      Number($("notificationCount").textContent) + due.length + reviews.length + hot.length + Number(missing);
    $("notificationCount").textContent = count;
    $("notificationCount").classList.remove("hidden");
    $("notificationButton").setAttribute("aria-label", "Alerts · " + count + " outstanding");
  }
  for (const t of due)
    desktop(t.id + dueAt(t), "ROC follow-up", "A scheduled action is due.", () => locateTask(t.id));
  for (const x of hot)
    desktop(
      x.id + x.priority + (x.modifiedAt || x.createdAt),
      "Priority communication",
      "Open the hub to review.",
      () => openDetail(x.id),
    );
  for (const x of reviews)
    desktop(x.id + dueTime(x), "12-hour review", "An open issue needs review.", () => openDetail(x.id));
  embedAlerts();
  if (missing)
    desktop("late" + prev.date + prev.shift, "Missing passdown", "Check the previous shift.", () =>
      lateForm(),
    );
}
function previousShift() {
  return shiftContext(arizona(new Date(clock() - 43200000)));
}
const startedKey = "roc-tracking-since",
  trackingFrom = Number(pref(startedKey)) || azEnd();
setPref(startedKey, String(trackingFrom));
function lateForm() {
  const prev = previousShift();
  openPaste(false);
  $("reportShift").value = prev.shift;
  $("reportDate").value = prev.date;
}
$("shiftReminder").onclick = () =>
  displaySheet(
    "Turnover due",
    `<div class="inline">${btn("Open shared draft", "goto", "live", true)}${btn("Write individually", "write")}</div>`,
  );

// One convergent document per Arizona shift. Never send a local preview to the server.
let pad,
  sharedPlan = null,
  roomList = [],
  rolling = "",
  padTimer;
const tab = uid(),
  roomOf = (c) => c.date + "-" + c.shift.split(" ")[0];
function chooseRoom() {
  const key = roomOf(shiftContext());
  if (rolling === key) return;
  rolling = key;
  roomList = [previousShift(), shiftContext(), shiftContext(arizona(new Date(clock() + 43200000)))];
  if (pad && !roomList.some((c) => roomOf(c) === pad.room)) roomList.unshift(pad.ctx);
  $("draftShift").innerHTML = roomList
    .map(
      (c) =>
        `<option value="${roomOf(c)}">${formatDate(c.date)} · ${c.shift}${roomOf(c) === key ? " · current" : ""}</option>`,
    )
    .join("");
  $("draftShift").value = pad?.room || key;
}
function startPad() {
  chooseRoom();
  if (!window.ROCeditor) {
    $("padStatus").textContent = "Check editor.js and reload.";
    return;
  }
  const room = $("draftShift").value;
  if (pad?.room === room) {
    if (pad.offline) syncPad();
    return;
  }
  if (
    pad?.published &&
    pad.queue.length &&
    !confirm("Published by a colleague. Copy any unsubmitted changes first. Leave this draft?")
  ) {
    $("draftShift").value = pad.room;
    return;
  }
  if (pad && ((pad.queue.length && !pad.published) || pad.uploading)) {
    $("draftShift").value = pad.room;
    toast("Wait for the draft to sync.");
    return;
  }
  pad?.ui.destroy();
  const ctx = roomList.find((c) => roomOf(c) === room);
  let key = "pending-draft-" + sessionKey() + room;
  const p = (pad = {
    key,
    room,
    ctx,
    seq: 0,
    loaded: false,
    edits: [],
    queue: parseJSON(sessionStorage.getItem(key), []),
    inflight: null,
    uploading: 0,
  });
  p.ui = window.ROCeditor(
    $("pad"),
    person(),
    (delta) => {
      if (p.published) return;
      p.queue.push({ token: uid(), delta });
      backup(p);
      clearTimeout(padTimer);
      padTimer = setTimeout(syncPad, 400);
      setTimeout(() => {
        if (p === pad) drawPad();
      }, 0);
    },
    addShared,
  );
  for (const e of p.queue) p.ui.apply(e.delta);
  $("editBar").innerHTML = p.ui.commands.map((c) => btn(c, "cmd", c)).join("");
  $("editBar").onmousedown = (e) => e.preventDefault();
  $("editBar").onclick = (e) => {
    if (e.target.dataset.cmd && p.ui.run(e.target.dataset.cmd) === false)
      toast("This action is unavailable at the cursor.");
  };
  syncPad();
}
function backup(p) {
  try {
    if (p.queue.length) sessionStorage.setItem(p.key, JSON.stringify(p.queue));
    else sessionStorage.removeItem(p.key);
    p.err = false;
  } catch {
    p.err = true;
  }
}
function drawPad() {
  const p = pad;
  if (!p) return;
  liveTile();
  const locked = !!p.published || !p.loaded;
  p.ui.lock(locked);
  $("retryPad").hidden = !!p.published;
  $("draftShift").title = "Previous, current or next shift";
  $("carryOver").hidden = !!p.published;
  $("draftFiles").parentElement.hidden = locked;
  $("draftPreview").hidden = !!p.published;
  $("openPublished").hidden = !p.published;
  $("openPublished").dataset.postId = p.published || "";
  for (const el of all("#editBar button,#draftFiles,#draftPreview,#carryOver,#sendChat,#say"))
    el.disabled = locked;
  $("draftPreview").disabled = locked || !!p.uploading;
  $("padStatus").textContent = p.published
    ? p.queue.length
      ? "Published elsewhere • copy any unsent changes before leaving."
      : "Published · read only"
    : p.err
      ? "Draft backup unavailable · keep open"
      : p.offline
        ? "Sync failed · retry before submitting"
        : !p.loaded
          ? "Connecting…"
          : p.queue.length || p.uploading
            ? "Saving…"
            : teamMode
              ? "Shared · saved"
              : "Saved on this device";
  $("presence").textContent = p.published
    ? "Shared draft archived"
    : p.online?.length
      ? "Also here · " + unique(p.online).join(", ")
      : "Editing as " + person();
  const files = p.ui.files.toArray(),
    comments = p.ui.chat.toArray();
  const html = JSON.stringify([files, locked]);
  if (p.fileVersion !== html) {
    $("padFiles").innerHTML =
      fileLinks(files) + (!locked ? files.map((f, i) => btn("Remove " + f.name, "unfile", i)).join("") : "");
    p.fileVersion = html;
  }
  const mentionsMe = comments.filter(
    (c) =>
      c.by !== person() &&
      String(c.text)
        .toLowerCase()
        .includes("@" + person().toLowerCase()),
  );
  if (mentionsMe.length && !p.published) {
    const last = mentionsMe.at(-1),
      key = "mention" + p.room + last.at;
    if (
      p.loaded &&
      p.commentCount !== undefined &&
      comments.length > p.commentCount &&
      !pref(sessionKey() + key)
    ) {
      setPref(sessionKey() + key, "1");
      toast("You were mentioned in draft comments");
      desktop(key, "Draft comment", "You were mentioned in a draft.", () => showPage("live"));
    }
  }
  p.commentCount = comments.length;
  $("chatCount").textContent =
    "Draft comments · " +
    comments.length +
    (mentionsMe.length ? " · " + mentionsMe.length + " mentions" : "");
  $("chat").innerHTML = comments
    .map(
      (c) =>
        `<p class="${String(c.text).includes("@" + person()) ? "mention" : ""}"><b>${esc(c.by)}</b> <small>${stamp(c.at)}</small><br>${esc(c.text)}</p>`,
    )
    .join("");
  $("draftHints").innerHTML = checkHints(p.ui.text());
}
async function syncPad() {
  const p = pad;
  if (!p || p.inflight || p.published) return;
  p.inflight = true;
  const num = p.queue.length;
  try {
    if (num > 1) {
      p.queue.splice(0, num, { token: uid(), delta: window.combineEdits(p.queue.map((e) => e.delta)) });
      backup(p);
    }
    const change = p.queue[0],
      prefix = "roc-pad3-" + p.room + ":";
    let result;
    if (teamMode) {
      const { data: res, error } = await client
        .rpc("roc_pad", {
          room: p.room,
          after_seq: p.seq,
          tabid: tab,
          cursor_value: p.ui.cursor(),
          change_id: change?.token || null,
          patch: change?.delta || "",
        })
        .abortSignal(AbortSignal.timeout(12000));
      if (error) throw error;
      result = res;
    } else {
      const pub = JSON.parse(localStorage.getItem(PASSDOWN_KEY) || "[]").find((r) => r.room === p.room);
      if (change && !pub)
        localStorage.setItem(prefix + change.token, JSON.stringify({ ...change, at: now(), by: person() }));
      const edits = Object.keys(localStorage)
        .filter((k) => k.startsWith(prefix))
        .map((k) => JSON.parse(localStorage.getItem(k)))
        .sort((a, b) => a.at.localeCompare(b.at) || a.token.localeCompare(b.token));
      result = {
        seq: edits.length,
        edits: edits.filter((e) => !p.edits.some((x) => x.token === e.token)),
        online: [],
        published: pub?.id,
      };
    }
    if (p !== pad) return;
    for (const e of result.edits) {
      p.ui.apply(e.delta);
      p.edits.push(e);
    }
    if (change && p.edits.some((e) => e.token === change.token)) {
      p.queue.shift();
      backup(p);
    }
    p.seq = result.seq;
    p.published = result.published;
    p.online = result.online.map((u) => u.name);
    for (const u of result.online) p.ui.see(u.cursor);
    p.loaded = true;
    p.offline = false;
  } catch (e) {
    p.offline = true;
    console.warn("Draft sync", e.message);
  } finally {
    p.inflight = false;
    if (p === pad) drawPad();
  }
}
setInterval(() => {
  if (wasReady && pad && (onPage("live") || pad.queue.length) && (!document.hidden || pad.queue.length))
    syncPad();
}, 1800);
window.addEventListener("beforeunload", (e) => {
  if (pad?.queue.length || pad?.uploading) {
    e.preventDefault();
    e.returnValue = true;
  }
});
$("retryPad").onclick = syncPad;
$("draftShift").onchange = startPad;
$("sendChat").onclick = () => {
  const text = $("say").value.trim();
  if (text && pad.loaded && !pad.published) {
    pad.ui.chat.push([{ by: person(), at: now(), text }]);
    $("say").value = "";
  }
};
async function addShared(files) {
  const p = pad;
  if (!p?.loaded || p.published) return;
  if (packSize(p.ui.files.toArray()) + files.reduce((s, f) => s + f.size, 0) > attachmentLimit)
    return toast("Select up to 10 MB per report.");
  p.uploading++;
  drawPad();
  try {
    const rows = files.map((file) => ({
      file,
      name: file.name,
      size: file.size,
      type: file.type,
      key: (teamMode ? account.id + "/" : "") + uid(),
    }));
    await storeFiles(rows);
    if (!p.published) p.ui.files.push(rows.map(({ file, ...f }) => f));
  } catch {
    toast("File not added. Check storage and try again.");
  } finally {
    p.uploading--;
    drawPad();
  }
}
$("draftFiles").onchange = (e) => {
  addShared([...e.target.files]);
  e.target.value = "";
};
$("draftHistory").onclick = () => {
  const p = pad;
  if (!p) return;
  displaySheet(
    "Draft versions",
    `<p>Restore text and attachments. Comments stay with the shift.</p><select id="vPick">${p.edits
      .map((e, i) => `<option value="${i}">${i + 1} · ${stamp(e.at)} · ${esc(e.by)}</option>`)
      .reverse()
      .join("")}</select><div id="vBody"></div>`,
  );
  const draw = () => {
    if (!p.edits.length) return ($("vBody").innerHTML = empty("No saved changes yet."));
    const old = window.readVersion(p.edits.slice(0, Number($("vPick").value) + 1));
    $("vBody").innerHTML =
      window.richText(old.json) +
      fileLinks(old.files) +
      (p.published ? "" : '<button id="bringBack" class="secondary-btn">Restore version</button>');
    if ($("bringBack"))
      $("bringBack").onclick = () => {
        if (p.published || p.seq !== seq || p.queue.length)
          return toast("Draft changed. Open Versions again.");
        if (confirm("Replace the current shared text and files with this version?")) {
          p.ui.restore(old);
          sheet.close();
        }
      };
  };
  const seq = p.seq;
  $("vPick").onchange = draw;
  draw();
};
function appendPad(text) {
  showPage("live", false);
  const p = pad;
  if (!p) return;
  let tries = 0;
  function add() {
    if (p !== pad || p.published || p.offline || tries++ > 100)
      return toast("Choose an unpublished, connected draft first.");
    if (!p.loaded) return setTimeout(add, 120);
    p.ui.add(text);
    toast("Added to " + p.ctx.shift + " · " + p.ctx.date);
  }
  add();
}
$("carryOver").onclick = () => {
  const lines = activeItems()
    .filter((x) => !pad.ui.text().includes(x.site + ": " + x.summary))
    .map(noteText);
  if (lines.length) appendPad(lines.join("\n"));
  else toast("No additional open items.");
};
const noteText = (x) =>
  x.site +
  ": " +
  (x.summary || x.title) +
  (x.logs ? " · Log " + x.logs : "") +
  (x.next ? " · " + x.next : "");
$("draftPreview").onclick = async () => {
  const p = pad;
  if (!p || p.uploading) return;
  for (let i = 0; i < 100 && p.inflight; i++) await new Promise((r) => setTimeout(r, 100));
  await syncPad();
  if (p !== pad || p.inflight || p.queue.length || p.published || p.offline || !p.loaded)
    return toast("Sync the latest editable draft first.");
  sharedPlan = {
    room: p.room,
    padSeq: p.seq,
    contributors: unique(p.edits.map((e) => e.by)),
    rich: p.ui.json(),
  };
  attachmentDrafts.shared = { ...freshDraft(), rows: p.ui.files.toArray().map((f) => ({ ...f })) };
  drafts.shared = p.ui.text();
  openPaste(false, true);
};

const rules = () => extras.get("rules")?.items || [];
const rankOf = (pr) => (priorities.includes(pr) ? priorities.indexOf(pr) : 99);
const higher = (a, b) => (rankOf(a) < rankOf(b) ? a : b);
const critical = (x) => ["Critical", "Urgent"].includes(x.priority);
const logCodes = (s) =>
  unique(s.match(/\b(?:log(?:\s*id)?|ticket|oms|case|ref)\s*[:#-]?\s*[\w-]*\d[\w-]*/gi) || []).join(", ");
function detect(s, site) {
  const words = (str) =>
    String(str)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const matches = (phrase) =>
    !!words(phrase || "") && (" " + words(s) + " ").includes(" " + words(phrase) + " ");
  const caution =
    /\b(no|without|not|test|testing|drill|false|resolved|restored|cancelled|canceled|cleared|returned to service)\b/i.test(
      s,
    );
  const enabled = rules().filter(
    (x) =>
      x.enabled &&
      (x.site === "All sites" || site === x.site) &&
      matches(x.phrase) &&
      (!x.equipment || matches(x.equipment)),
  );
  const literal = ["Critical", "Urgent"].find(matches);
  if (literal) enabled.push({ phrase: literal, priority: literal });
  const hit = enabled.sort((a, b) => rankOf(a.priority) - rankOf(b.priority))[0];
  if (!hit) return {};
  const check = caution || matches(hit.exception);
  return {
    hint: (check ? "Check context" : "Suggested " + hit.priority) + " · " + hit.phrase,
    priority: check ? "" : hit.priority,
    rule: hit.phrase,
  };
}
function checkHints(text) {
  const rows = parseReport(text);
  const hints = unique(
    rows.map((p) => {
      const h = detect(p.summary, p.site);
      return h.hint ? p.site + " · " + h.hint : "";
    }),
  );
  if (logCodes(text)) hints.push(logCodes(text));
  if (/\b(check|recheck|follow up|monitor|every|by \d|pending)\b/i.test(text))
    hints.push("Follow-up mentioned · set a reminder after posting");
  return hints.length
    ? `<div class="hints">${hints.map(esc).join(" &nbsp; • &nbsp; ")}<br><small>Check the match in Organize before posting.</small></div>`
    : "";
}
function renderLibrary() {
  $("addRule").hidden = !canManage();
  const doc = extras.get("rules");
  $("ruleList").innerHTML =
    "<h3>Team references & priority rules</h3>" +
    (rules()
      .map(
        (r, i) =>
          `<article class="task-item"><b>${esc(r.phrase)}</b> · ${esc(r.site)} · ${esc(r.equipment)} <span class="tag">${esc(r.enabled ? r.priority : "Reference only")}</span><p class="multiline">${esc(r.text)}</p>${r.exception ? "Except · " + esc(r.exception) : ""} ${canManage() ? btn("Edit", "rule", i) : ""}</article>`,
      )
      .join("") ||
      empty("No team rules yet. The organizer recognizes explicit “urgent” and “critical” labels.")) +
    `<details><summary>Change history</summary>${(doc?.history || [])
      .slice()
      .reverse()
      .map((h) => `<p>${esc(h.event)} · ${stamp(h.at)} · ${esc(h.by)}<br>${esc(h.note)}</p>`)
      .join("")}</details>`;
  $("accountTools").innerHTML = teamMode
    ? `<h3>Active team</h3>${staff.map((u) => `<p>${esc(u.name)} · ${esc(u.role)}</p>`).join("")}`
    : `<h3>Local preview</h3><p>Data stays in this browser. Connect a private team workspace for accounts, permissions and shared updates.</p>`;
  $("ruleTest").oninput();
}
$("ruleTest").oninput = (e) => {
  $("ruleOutput").innerHTML = checkHints($("ruleTest").value) || "No priority match.";
};
$("addRule").onclick = () => editRule();
function editRule(i = -1) {
  if (!canManage()) return;
  const doc = extras.get("rules") || { id: "rules", items: [] },
    rule = doc.items[i] || {};
  displaySheet(
    "Team reference",
    `<form id="refForm">${field("phrase", "Keyword, phrase or title", rule.phrase, "text", "required")}
 <div class="form-grid">${chooser("refSite", "Applies to", ["All sites", ...labels], rule.site)}${chooser("refPriority", "Suggest", priorities, rule.priority || "High")}${field("equipment", "Equipment keyword, optional", rule.equipment)}${field("exception", "Exception phrase, optional", rule.exception)}</div>
 <label>Team notes<textarea id="refNotes">${esc(rule.text)}</textarea></label><label class="check-line"><input type="checkbox" id="ruleEnabled" ${rule.enabled ? "checked" : ""}>Approve and enable priority matching</label>
 <button class="primary-btn">Save reference</button></form>`,
  );
  $("refForm").onsubmit = async (e) => {
    e.preventDefault();
    const row = {
      phrase: $("phrase").value.trim(),
      site: $("refSite").value,
      priority: $("refPriority").value,
      text: $("refNotes").value,
      equipment: $("equipment").value.trim(),
      exception: $("exception").value.trim(),
      enabled: $("ruleEnabled").checked,
    };
    if (!row.phrase) return;
    const items = doc.items.slice();
    if (i < 0) items.push(row);
    else items[i] = row;
    if (
      await persist(
        "rules",
        { ...doc, items },
        row.enabled ? "Rule enabled" : "Reference saved",
        row.phrase + " · " + row.site + " · " + row.priority,
      )
    ) {
      sheet.close();
      toast("Reference saved");
    } else $("sheetHeading").textContent = "Save failed · reopen the latest version";
  };
}
$("suggestAI").onclick = async () => {
  if (!teamMode || manager || !$("reportText").value.trim()) return toast("Enter text first.");
  if (
    !confirm("Send these notes and site names to OpenAI for suggested labels? Only send approved material.")
  )
    return;
  const text = $("reportText").value,
    rows = parseReport(text);
  const key = editingKey;
  if (!rows.length) return toast("Enter a site note first.");
  $("suggestAI").disabled = true;
  try {
    const { data: res, error } = await client.functions.invoke("organize-procedure", {
      signal: AbortSignal.timeout(65000),
      body: {
        classify: true,
        sites: labels,
        text: JSON.stringify(rows.map(({ site, summary }, index) => ({ site, summary, index }))),
        files: [],
      },
    });
    if (error || !Array.isArray(res?.labels)) throw Error();
    if (text !== $("reportText").value || key !== editingKey || !modalOpen()) return;
    review();
    for (const row of res.labels) {
      const p = proposed[row.index];
      if (!Number.isInteger(row.index) || !p || !priorities.includes(row.priority)) continue;
      p.ai = row;
      if (p.site === "Unassigned" && directory.includes(row.site)) {
        p.site = row.site;
        p.suggested = true;
      }
      if (!/\b(no|not|resolved|cleared|restored|test|false)\b/i.test(p.summary))
        p.priority = higher(row.priority, p.priority);
    }
    drawReview();
    $("submissionHelper").textContent = "Review suggestions before publishing. Original wording retained.";
  } catch {
    toast("AI unavailable. Use Organize for local matching.");
  } finally {
    $("suggestAI").disabled = false;
  }
};
function azEnd() {
  const d = arizona();
  return (
    clock() +
    (((5 - (d.getHours() % 12) + 12) % 12) * 60 + 60 - d.getMinutes()) * 60000 -
    d.getSeconds() * 1000
  );
}
function progress() {
  const mins = Math.ceil((azEnd() - clock()) / 60000);
  $("progressLine").style.width = (1 - mins / 720) * 100 + "%";
  $("timeLeft").textContent = Math.floor(mins / 60) + "h " + (mins % 60) + "m to turnover";
}
const postMeta = (p) =>
  `${p.contributors?.length ? '<p class="contrib">Contributors · ' + p.contributors.map(esc).join(", ") + "</p>" : ""}${p.logs || p.next ? `<p>${esc([p.logs, p.next].filter(Boolean).join(" · "))}</p>` : ""}`;
const receiptKey = (p) => "read:" + (account?.id || person()) + ":" + p.id;
const receipts = (p) => extraList("receipt").filter((r) => r.post === p.id);
const reviewedList = (p) =>
  receipts(p)
    .map((x) => x.modifiedBy + " · " + stamp(x.modifiedAt))
    .join(", ");
function renderBrief() {
  progress();
  const p = briefing,
    box = $("currentPassdownContent");
  $("briefTools").hidden = !p;
  if (p) {
    const style = $("briefStyle").selectedIndex,
      rows = approvedRows(p);
    if (style) {
      let html = reportBody(p);
      if (style === 1 || style === 2) {
        const parts = rows.length
          ? rows
          : parseReport(p.text).map((r) => ({
              ...r,
              priority: higher(p.priority || "Normal", detect(r.summary, r.site).priority),
            }));
        const sorted = parts.slice().sort((a, b) => rankOf(a.priority) - rankOf(b.priority));
        if (parts.length)
          html =
            `<div class="report organized">${(style === 2 ? sorted.slice(0, 4) : sorted).map(publishedLine).join("")}</div>` +
            (style === 2 ? btn("Full passdown · " + parts.length, "full-brief") : fileLinks(p.attachments));
      } else if (style === 3) html = postContents(p);
      else if (style === 4)
        html =
          ((p.rich && window.richText?.(p.rich)) || `<pre class="multiline">${esc(p.text)}</pre>`) +
          fileLinks(p.attachments);
      box.innerHTML = `<header class="brief-title"><h3>${esc(p.title)}</h3><small>${esc(p.shift)} · ${formatDate(p.date)}</small></header>${html}<small>Submitted ${stamp(p.createdAt)} · ${esc(p.submittedBy)}</small>`;
    }
    briefingLinks(p, box);
    if (style !== 3) box.insertAdjacentHTML("beforeend", postMeta(p));
    $("reviewBrief").disabled = !!extras.get(receiptKey(p));
    $("reviewBrief").textContent = $("reviewBrief").disabled ? "Reviewed ✓" : "Mark reviewed";
  }
  if (!p) box.insertAdjacentHTML("beforeend", btn("Open live draft", "goto", "live"));
  const title = box.querySelector(":scope > .brief-title");
  if (title && p) {
    const label = title.querySelector("h3");
    const generic = normalized(p.title) === normalized(p.shift + " passdown");
    if (label && generic) label.textContent = "Full passdown";
    const meta = title.querySelector("small");
    if (meta) meta.textContent = p.shift + " · " + formatDate(p.date);
    const modeIndex = $("briefStyle").selectedIndex;
    if (label && generic && modeIndex)
      label.textContent = [
        "Full passdown",
        "Priority first",
        "Quick glance",
        "Extended report",
        "Original report",
      ][modeIndex];
  }
  $("briefMore").hidden = !p;
  $("briefTools").hidden = !p;
  $("briefMenu").hidden = true;
  $("briefMore").setAttribute("aria-expanded", "false");
  $("briefTools").insertBefore(document.querySelector(".briefing-actions"), $("reviewBrief"));
  const prior = posts
    .filter(
      (x) => x.id !== p?.id && (!p || x.date < p.date || (x.date === p.date && x.createdAt <= p.createdAt)),
    )
    .sort((a, b) => String(b.date).localeCompare(a.date) || newest(a, b))[0];
  $("previousBrief").disabled = !prior;
  $("previousBrief").dataset.postId = prior?.id || "";
  renderTiles();
}
$("briefStyle").onchange = renderOverview;
$("reviewBrief").onclick = async () => {
  const p = briefing;
  if (p && (await persist("receipt", { id: receiptKey(p), post: p.id }, "Reviewed")))
    toast("Review recorded · " + person());
};
$("copyBrief").onclick = async () => {
  const text = [
    briefing.title,
    briefing.shift + " · " + briefing.date,
    approvedRows(briefing).length
      ? approvedRows(briefing)
          .map((r) => r.priority + " · " + noteText(r))
          .join("\n")
      : briefingText(briefing),
    approvedRows(briefing).length ? attachmentText(briefing.attachments) : "",
    briefing.logs,
    briefing.next,
    briefing.submittedBy,
  ]
    .filter(Boolean)
    .join("\n");
  try {
    await navigator.clipboard.writeText(text);
    toast("Passdown copied");
  } catch {
    displaySheet("Copy passdown", `<textarea id="copyText">${esc(text)}</textarea>`);
    $("copyText").select();
  }
};
$("printBrief").onclick = () => {
  const style = $("briefStyle").selectedIndex;
  $("briefStyle").selectedIndex = 0;
  renderOverview();
  window.print();
  $("briefStyle").selectedIndex = style;
  renderOverview();
};
function postView(id) {
  const p = posts.find((p) => p.id === id);
  if (!p) return toast("Post is syncing. Try again shortly.");
  if (p)
    displaySheet(
      p.shift + " · " + formatDate(p.date),
      `<h3>${esc(p.title)}</h3>${postContents(p)}<p>Submitted by ${esc(p.submittedBy)} · ${stamp(p.createdAt)}</p>`,
    );
}
function changes() {
  const since = azEnd() - 43200000;
  displaySheet(
    "Changes this shift",
    data
      .filter((x) => !isManagement(x) && Date.parse(x.modifiedAt || x.createdAt) >= since)
      .map(
        (x) =>
          `<article class="task-item">${tags(x)} ${btn(x.site, "detail", x.id)}<p>${esc(x.summary)}</p><small>${esc(x.history.at(-1))}</small></article>`,
      )
      .join("") || empty("No issue changes this shift."),
  );
}
function searchHub() {
  if (sheet.open || !$("layoutPanel").hidden || busy) return;
  closeNavigation();
  displaySheet(
    "Search the hub",
    `<input type="search" id="queryAll" aria-label="Search sections and records" placeholder="Section, site, log ID, contributor or keyword"><div id="results"></div>`,
  );
  const run = () => {
    const q = $("queryAll").value.trim();
    const jumps = Object.entries(names).filter(([, label]) => contains(q, label));
    const quick = jumps.length
      ? `<div class="quick-jump">${jumps.map(([k, label]) => `<button data-goto="${k}">${tileIcon(k)}${esc(label)}</button>`).join("")}</div>`
      : "";
    if (!q) {
      $("results").innerHTML = "<strong>Jump to a section</strong>" + quick;
      return;
    }
    const rows = [
      ...labels.filter((s) => contains(q, s)).map((s) => ["Site", s, "site", s]),
      ...data
        .filter(
          (x) =>
            matchesIssue(x, q, "") || contains(q, x.submittedBy, ...(x.thread || []).map((r) => r.message)),
        )
        .map((x) => [isManagement(x) ? "Management" : x.status, x.site + " · " + x.title, "detail", x.id]),
      ...posts
        .filter((p) => matchesPost(p, q, ""))
        .map((p) => [p.date, p.shift + " · " + p.title + " · " + p.submittedBy, "post-id", p.id]),
      ...taskRows()
        .filter((t) => contains(q, t.site, t.title, t.logs, t.info))
        .map((t) => ["Reminder", t.title, "locate", t.id]),
      ...rules()
        .filter((t) => contains(q, t.site, t.phrase, t.text))
        .map((t) => ["Reference", t.phrase, "goto", "library"]),
    ];
    $("results").innerHTML =
      quick +
        rows
          .map(
            ([k, n, a, id]) =>
              `<button class="choice" data-${a}="${esc(id)}"><small>${esc(k)}</small><b>${esc(n)}</b></button>`,
          )
          .join("") || empty("No matches.");
  };
  $("queryAll").oninput = run;
  $("queryAll").onkeydown = (e) => {
    if (e.key === "ArrowDown" || e.key === "Enter") {
      e.preventDefault();
      const first = $("results").querySelector("button");
      if (e.key === "Enter") first?.click();
      else first?.focus();
    }
  };
  $("results").onkeydown = (e) => {
    const order = [...$("results").querySelectorAll("button")];
    const i = order.indexOf(document.activeElement);
    if (i < 0 || !["ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    if (e.key === "ArrowUp" && !i) $("queryAll").focus();
    else order[i + (e.key === "ArrowUp" ? -1 : 1)]?.focus();
  };
  run();
}
$("findAll").onclick = searchHub;
document.addEventListener("keydown", (e) => {
  if (
    (e.ctrlKey || e.metaKey) &&
    e.key.toLowerCase() === "k" &&
    wasReady &&
    !studio.open &&
    !modalOpen() &&
    !viewer.open
  ) {
    e.preventDefault();
    searchHub();
  }
});

document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || busy) return;
  const d = b.dataset;
  if (d.work && d.work !== workspace.mode) modeChange(d.work);
  if (d.custom !== undefined) {
    sheet.close();
    showSettings();
  }
  if (d.defaults !== undefined) {
    workspace = defaults();
    saveWorkspace();
    showPage("overview");
    showSettings();
  }
  if (d.goto) {
    if (sheet.open) sheet.close();
    if (d.goto === "communications") resetFilters();
    if (d.goto === "roc") {
      pendingOnly = false;
      $("rocSearch").value = $("rocSite").value = "";
    }
    showPage(d.goto);
  }
  if (d.write !== undefined) {
    sheet.close();
    openPaste(false);
  }
  if (d.late !== undefined) {
    sheet.close();
    lateForm();
  }
  if (d.hot !== undefined) showIssues("hot");
  if (d.dueList !== undefined) {
    $("taskPeriod").selectedIndex = 1;
    $("taskOwner").selectedIndex = 1;
    $("taskQuery").value = "";
    showPage("tasks");
  }
  if (d.locate) {
    if (sheet.open) sheet.close();
    if (modalOpen()) closeModal();
    locateTask(d.locate);
  }
  if (d.changeTask) taskEditor(d.changeTask);
  if (d.newTask !== undefined) {
    const x = item(d.newTask);
    if (modalOpen()) closeModal();
    taskEditor(
      "",
      x
        ? { site: x.site, issue: x.id, title: x.next || x.title, priority: x.priority, logs: x.logs || "" }
        : d.newTask === "site"
          ? { site: selectedSite }
          : {},
    );
  }
  for (const [k, v] of Object.entries({
    complete: "Completed",
    pause: "Paused",
    resume: "Resumed",
    endTask: "Ended",
    snooze: "Snoozed",
  }))
    if (d[k]) taskAction(d[k], v);
  if (d.rule !== undefined) editRule(+d.rule);
  if (d.unfile !== undefined && !pad.published) pad.ui.files.delete(+d.unfile, 1);
  if (d.addNote) {
    const x = item(d.addNote) || extras.get(d.addNote);
    sheet.close();
    if (modalOpen()) closeModal();
    appendPad(x ? noteText(x) : selectedSite + ": ");
  }
  if (d.fullBrief !== undefined) {
    $("briefStyle").selectedIndex = 0;
    renderOverview();
  }
  if (d.compare !== undefined) changes();
  if (d.reviewLog !== undefined) receiptsSummary();
  if (d.postId) postView(d.postId);
  if (d.reorder !== undefined) {
    const from = +b.closest("[data-index]").dataset.index,
      to = from + Number(d.reorder);
    if (to >= 0 && to < proposed.length) {
      proposed.splice(to, 0, ...proposed.splice(from, 1));
      drawReview();
    }
  }
  if (d.pinSite !== undefined) pinSite();
});
let siteFilter = "All";
$("siteFilters").onchange = (e) => {
  siteFilter = e.target.value;
  siteListLimit = 6;
  renderSites();
};
function siteLinks() {
  $("siteFilters").value = siteFilter;
  const list = taskRows().filter((t) => t.site === selectedSite && openTask(t));
  $("siteExtra").innerHTML =
    btn(readSetting("pins", []).includes(selectedSite) ? "★ Unpin" : "☆ Pin site", "pin-site") +
    btn("Add to draft", "add-note", "site") +
    btn("＋ Reminder", "new-task", "site") +
    list.map((t) => btn(t.title, "locate", t.id)).join("");
}
function inSiteView(x) {
  return (
    siteFilter === "All" ||
    {
      Open: !posts.includes(x) && !isManagement(x) && !finished(x),
      Resolved: finished(x),
      Management: isManagement(x),
      Passdowns: posts.includes(x),
      Files: !!x.attachments?.length,
    }[siteFilter]
  );
}
function detailExtras(x) {
  return `<div class="form-grid">${field("editLogs", "Log IDs", x.logs)}${field("editNext", "Next action or deadline", x.next)}</div>
 <div class="inline">${!finished(x) ? btn("＋ Reminder", "new-task", x.id) : ""}${btn("Add to draft", "add-note", x.id)}${taskRows()
   .filter((t) => t.issue === x.id && openTask(t))
   .map((t) => btn(t.title, "locate", t.id))
   .join("")}</div>`;
}
function reviewExtras(p) {
  return `<div class="inline">${btn("Move up", "reorder", -1)}${btn("Move down", "reorder", 1)}<small>${esc(p.hint)} ${p.ai ? esc("AI · " + p.ai.priority + " · " + p.ai.reason) : ""}</small></div>
 <label>Approved wording<textarea data-field="summary">${esc(p.summary)}</textarea></label>
 <div class="form-grid"><label>Log IDs<input data-field="logs" value="${esc(p.logs)}"></label><label>Next action<input data-field="next" value="${esc(p.next)}"></label></div>`;
}
$("reviewArea").addEventListener("input", (e) => {
  const k = e.target.dataset.field;
  if (!["summary", "logs", "next"].includes(k)) return;
  const row = e.target.closest("[data-index]"),
    p = proposed[row.dataset.index];
  p[k] = e.target.value;
  if (k === "summary") p.title = titleOf(p.summary);
  row.querySelector(".report").innerHTML = publishedLine(p);
});
function renderTaskTime() {
  if (!wasReady) return;
  progress();
  chooseRoom();
  if (onPage("tasks")) renderTasks();
  renderTiles();
}
function endLocalTasks() {
  if (teamMode) return;
  for (const t of taskRows())
    if (["open", "paused"].includes(t.state) && finished(item(t.issue) || {}))
      persist("task", { ...t, state: "ended" }, "Linked issue closed");
}

// Make workspace settings apply to the panel the operator is using.
function pinSite() {
  const pins = readSetting("pins", []);
  setting(
    "pins",
    pins.includes(selectedSite) ? pins.filter((s) => s !== selectedSite) : [selectedSite, ...pins],
  );
  renderSites();
}
function briefingLinks(post, box) {
  if (!post) return;
  const rows = approvedRows(post);
  const style = $("briefStyle").selectedIndex;
  const sorted = [1, 2].includes(style)
    ? rows.slice().sort((a, b) => rankOf(a.priority) - rankOf(b.priority))
    : rows;
  box.querySelectorAll(".brief-line").forEach((el, i) => {
    const id = sorted[i]?.issue,
      issue = item(id);
    if (!issue) return;
    const wrap = document.createElement("div");
    wrap.tabIndex = 0;
    wrap.className = "entry-wrap";
    el.before(wrap);
    wrap.appendChild(el);
    // Never change the submitted text or the priority saved with the report.
    // When priority has changed, show its live state separately in the overview.
    if (finished(issue) || issue.priority !== sorted[i].priority) {
      wrap.classList.add("updated-state");
      const current = document.createElement("span");
      current.className = "live-priority " + (finished(issue) ? "inactive" : critical(issue) ? "hot" : "");
      current.textContent = finished(issue) ? issue.status : "Now " + issue.priority.toLowerCase();
      current.title = "At submission · " + (sorted[i].priority || "General");
      wrap.appendChild(current);
    }
    const tools = document.createElement("div");
    tools.className = "entry-tools";
    tools.innerHTML =
      btn(issue.status + " · Details", "detail", id) +
      (!finished(issue) ? btn("Remind", "new-task", id) + btn("Resolve", "resolve", id) : "") +
      btn("To draft", "add-note", id);
    wrap.appendChild(tools);
  });
}
function receiptsSummary() {
  const p = briefing,
    reviewers = receipts(p);
  const missing = staff.filter((u) => u.role === "operator" && !reviewers.some((e) => e.userId === u.id));
  displaySheet(
    "Passdown reviews",
    `<p>${esc(reviewedList(p)) || "No reviews yet."}</p>${canManage() && teamMode ? `<p>Awaiting review · ${missing.map((u) => esc(u.name)).join(", ") || "None"}</p>` : ""}`,
  );
}
function embedAlerts() {
  const m = $("urgentBar");
  const soon = taskRows().filter(
    (t) => openTask(t) && mine(t) && dueAt(t) > clock() && dueAt(t) - clock() <= 1800000,
  );
  if (soon.length) {
    m.hidden = false;
    m.insertAdjacentHTML("beforeend", btn(soon.length + " due within 30 min", "goto", "tasks"));
    for (const t of soon)
      desktop(
        "soon" + t.id + dueAt(t),
        "Follow-up due soon",
        "An assigned action is due within 30 minutes.",
        () => locateTask(t.id),
      );
  }
}
function restoreWorkspace(saved) {
  const next = { ...defaults(), ...saved, layoutVersion: 32 };
  // Transition only the unmodified 3.1 preset. Keep the operator's own tile choices and mode.
  if (
    !saved.layoutVersion &&
    saved.tiles &&
    JSON.stringify(saved.tiles.order) === JSON.stringify(presets.Dashboard) &&
    !saved.tiles.folded?.length &&
    Object.entries(saved.tiles.sizes || {}).every(([k, v]) => v === (k === "overview" ? 2 : 1))
  )
    next.tiles = makeBoard("Turnover");
  if (!saved.tiles && Array.isArray(saved.order)) next.tiles = null;
  return next;
}
function cleanStaleLayouts() {
  const o = workspace;
  o.order = unique([...o.order, ...Object.keys(names)]).filter((n) => Object.hasOwn(names, n));
  o.visible = o.visible.filter((n) => Object.hasOwn(names, n));
  if (!o.visible.length) o.visible = ["overview"];
  loadBoard(o);
}
function snapshotActions() {
  return taskRows()
    .filter((t) => openTask(t) && (dueAt(t) <= azEnd() + 43200000 || t.standing))
    .map((t) => ({
      id: t.id,
      title: t.title,
      due: t.snoozed || t.due,
      site: t.site,
      owner: ownerName(t.owner),
    }));
}
function pastActions(p) {
  if (!p.follow?.length) return "";
  return `<details class="source"><summary>Follow-ups at submission · ${p.follow.length}</summary>${p.follow.map((t) => `<p>${esc(t.site)} · ${esc(t.title)} · ${stamp(t.due)} AZ · ${esc(t.owner)} ${extras.has(t.id) ? btn("Current status", "locate", t.id) : ""}</p>`).join("")}</details>`;
}
function shiftPostAlert(p) {
  if (p.authorId === account?.id) return;
  desktop("handover" + p.id, p.shift + " submitted", "Review the new passdown in the hub.", () =>
    postView(p.id),
  );
}
function loadIndividualDraft(key) {
  try {
    return teamMode
      ? sessionStorage.getItem("roc-unposted:" + account.id + key) || ""
      : pref(sessionKey() + "-draft-" + key);
  } catch {
    return "";
  }
}
function saveIndividualDraft(key, value) {
  try {
    if (teamMode) {
      sessionStorage.setItem("roc-unposted:" + account.id + key, value);
      return;
    }
    setPref(sessionKey() + "-draft-" + key, value);
  } catch {
    toast("Autosave unavailable. Keep this page open.");
  }
}
function riskReason(x) {
  if (!x) return;
  const p = detect(x.summary, x.site);
  if (p.priority && rankOf(p.priority) < rankOf(x.priority)) return p.priority + " suggested · " + p.rule;
}
function priorityBanner() {
  const list = proposed.filter(riskReason);
  $("submissionHelper").textContent = list.length
    ? list.length + " below suggested priority. Review or submit as selected."
    : "Reviewed entries appear together on Overview.";
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && wasReady) {
    tick();
    if (onPage("live")) syncPad();
  }
});
setInterval(tick, 15000);
window.addEventListener("focus", tick);
initHub().then(tick);
