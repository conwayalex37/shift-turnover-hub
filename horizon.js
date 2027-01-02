const H = (() => {
  const icons = {
    "layout-grid":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <rect width="7" height="7" x="3" y="3" rx="1" />\n  <rect width="7" height="7" x="14" y="3" rx="1" />\n  <rect width="7" height="7" x="14" y="14" rx="1" />\n  <rect width="7" height="7" x="3" y="14" rx="1" />\n</svg>',
    "columns-2":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <rect width="18" height="18" x="3" y="3" rx="2" />\n  <path d="M12 3v18" />\n</svg>',
    focus:
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <circle cx="12" cy="12" r="3" />\n  <path d="M3 7V5a2 2 0 0 1 2-2h2" />\n  <path d="M17 3h2a2 2 0 0 1 2 2v2" />\n  <path d="M21 17v2a2 2 0 0 1-2 2h-2" />\n  <path d="M7 21H5a2 2 0 0 1-2-2v-2" />\n</svg>',
    "maximize-2":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="M15 3h6v6" />\n  <path d="m21 3-7 7" />\n  <path d="m3 21 7-7" />\n  <path d="M9 21H3v-6" />\n</svg>',
    "minimize-2":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="m14 10 7-7" />\n  <path d="M20 10h-6V4" />\n  <path d="m3 21 7-7" />\n  <path d="M4 14h6v6" />\n</svg>',
    "arrow-left":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="m12 19-7-7 7-7" />\n  <path d="M19 12H5" />\n</svg>',
    search:
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="m21 21-4.34-4.34" />\n  <circle cx="11" cy="11" r="8" />\n</svg>',
    "panel-top":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <rect width="18" height="18" x="3" y="3" rx="2" />\n  <path d="M3 9h18" />\n</svg>',
    "grip-vertical":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <circle cx="9" cy="12" r="1" />\n  <circle cx="9" cy="5" r="1" />\n  <circle cx="9" cy="19" r="1" />\n  <circle cx="15" cy="12" r="1" />\n  <circle cx="15" cy="5" r="1" />\n  <circle cx="15" cy="19" r="1" />\n</svg>',
    move: '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="M12 2v20" />\n  <path d="m15 19-3 3-3-3" />\n  <path d="m19 9 3 3-3 3" />\n  <path d="M2 12h20" />\n  <path d="m5 9-3 3 3 3" />\n  <path d="m9 5 3-3 3 3" />\n</svg>',
    "pencil-line":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="M13 21h8" />\n  <path d="m15 5 4 4" />\n  <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />\n</svg>',
    "clipboard-list":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />\n  <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />\n  <path d="M12 11h4" />\n  <path d="M12 16h4" />\n  <path d="M8 11h.01" />\n  <path d="M8 16h.01" />\n</svg>',
    megaphone:
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" />\n  <path d="M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14" />\n  <path d="M8 6v8" />\n</svg>',
    history:
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />\n  <path d="M3 3v5h5" />\n  <path d="M12 7v5l4 2" />\n</svg>',
    "notebook-pen":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4" />\n  <path d="M2 6h4" />\n  <path d="M2 10h4" />\n  <path d="M2 14h4" />\n  <path d="M2 18h4" />\n  <path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" />\n</svg>',
    ellipsis:
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <circle cx="12" cy="12" r="1" />\n  <circle cx="19" cy="12" r="1" />\n  <circle cx="5" cy="12" r="1" />\n</svg>',
    "circle-user-round":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="M17.925 20.056a6 6 0 0 0-11.851.001" />\n  <circle cx="12" cy="11" r="4" />\n  <circle cx="12" cy="12" r="10" />\n</svg>',
    "panels-top-left":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <rect width="18" height="18" x="3" y="3" rx="2" />\n  <path d="M3 9h18" />\n  <path d="M9 21V9" />\n</svg>',
    sun: '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <circle cx="12" cy="12" r="4" />\n  <path d="M12 2v2" />\n  <path d="M12 20v2" />\n  <path d="m4.93 4.93 1.41 1.41" />\n  <path d="m17.66 17.66 1.41 1.41" />\n  <path d="M2 12h2" />\n  <path d="M20 12h2" />\n  <path d="m6.34 17.66-1.41 1.41" />\n  <path d="m19.07 4.93-1.41 1.41" />\n</svg>',
    moon: '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />\n</svg>',
    "chevron-right":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="m9 18 6-6-6-6" />\n</svg>',
    "list-checks":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="M13 5h8" />\n  <path d="M13 12h8" />\n  <path d="M13 19h8" />\n  <path d="m3 17 2 2 4-4" />\n  <path d="m3 7 2 2 4-4" />\n</svg>',
    "book-open":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="M12 5v16" />\n  <path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z" />\n</svg>',
    "map-pin":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />\n  <circle cx="12" cy="10" r="3" />\n</svg>',
    "alarm-clock":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <circle cx="12" cy="13" r="8" />\n  <path d="M12 9v4l2 2" />\n  <path d="M5 3 2 6" />\n  <path d="m22 6-3-3" />\n  <path d="M6.38 18.7 4 21" />\n  <path d="M17.64 18.67 20 21" />\n</svg>',
    "calendar-days":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="M8 2v3" />\n  <path d="M16 2v3" />\n  <rect x="3" y="3" width="18" height="18" rx="2" />\n  <path d="M3 9h18" />\n  <path d="M8 13h.01" />\n  <path d="M12 13h.01" />\n  <path d="M16 13h.01" />\n  <path d="M8 17h.01" />\n  <path d="M12 17h.01" />\n  <path d="M16 17h.01" />\n</svg>',
    layers:
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" />\n  <path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" />\n  <path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />\n</svg>',
    play: '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />\n</svg>',
    "undo-2":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="M9 14 4 9l5-5" />\n  <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11" />\n</svg>',
    x: '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="M18 6 6 18" />\n  <path d="m6 6 12 12" />\n</svg>',
    "panel-left":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <rect width="18" height="18" x="3" y="3" rx="2" />\n  <path d="M9 3v18" />\n</svg>',
    "panel-bottom":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <rect width="18" height="18" x="3" y="3" rx="2" />\n  <path d="M3 15h18" />\n</svg>',
    "panel-right":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <rect width="18" height="18" x="3" y="3" rx="2" />\n  <path d="M15 3v18" />\n</svg>',
    "chevrons-up-down":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="m7 15 5 5 5-5" />\n  <path d="m7 9 5-5 5 5" />\n</svg>',
    settings:
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" />\n  <circle cx="12" cy="12" r="3" />\n</svg>',
    "circle-help":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <circle cx="12" cy="12" r="10" />\n  <path d="M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5" />\n  <path d="M12 17h.01" />\n</svg>',
    "circle-check":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <circle cx="12" cy="12" r="10" />\n  <path d="m16 9-5.5 5.5L8 12" />\n</svg>',
    "audio-lines":
      '<!-- @license lucide-static v1.98.0 - ISC -->\n<svg aria-hidden="true" viewBox="0 0 24 24">\n  <path d="M2 10v3" />\n  <path d="M6 6v11" />\n  <path d="M10 3v18" />\n  <path d="M14 8v7" />\n  <path d="M18 5v13" />\n  <path d="M22 10v3" />\n</svg>',
  };
  const icon = (k) => icons[k] || "",
    b = (label, op, val = "", ico = "", cl = "") =>
      `<button type="button" class="hb ${cl}" data-h="${op}" data-v="${esc(val)}">${icon(ico)}<span>${esc(label)}</span></button>`,
    ib = (label, op, val, ico) =>
      `<button type="button" class="hb hi" title="${esc(label)}" aria-label="${esc(label)}" data-h="${op}" data-v="${esc(val)}">${icon(ico)}</button>`,
    set = (id, html) => {
      let e = $(id);
      if (e && e._last !== html) {
        e.innerHTML = html;
        e._last = html;
      }
    },
    insert = (el, str) => el.insertAdjacentHTML("beforeend", str),
    main = document.querySelector(".main"),
    root = document.body,
    panels = {
      overview: "Passdown",
      notices: "Management",
      shortcuts: "Quick access",
      roc: "Management inbox",
      live: "Live Draft",
      communications: "Issues & reports",
      sites: "Sites",
      history: "History",
      tasks: "Follow-ups",
      library: "Reference",
      recap: "Catch Up",
      admin: "Management Studio",
    },
    glyph = {
      overview: "clipboard-list",
      notices: "megaphone",
      roc: "megaphone",
      live: "notebook-pen",
      communications: "list-checks",
      history: "calendar-days",
      sites: "map-pin",
      tasks: "alarm-clock",
      library: "book-open",
      shortcuts: "layout-grid",
      recap: "history",
      admin: "settings",
    },
    docks = ["Bottom", "Top", "Left", "Right"],
    presetNames = [
      "Daily Operations",
      "Duo",
      "Turnover",
      "Minimal",
      "Personal",
      "Classic",
      "All-in-One",
      "Focus",
    ],
    spec = (name = "Daily Operations") => ({
      name,
      cols: {
        Duo: [["overview"], ["roc"]],
        Turnover: [["overview"], ["notices", "tasks"]],
        Minimal: [["overview", "notices"]],
        Classic: [["overview"]],
        Focus: [["overview"]],
        "All-in-One": [
          ["overview", "communications"],
          ["notices", "shortcuts", "tasks"],
        ],
      }[name] || [["overview"], ["notices", "shortcuts"]],
      width: [70, 30],
      height: {},
      fold: [],
      dock: "Bottom",
    }),
    clone = (x) => JSON.parse(JSON.stringify(x)),
    can = (k) => Object.hasOwn(panels, k) && (k !== "admin" || canManage()),
    cap = (v, l, h) => Math.min(h, Math.max(l, +v || l)),
    screenKey = () => (innerWidth < 760 ? "phone" : innerWidth < 1180 ? "tablet" : "desktop"),
    key = () => "horizon-layout-" + bucket;
  let layoutH,
    savedH,
    focusH,
    route,
    editH = false,
    past = [],
    tour = -1,
    bucket,
    navBefore,
    drag,
    lastSync,
    started = false,
    visibleH = [],
    userSlot,
    shellSig,
    teamDefault = "",
    oldScroll = {},
    personal,
    errorText = "";
  function repair(l) {
    if (!Array.isArray(l?.cols)) return spec();
    let seen = new Set(),
      cols = l.cols
        .filter(Array.isArray)
        .map((c) => c.filter((k) => can(k) && !seen.has(k) && seen.add(k)))
        .filter((c) => c.length);
    if (!cols.length) return spec();
    return {
      name: presetNames.includes(l.name) ? l.name : "Personal",
      cols,
      width: cols.map((_, i) => cap(Number(l.width?.[i]) || 50, 1, 500)),
      height: Object.fromEntries(
        [...seen].filter((k) => +l.height?.[k]).map((k) => [k, cap(l.height[k], 190, 8000)]),
      ),
      fold: Array.isArray(l.fold) ? l.fold.filter((k) => seen.has(k)) : [],
      dock: docks.includes(l.dock) ? l.dock : "Bottom",
    };
  }
  function initial() {
    const saved = readSetting(key(), null);
    personal = readSetting(key() + "-personal", null);if(personal)personal=repair(personal);
    if (saved) return repair(saved);
    const old = readSetting("interface", null);
    if (!old) return spec(configValue("Workspace")?.preset || undefined);
    let l = spec(old.mode === "Workspace" ? "Daily Operations" : old.mode);
    if (
      old.mode === "Workspace" &&
      Array.isArray(old.tiles?.order) &&
      old.tiles.order.join() != presets.Turnover.join()
    ) {
      let ks = unique(
        old.tiles.order.map((k) => (k === "roc" ? "notices" : k === "issues" ? "communications" : k)),
      ).filter(can);
      l.cols = [ks.slice(0, 1), ks.slice(1)];
      l.fold = (old.tiles.folded || []).map((k) => (k === "roc" ? "notices" : k));
      l.width = [(old.tiles.sizes?.[ks[0]] || 2) * 30, 30];
      l.name = "Personal";
    }
    if (old.nav === "Top") l.dock = "Top";
    return repair(l);
  }
  function initShell() {
    root.classList.add("hor");
    const top = document.querySelector(".topbar");
    top.insertAdjacentHTML(
      "beforebegin",
      `<div id="hTop"><button data-page="overview" class="hBrand"><img src="mark.svg" alt="">Horizon</button><div id="hTime"></div><div id="hRight">${b("Customize", "edit", "", "layout-grid")}${ib("Profile and settings", "profile", "", "circle-user-round")}</div></div><div id="hdock"></div><div id="hSignals"><div id="contextH"></div></div><div id="hNav"></div><div id="hGrid"></div><div id="hFloat" role="status"></div>`,
    );
    $("hTime").append($("azTime"), $("connection"));
    $("hRight").prepend($("findAll"), $("notificationButton"));
    $("hRight").append($("newPost"));
    $("draftFiles").parentElement.tabIndex=0;
    $("draftFiles").parentElement.setAttribute("role","button");
    $("draftFiles").parentElement.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();$("draftFiles").click()}};
    document.addEventListener("keydown",e=>{
      if(!e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.repeat||editH||busy||!wasReady||e.target.closest("input,select,textarea,[contenteditable]")||modalOpen()||document.querySelector("dialog[open]")||!$("layoutPanel").hidden)return;
      if(e.code==="KeyN"||e.code==="KeyT"){e.preventDefault();if(e.code==="KeyN")$("newPost").click();else deck("turn")}
    });
    $("newPost").setAttribute("aria-keyshortcuts","Alt+N");
    $("hSignals").prepend($("offlineNotice"), document.querySelector(".signal-line"));
    $("hSignals").before($("notificationPanel"));
    insert(
      main,
      `<div id="hPark" hidden></div><dialog id="profileH"><div class="hr"><h2>My profile</h2>${ib("Close", "profileClose", "", "x")}</div><p>Horizon · v3.4.0 · Personal Experience RC 2</p></dialog><dialog id="deckH"></dialog><div id="tourH" hidden></div>`,
    );
    $("profileH").append(document.querySelector(".side-bottom"), $("logout"));
    insert(
      $("profileH"),
      b("Settings", "settings", "", "settings") + b("Workspace tour", "tour", "", "circle-help"),
    );
    for (const k in panels) {
      let wrap = document.createElement("section");
      wrap.id = "h-" + k;
      wrap.className = "hp";
      wrap.dataset.k = k;
      wrap.setAttribute("aria-label", panels[k]);
      wrap.innerHTML = `<div class="hpHead"></div><div class="hpBody" tabindex="0"></div>`;
      $("hPark").append(wrap);
      let body = wrap.lastElementChild,
        source = $("page-" + k);
      if (source) body.append(source);
      else body.id = "hb-" + k;
    }
    $("h-overview")
      .querySelector(".hpHead")
      .after(document.querySelector("#page-overview>.page-heading"));
    $("h-overview").querySelector(".page-heading").id = "sky";
    $("h-overview").querySelector(".hpBody").prepend($("sky"));
    $("page-overview").prepend($("sky"));
    $("briefMore").title = "Copy, print, and review earlier reports";
    $("briefMore").insertAdjacentHTML(
      "beforebegin",
      b("Turnover", "turn", "", "play", "accent") + ib("Reading size", "size", "", "chevrons-up-down"),
    );
    $("currentPassdownContent").before(Object.assign(document.createElement("div"), { id: "hIndex" }));
    $("hGrid").before(Object.assign(document.createElement("div"), { id: "hEdit" }));
    $("hGrid").addEventListener("pointerdown", beginDrag);
    $("hGrid").addEventListener("focusin", (e) => {
      const id = e.target.closest(".hp")?.dataset.k;
      if (id && Object.hasOwn(names, id)) userSlot = id;
    });
    $("hGrid").addEventListener("pointerdown", (e) => {
      const id = e.target.closest(".hp")?.dataset.k;
      if (id && Object.hasOwn(names, id)) userSlot = id;
    });
    $("profileH").addEventListener("close", () =>
      $("hRight").querySelector("[data-h=profile]").focus({ preventScroll: true }),
    );
    $("editTiles").onclick = beginEdit;
    $("shiftReminder").onclick = () => deck("turn");
    initExtras();
  }
  function start() {
    visited.clear();scrollMemory.clear();Personal.init();
    if (!started) {
      initShell();
      Builder.setup();Smart.setup();
      $("resetPersonal34").onclick=()=>Personal.full(resetLayout34);
      document.querySelector("#hTop [data-h=edit]").setAttribute("aria-label","Customize");
      document.querySelector("#hb-shortcuts").addEventListener("click",e=>{
       if(e.target.closest('[data-v=communications]')&&!editH){e.stopPropagation();go("communications");view="issues";resetFilters();renderAll()}
      });
      started = true;
    }
    bucket = screenKey();
    layoutH = initial();
    if (!layoutH.cols.flat().includes("overview") || layoutH.fold.includes("overview"))
      focusH = "overview";
    updateAliases();
    settingSize();
  }
  function navigate(n) {
    if (!started) return;
    userSlot = null;
    if (editH) {
      finishEdit(false, false);
    }
    if (
      n === "overview" &&
      route === undefined &&
      focusH === "overview" &&
      !layoutH.cols.flat().includes("overview")
    ) {
    } else focusH = null;
    route = n === "overview" ? null : n;
    if (!route && (!layoutH.cols.flat().includes("overview") || layoutH.fold.includes("overview")))
      focusH = "overview";
    if (route === "roc" && pendingOnly) tabH = "Active";
  }
  function visible(k) {
    return started && visibleH.includes(k);
  }
  function board() {
    return { order: visibleH, folded: [] };
  }
  const visited=new Set(),scrollMemory=new Map();
  function go(k) {
    if (!can(k)) return;
    if(editH&&past.length&&!confirm("Discard the display preview and leave Customize?"))return;
    if (editH) finishEdit(false, false);
    closeSettings();
    if (sheet.open) sheet.close();
    $("profileH").close();
    if(k==="communications"&&!visited.has(k))view=lookup(k).start||"issues";
    if(k==="history"&&!visited.has(k))historyMode=lookup(k).start||"calendar";
    visited.add(k);
    const from=focusH||route||"overview";
    scrollMemory.set(from,[main.scrollTop,window.scrollY,$("h-"+from)?.querySelector(".hpBody")?.scrollTop||0]);
    if (Object.hasOwn(names, k)){
      showPage(k, false);
      const at=scrollMemory.get(k);
      if(at&&k!==from){main.scrollTop=at[0];window.scrollTo(0,at[1]);const pane=$("h-"+k)?.querySelector(".hpBody");if(pane)pane.scrollTop=at[2]}
    }
    else {
      focusH = null;
      route = k;
      page = "overview";
      arrange();
      render();
      scrollH(0, 0);
    }
  }
  function arrange() {
    if (!started || !layoutH) return;
    let l = layoutH,
      dk = l.dock;
    root.dataset.preset = l.name;
    root.classList.toggle(
      "dark",
      workspace.theme === "Dark" ||
        (workspace.theme === "System" && window.matchMedia?.("(prefers-color-scheme:dark)").matches),
    );
    Personal.paint();
    root.dataset.work = "Horizon";
    root.dataset.nav = "Horizon";
    root.dataset.dock = dk;
    root.classList.toggle("hediting", editH);
    root.classList.toggle("hfocus", !!focusH || l.name === "Focus");
    let cols = focusH ? [[focusH]] : route ? [[route]] : l.cols;
    visibleH = cols.flat().filter((k) => focusH || route || !l.fold.includes(k));
    for (const k in names) $("page-" + k).classList.toggle("active", visibleH.includes(k));
    let sig = JSON.stringify(cols);
    if (sig !== shellSig) {
      const scrolls = all(".hpBody").map((e) => [e, e.scrollTop]);
      for (let e of all(".hp")) $("hPark").append(e);
      $("hGrid").replaceChildren();
      cols.forEach((c, i) => {
        let col = document.createElement("div");
        col.className = "hcol";
        col.dataset.i = i;
        $("hGrid").append(col);
        for (const k of c) col.append($("h-" + k));
      });
      shellSig = sig;
      for (let [e, y] of scrolls) if (y) e.scrollTop = y;
    }
    $("hGrid").classList.toggle("duo", l.name === "Duo" && !focusH && !route);
    $("hGrid").classList.toggle("one", cols.length === 1);
    for (const [i, c] of cols.entries())
      for (const k of c) {
        let e = $("h-" + k),
          folded = !visibleH.includes(k),
          full = focusH || route;
        let head = e.firstElementChild,
          duo = !full && l.name === "Duo";
        let controls = editH
          ? `<button class="hb mover" aria-label="Move ${panels[k]}" data-move="${k}">${icon("grip-vertical")} Move</button>${ib("Panel options", "panel", k, "ellipsis")}`
          : "";
        let title = duo
          ? `<select data-duo="${k}" aria-label="Switch ${panels[k]}">${Object.keys(panels)
              .filter(can)
              .map((m) => `<option value="${m}" ${m === k ? "selected" : ""}>${panels[m]}</option>`)
              .join("")}</select>`
          : `<b>${icon(glyph[k])}${panels[k]}</b>`;
        let actions =
          (!editH && !folded && ["roc", "history", "library", "notices"].includes(k)
            ? ib("Present", "present", k, "play")
            : "") +
          (!full && !duo && k !== "overview"
            ? ib(folded ? "Restore" : "Minimize", "fold", k, folded ? "panel-top" : "panel-bottom")
            : "") +
          ib(
            focusH ? "Return to workspace" : "Expand",
            "expand",
            k,
            focusH ? "minimize-2" : "maximize-2",
          );
        if (k === "overview" && !editH && !duo && !folded) {
          title = "";
          let old = $("hZoom");
          if (!old) {
            $("briefMore").insertAdjacentHTML("afterend", '<span id="hZoom"></span>');
          }
          set("hZoom", actions);
          actions = "";
        } else if (k === "overview" && $("hZoom")) set("hZoom", "");
        head.innerHTML = controls + title + actions;
        head.hidden = !head.innerHTML;
        e.lastElementChild.hidden = folded;
        e.querySelectorAll(":scope>.resizeH").forEach((t) => t.remove());
        if (editH && !folded)
          e.firstElementChild.insertAdjacentHTML(
            "afterend",
            `<button class="resizeH" data-resize="${k}" aria-label="Resize ${panels[k]} with arrow keys">◢</button>`,
          );
      }
    applySizes();
    let acts = [
      ["overview", "Passdown"],
      ["roc", "Management"],
      ["recap", "Catch Up"],
      ["live", "Live Draft"],
      ["tools", "Tools"],
    ];
    let active = focusH || route || "overview";
    set(
      "hdock",
      acts
        .map(([k, t]) =>
          b(
            t,
            "go",
            k,
            glyph[k] || "layout-grid",
            k === active || (k === "tools" && !acts.some(([a]) => a === active)) ? "selected" : "",
          ),
        )
        .join(""),
    );
    set(
      "hNav",
      !editH && (route || focusH)
        ? b("Workspace", "return", "", "arrow-left") +
            (route === "admin" ? b("Operator view", "go", "overview") : "")
        : "",
    );
    if (editH) editMenu();
    else set("hEdit", "");
    document
      .querySelectorAll("#hdock .hb")
      .forEach((e) =>
        e.classList.contains("selected")
          ? e.setAttribute("aria-current", "page")
          : e.removeAttribute("aria-current"),
      );
    if (tour < 0) all(".hintH").forEach((e) => e.classList.remove("hintH"));
    document.title = panels[active] + " · Horizon";
  }
  function applySizes() {
    let l = layoutH;
    all("#hGrid>.hcol").forEach((c, i) => {
      c.style.setProperty("--fraction", l.width[i] || 50);
      for (let p of c.children) {
        const h = !route && !focusH && l.height[p.dataset.k];
        p.lastElementChild.style.height = h ? h + "px" : "";
      }
    });
  }
  function expand(k) {
    if (!focusH) {
      oldScroll = {
        y: scrollY + main.scrollTop,
        el: document.activeElement,
        inside: $("h-" + k).lastElementChild.scrollTop,
      };
      focusH = k;
      arrange();
      scrollH(0, 0);
    } else {
      focusH = null;
      arrange();
      scrollH(0, oldScroll.y || 0);
      oldScroll.el?.focus?.({ preventScroll: true });
      $("h-" + k).lastElementChild.scrollTop = oldScroll.inside || 0;
    }
  }
  function settings() {
    $("resetLook").textContent="Reset page";
    $("resetLook").title="Restore this page’s display and filters. Saved layouts and records stay intact.";
    
    $("globalLooks").innerHTML =
      chooser("themeMode", "Appearance", ["Light", "Dark", "System"], workspace.theme) +
      b("Customize workspace", "edit", "", "layout-grid") +
      b("Replay tour", "tour", "", "circle-help") +
      alertSettings();
    $("themeMode").onchange = (e) => {
      workspace.theme = e.target.value;
      saveWorkspace();
    };
    bindSound();
  }
  function tools() {
    displaySheet(
      "Tools",
      `<div class="hTools">${["communications", "sites", "history", "tasks", "procedures", "library", "settings", ...(canManage() ? ["admin"] : [])].map((k) => b(panels[k] || { procedures: "Procedures", settings: "Settings" }[k], "go", k, glyph[k] || (k === "settings" ? "settings" : "book-open"))).join("")}</div>`,
    );
  }
  function refresh() {
    if (!started) return;
    paintPriority(activeItems());
    paintNotices();
    let hot = activeItems().length,
      due = taskRows().filter((t) => openTask(t) && mine(t) && dueAt(t) <= clock()).length;
    set(
      "hb-shortcuts",
      `<div class="hTools">${["communications", "tasks", "sites", "history", "procedures", "library"].map((k) => b({ communications: "Open issues" + (hot && lookup("overview").stats !== "hide" ? " · " + hot : ""), procedures: "Procedures", tasks: "Follow-ups" + (due ? " · " + due : "") }[k] || panels[k], "go", k, glyph[k] || "book-open")).join("")}</div>`,
    );
  }
  function noticePreview(body, links, count) {
    if (started) set("hb-notices", body + links);
  }
  function settingSize() {
    changeReader(lookup("overview").size);
  }
  function changeReader(k) {
    let size =
      ({ large: 23, extra: 28, standard: 19 }[k] || cap(readSetting("readerSize", 19), 18, 32)) + "px";
    root.style.setProperty("--read", size);
    root.style.setProperty("--sizeChoice", size);
  }
  function reading(p) {
    if (!started) return;
    const el = $("currentPassdownContent");
    let list = [...el.querySelectorAll(".brief-line,.report>p")];
    const idx=$("hIndex");
    const keep=idx.dataset.post===p?.id&&idx.firstChild?.open;
    const q=keep?$("findLine34")?.value||"":"",typing=keep&&document.activeElement===$("findLine34");
    idx.dataset.post=p?.id||"";
    idx.innerHTML=list.length>=4?'<details><summary>Find in passdown · '+list.length+' entries</summary><input id="findLine34" type="search" aria-label="Search this passdown" placeholder="Site, equipment, log ID or keyword"><div class="matches34"></div></details>':"";
    if(idx.firstChild){
      const input=$("findLine34"),results=idx.querySelector(".matches34");
      input.oninput=()=>{const hits=list.map((r,i)=>[r,i]).filter(([r])=>contains(input.value,r.textContent));
       results.innerHTML=hits.map(([r,i])=>b((i+1)+" · "+(r.querySelector("b,strong")?.textContent||r.textContent.slice(0,45)).replace(/:$/,""),"line",i)).join("")||empty("No match in this view. Try a shorter search.")};
      input.onkeydown=e=>{if(e.key==="Enter")results.querySelector("button")?.click();if(e.key==="Escape"){idx.firstChild.open=false;idx.querySelector("summary").focus();e.stopPropagation()}};
      input.value=q;input.oninput();idx.firstChild.open=!!keep;if(typing)input.focus({preventScroll:true});
    }
    if(p){
      const head=el.querySelector(":scope>.brief-title");
      const submitted=el.querySelector(":scope>small");
      if(head&&submitted&&submitted.textContent.startsWith("Submitted")){
        submitted.className="byline34";head.append(submitted);
      }
    }
    if (p && !el.querySelector(".hCorrections")) insert(el, corrections(p));
    if (p)
      $("currentShiftStatus").textContent =
        p.date === shiftContext().date && p.shift === shiftContext().shift
          ? "Current passdown"
          : "Previous handover · awaiting this shift";
  }
  function resetLayout34(allScreens){
   let ok=true;
   for(const k of (allScreens?["desktop","tablet","phone"]:[bucket])){
    for(const suffix of ["","-personal"])ok=setting("horizon-layout-"+k+suffix,spec("Daily Operations"))&&ok;
   }
   layoutH=spec("Daily Operations");personal=null;focusH=null;arrange();render();return ok;
  }
  function beginEdit() {
    closeSettings();
    if (editH) return;
    Personal.begin();
    savedH = clone(layoutH);
    navBefore = { route, focusH, y: scrollY + main.scrollTop, page };
    page = "overview";
    editH = true;
    route = focusH = null;
    past = [];
    arrange();
    render();
    scrollH(0, 0);
  }
  function finishEdit(ok, redraw = true) {
    if (!editH) return;
    let saved=Personal.finish(ok);
    if (ok) {
      saved=setting(key(), layoutH)&&saved;
      if (layoutH.name === "Personal" || layoutH.name === "Duo") {
        personal = clone(layoutH);
        saved=setting(key() + "-personal", personal)&&saved;
      }
    } else {
      layoutH = savedH;
      ({ route, focusH, page } = navBefore);
    }
    editH = false;
    if(ok)toast(saved?(teamMode?"Display saved here · syncing preferences":"Display saved on this browser"):"Applied for this session. Storage unavailable. Retry Customize when space is available.");
    if(bucket!==screenKey()){bucket=screenKey();layoutH=initial()}
    tour = -1;
    $("tourH").hidden = true;
    focusH = ok ? null : focusH;
    if (redraw) {
      arrange();
      render();
      scrollH(0, ok ? 0 : navBefore.y);
    }
  }
  function editMenu() {
    set(
      "hEdit",
      `<div class="hr"><b>Customize</b><select aria-label="Workspace preset" id="hpreset">${options(presetNames, layoutH.name)}</select>${docks.map((k) => ib(k + " dock", "dock", k, "panel-" + k.toLowerCase()).replace('class="hb hi', 'class="hb hi ' + (layoutH.dock === k ? "selected" : ""))).join("")}${b("Add panel", "add", "", "layout-grid")}${layoutH.name === "Duo" ? b(layoutH.cols.length === 2 ? "Stack" : "Side by side", "stack", "", "columns-2") : ""}${b("Undo", "undo", "", "undo-2")}${b("Reset workspace", "preset", "Daily Operations")}${ib("Practice tour", "tour", "", "circle-help")}${b("Cancel", "cancel")}${b("Done", "done", "", "", "accent")}</div>`,
    );
    Personal.mount(change);
    $("hpreset").onchange = (e) => preset(e.target.value);
    if (tour >= 0) drawTour();
  }
  function change(fn, custom = true) {
    past.push({layout:clone(layoutH),appearance:Personal.snapshot()});
    fn(layoutH);
    if (custom && layoutH.name !== "Duo") layoutH.name = "Personal";
    layoutH = repair(layoutH);
    arrange();
    render();
  }
  function preset(k) {
    change((l) => {
      layoutH = k === "Personal" ? clone(personal || savedH || l) : spec(k);
      if (k !== "Daily Operations" && k !== "Personal")
        layoutH.dock = k === "Classic" ? "Left" : k === "Focus" ? "Bottom" : l.dock;
      if (k === "All-in-One") {
        layoutH.height = { communications: 450, tasks: 320 };
        view = "issues";
      }
    }, false);
  }
  function swap(k, v) {
    if (!can(v) || k === v) return;
    const fn = (l) => (l.cols = l.cols.map((c) => c.map((m) => (m === k ? v : m === v ? k : m))));
    if (editH) change(fn);
    else {
      fn(layoutH);
      setting(key(), layoutH);
      arrange();
      render();
    }
  }
  document.addEventListener("change", (e) => {
    if (e.target.dataset.duo) swap(e.target.dataset.duo, e.target.value);
  });
  function fold(k) {
    const fn = (l) => (l.fold = l.fold.includes(k) ? l.fold.filter((v) => v !== k) : [...l.fold, k]);
    if (editH) change(fn);
    else {
      fn(layoutH);
      setting(key(), layoutH);
      arrange();
      render();
    }
  }
  function relocate(k, t, edge) {
    if (k === t) return;
    change((l) => {
      l.cols.forEach((c) => {
        if (c.includes(k)) c.splice(c.indexOf(k), 1);
      });
      let i = l.cols.findIndex((c) => c.includes(t)),
        c = l.cols[i];
      if (!c) return;
      if (["left", "right"].includes(edge)) {
        i += +(edge === "right");
        l.cols.splice(i, 0, [k]);
        l.width.splice(i, 0, 40);
      } else c.splice(c.indexOf(t) + +(edge === "after"), 0, k);
      l.width = l.width.filter((_, j) => l.cols[j]?.length);
    });
  }
  function panelMenu(k) {
    let list = layoutH.cols.flat(),
      i = list.indexOf(k);
    displaySheet(
      panels[k],
      `<div class="hr">${[
        "Narrower",
        "Wider",
        "Shorter",
        "Taller",
        "Auto height",
        "Minimize",
        "Move up",
        "Move down",
        "New column",
        "Remove",
      ]
        .filter((v) => !(v === "Remove" && list.length === 1))
        .map((v) => b(v, "adjust", k + "|" + v))
        .join("")}</div>`,
    );
  }
  function adjust(k, v) {
    let i = layoutH.cols.findIndex((c) => c.includes(k)),
      list = layoutH.cols.flat(),
      j = list.indexOf(k);
    if (v === "Minimize") return fold(k);
    if (v === "Move up" || v === "Move down") {
      let step = v === "Move up" ? -1 : 1;
      return relocate(k, list[j + step] || k, step < 0 ? "before" : "after");
    }
    if (v === "New column" && list.length > 1)
      return relocate(
        k,
        list.findLast((t) => t !== k),
        "right",
      );
    change((l) => {
      if (v === "Remove") {
        l.cols[i] = l.cols[i].filter((t) => t !== k);
        if (!l.cols[i].length) l.width.splice(i, 1);
        l.name = "Personal";
      } else if (v === "Auto height") delete l.height[k];
      else if (v === "Narrower" || v === "Wider") l.width[i] *= v === "Wider" ? 1.3 : 0.75;
      else
        l.height[k] = Math.max(
          190,
          $("h-" + k).lastElementChild.offsetHeight + (v === "Taller" ? 90 : -90),
        );
    });
  }
  function beginDrag(e) {
    let t = e.target.closest("[data-move],[data-resize]");
    if (!t || !editH || e.button !== 0) return;
    const k = t.dataset.move || t.dataset.resize,
      el = $("h-" + k),
      i = +el.parentElement.dataset.i;
    drag = {
      k,
      t,
      i,
      x: e.clientX,
      y: e.clientY,
      h: el.lastElementChild.offsetHeight,
      w: el.offsetWidth,
      start: clone(layoutH),
    };
    t.setPointerCapture(e.pointerId);
  }
  document.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const d = drag,
      dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    if (!d.active && Math.abs(dx) + Math.abs(dy) < 5) return;
    d.active = true;
    if (d.t.dataset.resize) {
      let w = layoutH.width,
        orig = d.start.width,
        total = orig.slice(0, layoutH.cols.length).reduce((a, v) => a + v, 0),
        delta = (dx / $("hGrid").clientWidth) * total * (d.i === layoutH.cols.length - 1 ? -1 : 1);
      if (layoutH.cols.length > 1) {
        let j = d.i === layoutH.cols.length - 1 ? d.i - 1 : d.i + 1;
        w[d.i] = cap(orig[d.i] + delta, 2, orig[d.i] + orig[j] - 2);
        w[j] = orig[d.i] + orig[j] - w[d.i];
      }
      layoutH.height[d.k] = Math.max(190, d.h + dy);
      applySizes();
      return;
    }
    let el = document.elementFromPoint(e.clientX, e.clientY)?.closest(".hp");
    all("[data-edge]").forEach((e) => delete e.dataset.edge);
    d.target = null;
    if (el && el.dataset.k !== d.k) {
      let r = el.getBoundingClientRect(),
        x = (e.clientX - r.x) / r.width;
      d.edge =
        x < 0.2 ? "left" : x > 0.8 ? "right" : e.clientY - r.y < r.height / 2 ? "before" : "after";
      el.dataset.edge = d.edge;
      d.target = el.dataset.k;
    }
    if (e.clientY > innerHeight - 70) scrollH(0, main.scrollTop + scrollY + 24);
    if (e.clientY < 70) scrollH(0, main.scrollTop + scrollY - 24);
  });
  function dropH(e) {
    if (!drag) return;
    const d = drag;
    drag = null;
    all("[data-edge]").forEach((el) => delete el.dataset.edge);
    if (!d.active) return;
    if (e.type === "pointercancel") {
      layoutH = d.start;
      arrange();
      return;
    }
    if (d.t.dataset.resize) {
      past.push({layout:d.start,appearance:Personal.snapshot()});
      if (layoutH.name !== "Duo") layoutH.name = "Personal";
      arrange();
    } else if (d.target) relocate(d.k, d.target, d.edge);
  }
  document.addEventListener("pointerup", dropH);
  document.addEventListener("pointercancel", dropH);
  const guide = [
    ["Customize", "Practice on a temporary copy. Your work stays intact.", "#hEdit"],
    ["Move", "Drag Move to an edge of another panel. A teal line marks the drop.", ".mover"],
    ["Resize", "Drag the lower corner, or use the arrow keys.", ".resizeH"],
    ["Add or remove", "Try Add panel or choose Remove from the panel menu.", "[data-h=add]"],
    ["Place the dock", "Pick any of the four edges above.", "[data-h=dock]"],
    [
      "Expand",
      "Use the expand arrows to read a panel on its own. Press Escape to return.",
      "[data-h=expand]",
    ],
    ["Undo", "Undo backs out one layout change at a time.", "[data-h=undo]"],
    ["Done", "Done saves a real layout. Finish restores your original arrangement.", "[data-h=done]"],
  ];
  function drawTour() {
    const el = $("tourH");
    el.hidden = false;
    all(".hintH").forEach((e) => e.classList.remove("hintH"));
    const [t, m, s] = guide[tour];
    document.querySelector(s === "#hEdit" ? s : "#hEdit " + s + ",#hGrid " + s)?.classList.add("hintH");
    el.innerHTML = `<small>Practice · ${tour + 1} / 8</small><h3>${t}</h3><p>${m}</p>${b("Skip", "cancel")}${b(tour === 7 ? "Finish" : "Next", tour === 7 ? "cancel" : "nextTour", "", "", "accent")}`;
  }

  function scrollH(x, y) {
    if (layoutH?.dock === "Bottom") main.scrollTop = y;
    else window.scrollTo(x, y);
  }
  main.addEventListener("scroll", updateTopButton, { passive: true });

  // Communication reader, composer, addenda and draft boundary.
  let tabH = "Active",
    selectedH = "",
    draftH,
    submissionId,
    submittingShape,
    studioDocs = [],
    members = [],
    audit = [],
    studioState = "Communications",
    studioLoaded = false;
  const extraOps = {},
    bridge = {},
    managers = () => data.filter(isManagement).sort(newest),
    isProc = (x) => /procedure|instruction/i.test(x.type || ""),
    canConfig = () => !teamMode || ["manager", "admin"].includes(account?.role),
    cfgRows = (area) =>
      extraList("config")
        .filter((r) => r.area === area)
        .sort((x, y) => y.version - x.version),
    configValue = (area, day = localDate()) => cfgRows(area).find((c) => c.effective <= day)?.settings,
    cleanDay = (d) => (/^\d{4}-\d\d-\d\d$/.test(d || "") ? d : localDate()),
    isoDay = (t) => localDate(arizona(new Date(t))),
    inc = (d, n) => {
      let t = new Date(d + "T12:00:00Z");
      t.setUTCDate(t.getUTCDate() + n);
      return t.toISOString().slice(0, 10);
    },
    human = (d) => formatDate(d),
    chk = (id, label, on = false) =>
      `<label class="check-line"><input type="checkbox" id="${id}" ${on ? "checked" : ""}> ${esc(label)}</label>`,
    textArea = (id, label, v = "", rows = 4) =>
      `<label>${esc(label)}<textarea rows="${rows}" id="${id}">${esc(v)}</textarea></label>`,
    listH = (a, fn, none = "No matching records") => a.map(fn).join("") || empty(none),
    cardH = (title, body, foot = "") =>
      `<article class="entryH"><h3>${esc(title)}</h3>${body}${foot}</article>`,
    segment = (a, key, selected) =>
      `<div class="hr segments">${a.map((v) => b(v, key, v, "", v === selected ? "selected" : "")).join("")}</div>`,
    para = (s) => `<p class="multiline">${esc(s)}</p>`,
    level = (x) => (["Urgent", "Important", "Normal"].includes(x.priority) ? x.priority : "Important"),
    effective = (x) =>
      x.effective && x.effective > localDate()
        ? "Effective " + formatDate(x.effective)
        : x.reviewOn && x.reviewOn <= localDate()
          ? "Review due"
          : "Active",
    validity = (x) => (x.withdrawnAt ? (x.closed ? "Closed" : "Withdrawn") : effective(x));
  function initExtras() {
    $("reportDate").setAttribute("aria-label", "Report date");
    $("hTop").insertAdjacentHTML("afterend", '<div id="hMobileState"></div>');
    const x = $("rocList");
    x.insertAdjacentHTML(
      "beforebegin",
      '<div id="commTabs"></div><div id="comms"><div id="commIndex"></div></div>',
    );
    $("comms").append(x);
    $("managementFields").insertAdjacentHTML(
      "beforebegin",
      `<div id="hM">${field("mTitle", "Title", "", "text", 'maxlength="200" placeholder="First line of your message or a separate title"')}<details id="mMore"><summary>Delivery &amp; procedure settings</summary><div class="form-grid">${chooser("mLevel", "Alert", ["Normal", "Important", "Urgent"], "Important")}${field("mStart", "Effective · Arizona", "", "date")}${field("mReview", "Review on · optional", "", "date")}</div>${chk("mRepeat", "Set a follow-up after publishing")}</details></div><div id="hOp"></div>`,
    );
    // Keep audience, type and acknowledgement visible; scheduling is advanced.
    $("mMore").before($("managementFields"));
    $("mMore").append($("audienceList"));
    $("analyzeBtn").before(Object.assign(document.createElement("span"), { id: "hMsgTools" }));
    insert($("notificationPanel"), '<div id="hRecent"></div>');
    insert(
      $("page-history"),
      '<details class="extra-card"><summary>Management versions &amp; follow-up completions</summary><div id="hTimeline"></div></details>',
    );
    insert($("page-library"), '<div id="hConfig"></div>');
    $("siteExtra").parentElement.insertAdjacentHTML("afterend", '<div id="siteRefs"></div>');
    $("page-roc").querySelector(".results-meta span:last-child").textContent = "Pending first";
    $("page-roc").querySelector(".page-heading").hidden = true;
    $("reportText").addEventListener("input", () => {
      submissionId = null;
    });
    $("pendingOnly").addEventListener("click", () => {
      if (pendingOnly) {
        tabH = "Active";
        renderROC();
      }
    });
    $("rocSite").insertAdjacentHTML("afterend",'<button class="hb" id="clearRoc34" hidden>Clear filters</button>');
    $("clearRoc34").onclick=()=>{$("rocSearch").value=$("rocSite").value="";pendingOnly=false;renderROC();$("rocSearch").focus()};
    $("newPost").title = "New passdown · Alt N";
    $("profileH").insertAdjacentHTML("beforeend",'<details class="help34"><summary>Keyboard shortcuts</summary><p>New passdown · Alt N<br>Turnover · Alt T<br>Search · Ctrl K or ⌘ K<br>Leave focus view · Escape<br>Open a focused issue · Enter</p></details>');
    $("hTime").append(Object.assign(document.createElement("small"), { id: "syncAge" }));
    $("shiftReminder").insertAdjacentHTML("afterend", '<span id="hLater"></span>');
    window.addEventListener("online", () => {
      if (teamMode) syncTeam();
    });
    window.addEventListener("offline", () => {
      if (teamMode) setStatus("Offline · last saved copy", true);
    });
  }
  function inboxMatch(x) {
    return pendingOnly
      ? pending(x)
      : tabH === "Closed"
        ? !!x.withdrawnAt
        : !x.withdrawnAt && (tabH !== "Procedures" || isProc(x));
  }
  function choose(id) {
    selectedH = id;
    tabH = item(id)?.withdrawnAt ? "Closed" : "Active";
  }
  function inbox(rows) {
    if (!started) return rows;
    $("clearRoc34").hidden=!($("rocSearch").value||$("rocSite").value||pendingOnly);
    const byTime = lookup("roc").order === "recent";
    $("page-roc").querySelector(".results-meta span:last-child").textContent = byTime
      ? "Newest first"
      : "Pending first";
    rows.sort((a, b) => (byTime ? 0 : Number(pending(b)) - Number(pending(a))) || newest(a, b));
    let x = rows.find((r) => r.id === selectedH) || rows[0];
    selectedH = x?.id || "";
    set("commTabs", segment(["Active", "Procedures", "Closed"], "tab", tabH));
    set(
      "commIndex",
      rows
        .map(
          (r) =>
            `<button class="entryH ${r.id === x?.id ? "picked" : ""}" data-h="pick" data-v="${esc(r.id)}"><small>${pending(r) ? "Acknowledgement needed" : r.withdrawnAt ? validity(r) : unreadInfo(r) ? "Unread" : r.amendedAt ? "Amended" : esc(r.type)} · v${+r.edition || 1}</small><strong>${esc(r.title)}</strong><small>${esc(r.site)} · ${formatDate(r.updated || r.date)}</small></button>`,
        )
        .join(""),
    );
    $("comms").classList.toggle("hasList", !!x);
    return x ? [x] : [];
  }
  function edition(x) {
    let vs = x.versions || [],
      prev = vs.at(-1) || x.amendments?.at(-1),
      v = +x.edition || 1;
    let mg = canManage(),
      left = roster.filter((o) => !x.acknowledgements?.some((a) => a.userId === o.id));
    return `<div class="hr"><small>${esc(level(x))} · Version ${v} ${x.effective ? " · Effective " + human(x.effective) : ""} ${x.reviewOn ? " · Review " + human(x.reviewOn) : ""}</small>
 ${mg && !x.withdrawnAt ? b("Close", "closeMsg", x.id) : ""}${mg && teamMode && left.length && x.ackRequired && !x.withdrawnAt ? b("Remind pending · " + left.length, "nudge", x.id) : ""}${!x.withdrawnAt && canManage() ? b("Follow up", "linkTask", x.id) : ""}</div>
 ${x.configId ? para("Linked change · " + (extras.get(x.configId)?.area || "Settings") + " v" + (extras.get(x.configId)?.version || "")) : ""}
 ${prev ? `<details><summary>What changed · v${v - 1} → v${v}</summary><div class="compareH"><div><small>Previous · ${esc(prev.title)}</small>${para(prev.summary)}${para(prev.action)}${fileLinks(prev.attachments || [])}</div><div><small>${esc(validity(x))} · ${esc(x.title)}</small>${para(x.withdrawalReason || x.summary)}${para(x.action)}</div></div></details>` : ""}
 ${vs.length ? `<details><summary>Version history · ${vs.length}</summary>${vs.map((r, i) => cardH("v" + (+r.edition || i + 1) + " · " + (r.withdrawnAt ? "Withdrawn" : "Superseded") + " · " + r.title, `<small>${stamp(r.modifiedAt || r.createdAt)} · ${esc(r.lastActor || r.submittedBy)} ${r.effective ? "· Effective " + human(r.effective) : ""}</small>` + para(r.summary) + para(r.withdrawalReason) + fileLinks(r.attachments || []) + para((r.acknowledgements || []).map((a) => a.operator + " · " + a.at).join("\n")))).join("")}</details>` : ""}
 ${taskRows()
   .filter((t) => t.procedure === x.id)
   .map((t) => btn(t.title, "locate", t.id))
   .join("")}`;
  }
  function compose(roc) {
    submissionId = null;
    $("hM").hidden = !roc;
    $("hOp").hidden = roc;
    $("mStart").value = localDate();
    $("mReview").value = "";
    $("mTitle").value = "";
    $("mRepeat").checked = false;
    $("mLevel").value = configValue("Notifications")?.priority || "Important";
    $("mMore").open = false;
    $("hMsgTools").innerHTML = (roc ? b("Save draft", "saveDraft") : "") + b("Preview", "preview");
    if (roc) {
      if (!teamMode) {
        $("managementAuthorSelect").value = "custom";
        $("managementCustomAuthor").value = person();
        $("managementCustomAuthorWrap").hidden = false;
      }
      draftH = null;
    } else {
      const template = configValue("Template")?.text;
      $("hOp").innerHTML =
        (template && !sharedPlan ? b("Insert team template", "template") : "") +
        para(configValue("Documentation")?.text || "") +
        (activeItems().length
          ? `<details><summary>Carry forward · ${activeItems().length} open</summary>${activeItems()
              .map((x) => para(x.site + " · " + x.summary))
              .join("")}</details>`
          : "");
    }
  }
  function message(first) {
    let title = $("mTitle").value.trim() || clean(first || "").slice(0, 200);
    if (!title || !$("reportText").value.trim()) throw Error("Add a title or first line and a message.");
    const effective = $("mStart").value || localDate(),
      reviewOn = $("mReview").value;
    if (reviewOn && reviewOn < effective) throw Error("Review date precedes the effective date.");
    return {
      title,
      effective,
      reviewOn,
      priority: $("mLevel").value,
      edition: 1,
      draftId: draftH?.id,
      draftVersion: draftH?.version,
    };
  }
  function prepare(plan) {
    const post = manager ? plan.records[0] : plan.reports[0];
    const shape = JSON.stringify([
      manager,
      post.title,
      post.summary || post.text,
      post.date,
      post.shift,
    ]);
    if (submissionId && shape === submittingShape) post.id = submissionId;
    else {
      submissionId = post.id;
      submittingShape = shape;
    }
    if(manager&&item(post.id))throw Error("This message is already published. Check Management before retrying.");
    if (!manager) {
      if (posts.some((x) => x.id === post.id))
        throw Error("This report is already in History. Check it before posting again.");
      post.submittedBy = person();
      for (const x of plan.records.filter((x) => post.issueIds.includes(x.id))) {
        x.events = [
          ...(x.events || []),
          {
            at: now(),
            status: x.status,
            summary: x.summary,
            priority: x.priority,
            site: x.site,
            logs: x.logs,
            by: person(),
            event: x.history.at(-1),
          },
        ];
      }
    }
  }
  function posted() {
    submissionId = null;
  }
  function published(x) {
    choose(x.id);
    if (!teamMode) {
      setPref(seenKey(x), String(clock()));
      if (activeToast === ackKey(x)) dismiss(x);
    }
    if (draftH && !teamMode)
      saveStudio("save", { ...draftH, body: { ...draftH.body, published: x.id } });
    draftH = null;
    studioLoaded = false;
    if ($("mRepeat").checked) setTimeout(() => extraOps.linkTask(x.id), 150);
  }
  async function prepareUploads(plan, files) {
    for (let f of plan.records[0].attachments)
      if (f.key?.startsWith("private:")) {
        const blob = await getFile(f.key);
        f.key = account.id + "/" + uid();
        files.push({ ...f, file: blob });
      }
  }
  async function saveStudio(op = "list", arg = {}) {
    if (!canManage()) return false;
    try {
      const sk = "roc-horizon-studio-preview";
      let r;
      if (teamMode) {
        const { data, error } = await client
          .rpc("roc_studio", { op, arg })
          .abortSignal(AbortSignal.timeout(15000));
        if (error) throw error;
        r = data;
      } else {
        r = parseJSON(localStorage.getItem(sk), { drafts: [], members: [], audit: [] });
        if (op === "save") {
          let prev = r.drafts.find((x) => x.id === arg.id);
          if (prev?.version !== arg.version) throw Error("STALE_RECORD");
          r.drafts = [
            { id: arg.id, body: arg.body, version: (prev?.version || 0) + 1, by: person(), at: now() },
            ...r.drafts.filter((x) => x !== prev),
          ];
          r.audit.unshift({ event: "Saved " + arg.body.kind, by: person(), at: now(), id: arg.id });
          localStorage.setItem(sk, JSON.stringify(r));
        }
      }
      studioDocs = r.drafts;
      members = r.members;
      audit = r.audit;
      studioLoaded = true;
      return true;
    } catch (e) {
      toast(
        /STALE/.test(e.message)
          ? "Another person saved a newer copy. Reopen Studio."
          : "Studio unavailable. Check your role and migration.",
      );
      return false;
    }
  }
  async function saveDraft() {
    if (busy) return;
    busy = true;
    const modal = $("pasteModal").querySelector(".modal");
    modal.inert = true;
    try {
    const { files, metadata } = packGuide();
    if (packSize(metadata) > attachmentLimit) return toast("Use up to 10 MB per post.");
    if (teamMode)
      for (let f of files) {
        let { error } = await client.storage.from("roc-studio").upload(f.key, f.file, { upsert: false });
        if (error) return toast("Private upload failed. Keep the editor open.");
        metadata.find((m) => m.key === f.key).key = "private:" + f.key;
      }
    else await storeFiles(files);
    const fields = Object.fromEntries(
      [
        "mTitle",
        "mLevel",
        "mStart",
        "mReview",
        "reportText",
        "directiveType",
        "managementTarget",
        "managementAckMode",
        "reportDate",
        ...(!teamMode?["managementAuthorSelect","managementCustomAuthor"]:[]),
      ].map((k) => [k, $(k).value]),
    );
    if (
      await saveStudio("save", {
        id: draftH?.id || uid(),
        version: draftH?.version,
        body: {
          kind: "Communication",
          title: fields.mTitle || fields.reportText.split("\n")[0] || "Untitled",
          fields,
          attachments: metadata,
          audience: all("#audienceList input:checked").map((t) => t.value),
          followUp: $("mRepeat").checked,
        },
      })
    ) {
      Builder.forget();
      drafts.management = "";
      saveIndividualDraft("management", "");
      attachmentDrafts.management = freshDraft();
      $("reportText").value = "";
      busy = false;
      closeModal(true);
      openStudio("Communications");
      toast(teamMode ? "Private draft saved" : "Saved in this browser");
    }
    } catch (err) {
      console.error(err);
      toast("Draft could not be saved. Your editor is still open; review and retry.");
    } finally {
      busy = false;
      modal.inert = false;
    }
  }
  function readDraft(id) {
    let r = studioDocs.find((d) => d.id === id);
    if (!r || !canManage()) return;
    if (r.body.kind === "Communication") {
      openPaste(true);
      draftH = r;
      for (const [k, v] of Object.entries(r.body.fields))
        if (
          [
            "mTitle",
            "mLevel",
            "mStart",
            "mReview",
            "reportText",
            "directiveType",
            "managementTarget",
            "managementAckMode",
            "reportDate",
            ...(!teamMode?["managementAuthorSelect","managementCustomAuthor"]:[]),
          ].includes(k)
        )
          $(k).value = v;
      all("#audienceList input").forEach((c) => (c.checked = r.body.audience.includes(c.value)));
      $("mRepeat").checked = !!r.body.followUp;
      if(!teamMode)$("managementCustomAuthorWrap").hidden=$("managementAuthorSelect").value!=="custom";
      drafts.management=$("reportText").value;saveIndividualDraft("management",drafts.management);
      draft.rows = clone(r.body.attachments);
      draft.steps = draft.rows.some((f) => f.step);
      drawFiles();
      $("stepsToggle").checked = draft.steps;
    } else if (r.body.kind === "Proposal") editConfig(r.body.area, r.body, r);
    else noteEditor(r);
  }
  function detail(x) {
    $("editStatus").innerHTML = options([finished(x) ? "Resolved" : "Open"]);
    $("closeDetail").textContent = finished(x) ? "Reopen" : "Resolve";
    $("saveDetail").textContent = "Update";
    $("detailUpdate").placeholder = finished(x)
      ? "Optional note"
      : "Leave blank to confirm it is still open for another 12 hours.";
    const adv = document.createElement("details");
    adv.innerHTML = "<summary>Priority, references & follow-ups</summary>";
    const el = $("detailBody"),
      note = $("detailUpdate").closest("label");
    for (const e of el.querySelectorAll(":scope>.form-grid,:scope>.inline")) adv.append(e);
    el.insertBefore(adv, note.nextElementSibling);
  }
  bridge.changeReader = changeReader;
  bridge.correctionText = (p) =>
    extraList("correction")
      .filter((c) => c.post === p.id)
      .sort((a, b) => newest(b, a))
      .map((c) => "Addendum · " + stamp(c.modifiedAt) + " · " + c.text)
      .join("\n");
  const corrections = (p) =>
    `<div class="hCorrections">${extraList("correction")
      .filter((c) => c.post === p.id)
      .sort((a, b) => newest(b, a))
      .map((c) =>
        cardH("Addendum · " + stamp(c.modifiedAt), para(c.text) + `<small>${esc(c.modifiedBy)}</small>`),
      )
      .join(
        "",
      )}${canManage() || p.authorId === account?.id ? b("Add correction", "correct", p.id) : ""}</div>`;
  async function correct(id) {
    const text = prompt("Add a dated correction. The submitted report will stay intact.")?.trim();
    if (!text) return;
    if (await persist("correction", { id: "am-" + uid(), post: id, text }, "Addendum")) {
      sheet.close();
      toast("Correction added");
    }
  }
  function preview() {
    try {
      const plan = preparePost(
          draft.rows.map(({ file, ...attrs }, i) => ({ ...attrs, step: draft.steps ? i + 1 : 0 })),true,
        ),
        p = plan.reports[0],
        x = plan.records[0];
      const warnings = manager
        ? []
        : [
            posts.some((z) => z.date === p.date && z.shift === p.shift) &&
              "Another report exists for this shift.",
            ...proposed.map(
              (r) => (r.site === "Unassigned" || r.suggested) && "Check site assignments.",
            ),
            proposed.some((r) => critical(r) && !r.next) &&
              "Review next actions for high priority entries.",
          ];
      displaySheet(
        "Publication preview",
        (manager
          ? cardH(x.title, para(x.summary) + fileLinks(x.attachments), esc([x.site,...x.audience,x.type].join(" · ")) + " · " + level(x) + " · " + (x.ackRequired ? "Acknowledgement required" : "Informational only") + " · Effective " + human(x.effective))
          : `<p>${esc(p.shift)} · ${human(p.date)} · ${esc(person())}</p>` +
            para(unique(warnings).join(" ")) +
            reportBody(p) +
            postMeta(p)) + b("Return to editor", "backPreview"),
      );
    } catch (e) {
      toast(e.message);
    }
  }
  Object.assign(extraOps, {
    preview,
    backPreview: () => sheet.close(),
    saveDraft:async(_,el)=>{
     const label=el.textContent;if(el.disabled)return;
     el.disabled=true;el.textContent="Saving…";
     try{await saveDraft()}finally{el.disabled=false;el.textContent=label}
    },
    readDraft,
    correct,
    template: () => {
      $("reportText").value += ($("reportText").value ? "\n" : "") + configValue("Template").text;
      $("reportText").dispatchEvent(new Event("input", { bubbles: true }));
    },
    tab: (v) => {
      pendingOnly = false;
      tabH = v;
      selectedH = "";
      renderROC();
    },
    pick: (v) => {
      selectedH = v;
      renderROC();
      if ($("comms").offsetWidth < 760) $("rocList").scrollIntoView({ block: "start" });
    },
    linkTask: (id) => {
      const x = item(id);
      taskEditor("", {
        site: labels.includes(x.site) ? x.site : "ROC",
        title: x.title,
        procedure: id,
        standing: true,
      });
    },
    closeMsg: async (id) => {
      let x = item(id),
        note = prompt(
          "Close this communication? Independent follow-ups continue. Optional closing note.",
        );
      if (note === null) return;
      if (
        await edit(
          x,
          {
            withdrawnAt: now(),
            closed: true,
            withdrawalReason: note || "Communication closed.",
            edition: (x.edition || 1) + 1,
          },
          "Closed",
        )
      ) {
        choose(id);
        renderROC();
        toast("Moved to Closed");
      }
    },
    nudge: async (id) => {
      if (await teamWrite("nudge", { id, edition: item(id).edition })) {
        render();
        toast("Reminder sent to pending operators in the hub");
      }
    },
  });
  Object.assign(bridge, { canConfig, prepareUploads });

  const baseAliases = new Map(aliases),
    baseNames = [...directory],
    areas = ["Workspace", "Notifications", "Sites", "Template", "Documentation", "Schedule"],
    areasLabel = {
      Sites: "Sites & aliases",
      Workspace: "Recommended layout",
      Notifications: "Default alerts",
      Template: "Passdown template",
      Documentation: "Documentation guidance",
      Schedule: "Shift coverage",
    };
  let aliasRows = [],
    aliasesVersion = "",
    studioBusy = false,
    filtersH = { day: "", site: "All", shift: "All" },
    cfgEdit,
    reviewed;
  function updateAliases() {
    let changes = configValue("Sites")?.text || "";
    if (changes === aliasesVersion) return;
    aliasesVersion = changes;
    aliasRows = changes
      .split("\n")
      .map((line) => line.split("|").map((v) => v.trim()))
      .filter(([k]) => k);
    aliases.clear();
    for (let [k, v] of baseAliases) aliases.set(k, v);
    let add = [];
    for (let [name, list] of aliasRows) {
      const key = baseAliases.get(normalized(name)) || name;
      for (let a of [name, ...(list || "").split(",")].map((v) => v.trim()))
        if (
          /^[a-z0-9][a-z0-9 ._/-]{0,69}$/i.test(a) &&
          (!aliases.has(normalized(a)) || aliases.get(normalized(a)) === key)
        ) {
          aliases.set(normalized(a), key);
          add.push(a.replaceAll(".", "\\.").replaceAll(" ", "\\s+"));
        }
    }
    directory.splice(
      0,
      directory.length,
      ...unique([...baseNames, ...aliasRows.map(([s]) => aliases.get(normalized(s)))]).sort(),
    );
    labels.splice(0, labels.length, "ROC", ...directory, "Unassigned");
    sitePattern =
      "(?:" +
      [...add.sort((a, b) => b.length - a.length), ...patterns].join("|") +
      ")(?:\\s+BESS)?(?![a-z0-9])";
    grouped = sitePattern + "(?:\\s*(?:,\\s*(?:and\\s+)?|&|/|\\+|\\band\\b)\\s*" + sitePattern + ")*";
    heading = new RegExp("^(" + grouped + ")(?:\\s*[:–—-]\\s*|\\s+|$)", "i");
    clauses = new RegExp("([;|]|[.!?](?=\\s)|,|\\band\\b)\\s*(?=" + grouped + "\\s*[:–—-])", "gi");
  }
  function aliasMatch(s, q) {
    return aliasRows.some(([name, v]) => s === name && v && contains(q, v));
  }
  function siteInfo() {
    if (!started) return;
    let s = selectedSite;
    set(
      "siteRefs",
      aliasRows
        .filter(([name]) => name === s)
        .map(([name, list, info]) => para([list, info].filter(Boolean).join(" · ")))
        .join("") +
        managers()
          .filter(
            (x) =>
              !x.withdrawnAt &&
              isProc(x) &&
              (x.site === s || x.site === "All sites" || x.audience?.includes(s)),
          )
          .map((x) => btn(x.title, "alert", x.id))
          .join(""),
    );
  }
  function findMore(q) {
    return [
      ...extraList("correction")
        .filter((x) => contains(q, x.text))
        .map((x) => ["Correction", x.text, "post-id", x.post]),
      ...managers()
        .filter(
          (x) =>
            contains(
              q,
              JSON.stringify(x.amendments),
              JSON.stringify(x.versions),
              x.effective,
              x.type,
              x.author,
            ) ||
            (isProc(x) && contains(q, x.title, x.summary)),
        )
        .map((x) => [isProc(x) ? "Procedure" : "Version history", x.title, "alert", x.id]),
      ...aliasRows.filter((r) => contains(q, ...r)).map((r) => ["Site reference", r[0], "site", r[0]]),
    ];
  }
  function afterRender() {
    if (!started) return;
    updateAliases();
    siteInfo();
    if (visible("recap")) catchHome();
    if (visible("admin") && canManage()) drawStudio();
    if (visible("history")) timeline();
    set(
      "hConfig",
      areas
        .map((area) => {
          let s = configValue(area);
          return s ? cardH(areasLabel[area], para(s.text || s.preset || s.priority || s.shifts)) : "";
        })
        .join(""),
    );
  }
  function synced(r) {
    lastSync = clock();
    updateAliases();
  }
  function timer() {
    if (!started) return;
    if ($("hMobileState"))
      $("hMobileState").textContent = $("connection").textContent + " · " + $("azTime").textContent;
    if (teamMode && lastSync) {
      $("syncAge").textContent = "Synced " + stamp(lastSync).split(", ").at(-1);
      if (clock() - lastSync > 35000) setStatus("Stale · retrying", true);
    }
    updateAliases();
    if (deckInfo) deckBanner();
  }
  async function openStudio(section = "Communications") {
    if (!canManage()) return;
    studioState = section;
    go("admin");
  }
  const waiting = (x) => roster.filter((o) => !x.acknowledgements?.some((a) => a.userId === o.id));
  function drawStudio() {
    if (!canManage()) return;
    if (!studioLoaded && !studioBusy) {
      studioBusy = true;
      saveStudio().then((ok) => {
        studioBusy = false;
        if (ok) drawStudio();
        else set("hb-admin", para("Could not open the private workspace.") + b("Retry", "reloadStudio"));
      });
    }
    if (!studioLoaded) {
      set("hb-admin", para("Opening Studio…"));
      return;
    }
    const state = studioState,
      menu = [
        "Communications",
        "Team overview",
        "Procedures",
        "Settings",
        "Operational review",
        "Change history",
        ...(account?.role === "admin" ? ["Access"] : []),
      ];
    let docs = studioDocs.filter((r) => !r.body.published),
      html = "";
    const draftsList = (rows) =>
      listH(
        rows,
        (r) =>
          cardH(
            r.body.title || r.body.area || r.body.kind || "Untitled",
            `<small>${esc(r.body.kind)} · v${+r.version} · ${esc(r.by)} · ${stamp(r.at)}</small>`,
            b("Open", "readDraft", r.id),
          ),
        "No private work in progress",
      );
    const notices = managers().filter((x) => !x.withdrawnAt);
    const noticesList = (rows) =>
      listH(rows, (x) =>
        cardH(
          x.title,
          `<small>${esc(x.site)} · ${esc(validity(x))} · v${+x.edition || 1} · ${x.ackRequired ? (teamMode ? waiting(x).length + " pending" : "Acknowledgement required") : "Informational"}</small>`,
          btn("Read", "alert", x.id),
        ),
      );
    if (state === "Communications" || state === "Procedures") {
      html = `<div class="hr">${b(state === "Procedures" ? "New procedure" : "New communication", "composeMgmt", state, "pencil-line", "accent")}${b("Smart publish","smart34")+b("Private note", "note")}${b("Open inbox", "go", "roc")}</div><div class="compareH"><div><h2>${state === "Procedures" ? "Procedures" : "Published"}</h2>${noticesList(notices.filter((x) => state !== "Procedures" || isProc(x)))}</div><div><h2>Drafts &amp; internal reviews</h2><small>${teamMode ? "Visible to leads only" : "Local preview · this browser has no access controls"}</small>${draftsList(docs)}</div></div>`;
    } else if (state === "Settings") {
      html = `<h2>Team settings</h2><div class="hTools">${canConfig() ? areas.map((area) => b(areasLabel[area], "configure", area, "settings")).join("") : ""}${b("Priority rules", "go", "library", "book-open")}${b("Standing responsibilities", "go", "tasks", "list-checks")}</div><h3>Proposals</h3>${draftsList(docs.filter((r) => r.body.kind === "Proposal"))}`;
    } else if (state === "Change history") {
      html = `<h2>Configuration history</h2>${listH(extraList("config").sort(newest), (r) =>
        cardH(
          areasLabel[r.area] + " · v" + r.version,
          para(configSummary(r.settings)) +
            `<small>${esc(r.modifiedBy)} · ${stamp(r.modifiedAt)} · Effective ${human(r.effective)}</small>`,
          (canConfig() ? b("Restore as new version", "restoreConfig", r.id) : "") +
            managers()
              .filter((x) => x.configId === r.id)
              .map((x) => btn(x.title, "alert", x.id))
              .join(""),
        ),
      )}<h3>Recent Studio activity</h3>${listH(audit, (r) => para([stamp(r.at), r.by, r.event, r.id, r.role, r.active === false ? "Access disabled" : ""].filter(Boolean).join(" · ")))}`;
    } else if (state === "Access") {
      html =
        para(
          "Accounts are created in Authentication. Access changes take effect at the next server request.",
        ) +
        members
          .map((u) =>
            cardH(
              u.name,
              para(u.role + " · " + (u.active ? "Active" : "Disabled")),
              u.id !== account.id ? b("Manage access", "access", u.id) : "",
            ),
          )
          .join("");
    } else {
      const { day, site, shift } = filtersH,
        ok = (x) =>
          (site === "All" ||
            site === x.site ||
            x.sites?.includes(site) ||
            x.audience?.includes(site) ||
            x.site === "All sites") &&
          (shift === "All" || !x.shift || x.shift === shift) &&
          (!day || (x.updated || x.date || isoDay(x.due)) === day),
        hot = activeItems().filter(critical).filter(ok),
        tasks = taskRows()
          .filter((t) => openTask(t) && dueAt(t) <= clock())
          .filter(ok),
        messages = notices.filter(ok),
        reports = posts.filter(ok);
      let rec = day || previousShift().date,
        schedule = configValue("Schedule", rec)?.shifts;
      let coverage = ["Day Shift", "Night Shift"]
        .filter((k) => shift === "All" || k === shift)
        .map((k) => {
          let hours = k === "Day Shift" ? 18 : 30,
            ended = Date.parse(rec + "T00:00:00-07:00") + hours * 3600000 <= clock();
          let rows = posts.filter((p) => p.shift === k && p.date === rec);
          return cardH(
            k + " · " + human(rec),
            para(
              rows.length
                ? rows.length + " submitted"
                : !ended
                  ? "Shift not complete"
                  : !(schedule === "Both" || schedule === k)
                    ? "No confirmed expectation"
                    : "Expected · missing",
            ),
            rows.map((p) => btn(p.title, "post-id", p.id)).join(""),
          );
        })
        .join("");
      let pend = messages.filter((x) => x.ackRequired && (!teamMode || waiting(x).length));
      reviewed = { hot, tasks, messages, reports, pend, filtersH };
      html = `<div class="hr filtersH">${field("reviewDay", "Arizona date", day, "date")}${chooser("reviewShift", "Shift", ["All", "Day Shift", "Night Shift"], shift)}${chooser("reviewSite", "Site", ["All", ...labels], site)}${b("Filter", "filter")}${b("Clear", "clearFilter")}${b("Export CSV", "export")}</div><p>Current records filtered by last activity or scheduled due date. Coverage is team-wide.</p>
 <div class="compareH"><div><h2>Critical &amp; urgent · ${hot.length}</h2>${listH(hot, (x) => btn(x.site + " · " + x.summary, "detail", x.id))}<h2>Overdue · ${tasks.length}</h2>${listH(tasks, (t) => btn(t.title, "locate", t.id))}<h2>Shift coverage</h2>${coverage}</div><div><h2>Pending receipts · ${pend.reduce((s, x) => s + waiting(x).length, 0)}</h2>${noticesList(pend)}<h2>Active · ${messages.length} including ${messages.filter(isProc).length} procedures</h2>${noticesList(messages)}<h2>Passdowns · ${reports.length}</h2>${reports.map((p) => btn(p.date + " · " + p.title, "post-id", p.id)).join("")}</div></div>`;
    }
    set("hb-admin", segment(menu, "studioTab", state) + b("Refresh", "reloadStudio") + html);
  }
  function exportReview() {
    const rows = [
      ["Type", "Site", "Record", "Date", "Reference"],
      ...["hot", "tasks", "messages", "reports"].flatMap((k) =>
        reviewed[k].map((x) => [
          k,
          x.site || x.sites?.join(" · "),
          x.title || x.summary,
          x.date || x.due,
          x.logs,
        ]),
      ),
    ];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          rows
            .map((row) =>
              row
                .map(
                  (s) =>
                    '"' +
                    String(s || "")
                      .replace(/^\s*[=+\-@]/, "'$&")
                      .replaceAll('"', '""') +
                    '"',
                )
                .join(","),
            )
            .join("\r\n"),
        ],
        { type: "text/csv;charset=utf-8" },
      ),
    );
    a.download = "Horizon-review.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  function noteEditor(doc) {
    displaySheet(
      "Internal review",
      field("noteTitle", "Title", doc?.body.title) +
        textArea("privateNote", "Lead notes", doc?.body.text) +
        b("Save private note", "privateNote", doc?.id || "", "", "accent"),
    );
  }
  const configSummary = (s) => s.text || s.preset || s.priority || s.shifts || "Cleared";
  function editConfig(area, d, doc) {
    if (!canConfig() || !areas.includes(area)) return;
    cfgEdit = { area, prior: cfgRows(area)[0]?._rev, doc };
    const s = d?.settings || configValue(area) || {},
      mandatory = !["Workspace", "Notifications"].includes(area);
    displaySheet(
      areasLabel[area],
      `<div id="cfgForm">${
        area === "Workspace"
          ? chooser(
              "cfgVal",
              "Suggested preset",
              presetNames.filter((n) => n !== "Personal"),
              s.preset,
            )
          : area === "Notifications"
            ? chooser(
                "cfgVal",
                "Default communication level",
                ["Normal", "Important", "Urgent"],
                s.priority,
              )
            : area === "Schedule"
              ? chooser(
                  "cfgVal",
                  "Reports expected every day",
                  ["Unconfirmed", "Both", "Day Shift", "Night Shift"],
                  s.shifts,
                )
              : textArea(
                  "cfgVal",
                  area === "Sites"
                    ? "One per line · Site | Alias, Alias | Reference"
                    : area === "Template"
                      ? "Text offered in the passdown editor"
                      : "Guidance shown when writing a passdown",
                  s.text,
                  7,
                )
      }
 ${field("cfgWhen", "Effective date in Arizona", d?.effective || localDate(), "date")}
 ${chk("cfgNotify", "Notify operators", mandatory || !!d?.notice)}${textArea("cfgText", "Linked communication", d?.notice || "")}${chooser("cfgLevel", "Alert", ["Normal", "Important", "Urgent"], d?.priority || "Important")}${chk("cfgAck", "Require acknowledgement", d?.ackRequired ?? mandatory)}
 <div class="hr">${b("Save proposal", "proposal")}${b("Preview", "configPreview", "", "", "accent")}</div></div><div id="cfgPreview"></div>`,
    );
    $("cfgNotify").disabled = mandatory;
  }
  function proposal() {
    const area = cfgEdit.area,
      value = $("cfgVal").value.trim();
    if (area === "Sites" && value) {
      const known = new Map(baseAliases);
      for (const line of value.split("\n")) {
        const [k, v] = line.split("|").map((s) => s.trim());
        for (const term of [k, ...(v ? v.split(",") : [])].map((s) => s.trim())) {
          if (
            !/^[a-z0-9][a-z0-9 ._/-]{0,69}$/i.test(term) ||
            (known.has(normalized(term)) && known.get(normalized(term)) !== k)
          ) {
            $("sheetHeading").textContent = "Check site or conflicting alias · " + term;
            return;
          }
          known.set(normalized(term), k);
        }
      }
    }
    return {
      area,
      settings: {
        [{ Workspace: "preset", Notifications: "priority", Schedule: "shifts" }[area] || "text"]: value,
      },
      effective: $("cfgWhen").value || localDate(),
      notice: $("cfgNotify").checked ? $("cfgText").value.trim() : "",
      ackRequired: $("cfgAck").checked,
      priority: $("cfgLevel").value,
    };
  }
  async function applyConfig() {
    const p = cfgEdit.preview;
    if (!p || !canConfig()) return;
    const id = "config-" + uid(),
      last = cfgRows(p.area)[0],
      v = (+last?.version || 0) + 1;
    if (last?._rev !== cfgEdit.prior) return toast("Configuration changed. Reopen the editor.");
    let ok;
    if (teamMode) ok = await teamWrite("config", { id, ...p, prior: cfgEdit.prior });
    else {
      const oldData = data,
        prev = p.notice
          ? {
              id: "linked-" + id,
              configId: id,
              managementUpdate: true,
              site: "ROC",
              type: "Announcement",
              title: p.area + " update · v" + v,
              summary: p.notice,
              submittedBy: person(),
              date: localDate(),
              createdAt: now(),
              edition: 1,
              ackRequired: p.ackRequired,
              priority: p.priority,
              effective: p.effective,
              thread: [],
              history: [],
              attachments: [],
              acknowledgements: [],
            }
          : null;
      if (prev && !commit([prev, ...data])) return;
      ok = await persist("config", { ...p, notice: undefined, id, version: v }, "Applied");
      if (!ok && prev) commit(oldData);
    }
    if (ok) {
      sheet.close();
      updateAliases();
      studioState = "Change history";
      studioLoaded = false;
      render();
      toast("Applied · effective " + human(p.effective));
    }
  }
  async function applyRules(kind, obj, event, note) {
    if (!canConfig()) return false;
    const row = obj.items.find((v, i) => JSON.stringify(v) !== JSON.stringify(rules()[i]));
    if (
      !confirm(
        "Preview · " +
          note +
          "\n" +
          (row?.text || "") +
          "\n" +
          (row?.enabled ? "This rule will affect suggestions. " : "") +
          "Apply this change?",
      )
    )
      return false;
    const required = row?.enabled || rules().some((v, i) => v.enabled && !obj.items[i]?.enabled);
    let notice = required ? prompt("Enter the required operator communication.", note)?.trim() : "";
    if (required && !notice) return false;
    const ok = await persist("rules", { ...obj, notice }, event, note);
    if (ok && notice && !teamMode) {
      const x = {
        id: uid(),
        title: "Priority rules updated",
        site: "ROC",
        type: "Announcement",
        priority: "Important",
        edition: 1,
        summary: notice,
        submittedBy: person(),
        createdAt: now(),
        date: localDate(),
        ackRequired: true,
        managementUpdate: true,
        attachments: [],
        thread: [],
        history: [],
        acknowledgements: [],
      };
      if (!commit([x, ...data])) return false;
      render();
    }
    return ok;
  }
  Object.assign(bridge, { findMore, aliasMatch, siteInfo, applyRules, timer });
  Object.assign(extraOps, {
    smart34:()=>{if(canManage())$("smartOpen").click()},
    studioTab: (v) => {
      studioState = v;
      drawStudio();
    },
    reloadStudio: () => {
      studioLoaded = false;
      drawStudio();
    },
    note: () => noteEditor(),
    configure: (v) => editConfig(v),
    restoreConfig: (id) => {
      let x = extras.get(id);
      editConfig(x.area, { settings: x.settings });
    },
    privateNote: async (id) => {
      let r = studioDocs.find((x) => x.id === id);
      if (
        await saveStudio("save", {
          id: id || uid(),
          version: r?.version,
          body: { kind: "Internal note", title: $("noteTitle").value, text: $("privateNote").value },
        })
      ) {
        sheet.close();
        drawStudio();
      }
    },
    composeMgmt: (v) => {
      openPaste(true);
      if (v === "Procedures") {
        $("directiveType").value = "Procedure";
        $("mMore").open = true;
      }
    },
    filter: () => {
      filtersH = {
        day: $("reviewDay").value,
        site: $("reviewSite").value,
        shift: $("reviewShift").value,
      };
      drawStudio();
    },
    clearFilter: () => {
      filtersH = { day: "", site: "All", shift: "All" };
      drawStudio();
    },
    export: exportReview,
    proposal: async () => {
      const p = proposal();
      if (!p) return;
      const doc = cfgEdit.doc;
      if (
        await saveStudio("save", {
          id: doc?.id || uid(),
          version: doc?.version,
          body: { ...p, kind: "Proposal" },
        })
      ) {
        sheet.close();
        drawStudio();
      }
    },
    configPreview: () => {
      let p = proposal();
      if (!p) return;
      if ($("cfgNotify").checked && !p.notice) {
        $("sheetHeading").textContent = "Enter the operator communication";
        $("cfgText").focus();
        return;
      }
      cfgEdit.preview = p;
      $("cfgForm").hidden = true;
      $("cfgPreview").innerHTML = cardH(
        "Effective " + human(p.effective),
        para(configSummary(p.settings)) +
          para(p.notice || "Quiet change") +
          para(p.notice ? p.priority + (p.ackRequired ? " · acknowledgement required" : "") : "") +
          b("Back", "configBack") +
          b(p.notice ? "Apply and notify" : "Apply", "applyConfig", "", "", "accent"),
      );
    },
    configBack: () => {
      $("cfgForm").hidden = false;
      $("cfgPreview").innerHTML = "";
    },
    applyConfig,
    siteDraft: (s) => appendPad(s + ": "),
    access: (id) => {
      let u = members.find((u) => u.id === id);
      displaySheet(
        u.name,
        chooser("accessRole", "Role", ["operator", "supervisor", "manager", "admin"], u.role) +
          chk("accessEnabled", "Active", u.active) +
          b("Apply access", "setAccess", id),
      );
    },
    setAccess: async (id) => {
      if (
        confirm("Apply access changes for this team member?") &&
        (await saveStudio("access", {
          id,
          role: $("accessRole").value,
          active: $("accessEnabled").checked,
        }))
      ) {
        sheet.close();
        drawStudio();
        syncTeam();
      }
    },
  });

  bridge.snapshot = () => clone(layoutH);
  bridge.loadPreset = (l) => {
    if (l) {
      layoutH = repair(l);
      setting(key(), layoutH);
    }
  };
  bridge.expected = (previous, tracking) => {
    const schedule = configValue("Schedule", previous.date)?.shifts;
    return schedule ? schedule === "Both" || schedule === previous.shift : tracking;
  };

  // Unified alerts. Acknowledgement always goes through the record operation.
  let audioContext,
    lastSound = 0,
    activeToast,
    hideToast,
    deckInfo = null;
  function sound(level, preview = false) {
    let volume = readSetting("sound", 0);
    if (!volume || (!preview && clock() - lastSound < 2400)) return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      audioContext.resume().catch(() => {});
      if (audioContext.state === "suspended" && preview) toast("Check audio permissions and volume.");
      const start = audioContext.currentTime;
      for (let i = 0; i < (level === "Urgent" ? 2 : 1); i++) {
        const osc = audioContext.createOscillator(),
          g = audioContext.createGain(),
          at = start + i * 0.21;
        osc.frequency.value = level === "Urgent" ? 820 : 570;
        g.gain.setValueAtTime(0.001, at);
        g.gain.linearRampToValueAtTime(volume * 0.0018, at + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, at + 0.36);
        osc.connect(g);
        g.connect(audioContext.destination);
        osc.start(at);
        osc.stop(at + 0.4);
      }
      lastSound = clock();
    } catch {
      if (preview) toast("Audio unavailable. Visual alerts remain enabled.");
    }
  }
  function alertSettings() {
    return `<h3>Alert sound</h3><label>Volume · 0 mutes sound<input id="hVolume" type="range" min="0" max="100" value="${+readSetting("sound", 0)}"></label>${b("Preview important", "sound", "Important")}${b("Preview urgent", "sound", "Urgent")}<p>Optional desktop alerts are in the bell while Horizon is open.</p>`;
  }
  function bindSound() {
    $("hVolume").oninput = (e) => setting("sound", +e.target.value);
  }
  const ackKey = (x) =>
      alertKey(x) + (pending(x) && x.reminderTo?.includes(account?.id) ? x.reminded || "" : ""),
    alertRank = (x) => ({ Normal: 2, Important: 1, Urgent: 0 })[level(x)],
    pendingAlerts = () =>
      managers()
        .filter((x) => pending(x) || unreadInfo(x))
        .sort((a, b) => alertRank(a) - alertRank(b)),
    seenKey = (x) => sessionKey() + "-visual-" + ackKey(x),
    postRead = (p) =>
      readSetting("seen-" + p.id, false) ||
      !!extras.get(receiptKey(p)) ||
      !!(teamMode ? p.authorId === account?.id : p.submittedBy === person());
  function alerts(targets, reminder) {
    if (!started) return;
    if (deckInfo) deckBanner();
    const sorted = targets.slice().sort((a, b) => alertRank(a) - alertRank(b));
    const loud = sorted.find(
      (x) =>
        level(x) !== "Normal" &&
        (!pref(seenKey(x)) || (level(x) === "Urgent" && +pref(seenKey(x)) < clock() - 900000)),
    );
    if (loud && activeToast !== ackKey(loud)) {
      const x = loud,
        k = ackKey(x);
      activeToast = k;
      clearTimeout(hideToast);
      const urgent = level(x) === "Urgent";
      set(
        "hFloat",
        `<small>${level(x)} · ${esc(x.lastActor || x.submittedBy)} · ${stamp(x.reminded || x.modifiedAt || x.createdAt)}</small><h3>${esc(x.title)}</h3><p>${esc((x.withdrawalReason || x.summary || "").slice(0, 150))}${x.summary.length > 150 ? "…" : ""}</p>${pending(x) ? "<small>Acknowledgement required</small>" : ""}<div class="hr">${b("Review", "reviewAlert", x.id, "", "accent")}${b("Later", "later", x.id)}</div>`,
      );
      $("hFloat").classList.toggle("hotH", urgent);
      notifyOnce(k, () => {
        desktop(k, "ROC · " + level(x), "A management communication is ready for review.", () =>
          openAlert(x.id),
        );
        sound(level(x));
      });
      if (!urgent) hideToast = setTimeout(() => dismiss(x), 9000);
    } else if (!loud && activeToast) {
      activeToast = null;
      set("hFloat", "");
    }
    const urgent = sorted.find((x) => level(x) === "Urgent");
    $("ackNotice").classList.toggle("hotH", !!urgent);
    if (urgent) {
      $("ackNotice").classList.remove("hidden");
      $("ackNotice").dataset.alert = urgent.id;
      $("ackNotice").textContent = "Urgent · " + urgent.title + " · Review";
    }
    let unread = posts.filter((p) => !postRead(p) && (!teamMode || p.authorId !== account.id));
    if (unread.length) {
      let c = $("notificationCount");
      c.textContent = Number(c.textContent) + unread.length;
      c.classList.remove("hidden");
      $("notificationButton").setAttribute("aria-label", c.textContent + " outstanding alerts");
    }
    set(
      "hRecent",
      `<details><summary>Passdowns · ${unread.length} unread</summary>${b("Mark passdown alerts read", "clearPosts")}${posts
        .slice(0, 30)
        .map((p) => b((postRead(p) ? "" : "• ") + p.date + " · " + p.shift, "alertPost", p.id))
        .join("")}</details><details><summary>Management history</summary>${managers()
        .slice(0, 30)
        .map((x) => b(x.title + " · " + validity(x), "reviewAlert", x.id))
        .join("")}</details>`,
    );
    if (reminder) {
      let quiet = pref(sessionKey() + "turnDismiss") === reminder.key;
      $("shiftReminder").hidden = quiet;
      set(
        "hLater",
        quiet
          ? b("Turnover due", "turn", "", "alarm-clock")
          : b("Continue working", "laterTurn", reminder.key),
      );
    } else set("hLater", "");
    const rec = lastReviewed();
    set(
      "contextH",
      rec &&
        daysBetween(rec, localDate()) >= 2 &&
        pref(sessionKey() + "-invite") !== rec &&
        page === "overview" &&
        !route
        ? b("Catch up since " + human(rec), "go", "recap", "history") +
            ib("Dismiss", "hideInvite", rec, "x")
        : "",
    );
  }
  function notifyOnce(k, fn) {
    const key = sessionKey() + "-chime-" + k;
    const send = () => {
      if (!pref(key)) {
        setPref(key, "1");
        fn();
      }
    };
    if (navigator.locks?.request) navigator.locks.request(key, send);
    else send();
  }
  function dismiss(x) {
    if (!x) return;
    setPref(seenKey(x), String(clock()));
    clearTimeout(hideToast);
    activeToast = null;
    set("hFloat", "");
    drawAlerts();
  }
  Object.assign(extraOps, {
    later: (id) => dismiss(item(id)),
    reviewAlert: (id) => {
      if (modalOpen()) return toast("Finish the current edit first.");
      sheet.close();
      dismiss(item(id));
      openAlert(id);
    },
    sound: (v) => {
      if (!+readSetting("sound", 0)) return toast("Raise volume to test the chime.");
      sound(v, true);
    },
    clearPosts: () => {
      posts.forEach((p) => setting("seen-" + p.id, true));
      drawAlerts();
    },
    alertPost: (id) => {
      setting("seen-" + id, true);
      drawAlerts();
      postView(id);
    },
    laterTurn: (k) => {
      setPref(sessionKey() + "turnDismiss", k);
      drawAlerts();
    },
    hideInvite: (v) => {
      setPref(sessionKey() + "-invite", v);
      drawAlerts();
    },
  });

  // Shift chronology. Keep source reports separate from live status.
  const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000),
    lastReviewed = () =>
      posts.filter((p) => extras.has(receiptKey(p))).sort((a, b) => b.date.localeCompare(a.date))[0]
        ?.date,
    dateWindow = (from, to) => {
      let out = [];
      for (let d = from; d <= to; d = inc(d, 1)) out.push(d);
      return out;
    },
    period = (from, to, day) => day >= from && day <= to,
    sourceLink = (p) =>
      b(
        p.date + " · " + p.shift + " · " + (p.submittedBy || "Operator"),
        "source",
        p.id,
        "clipboard-list",
      ),
    msgLink = (x) => b("Review communication", "openMsg", x.id, "megaphone"),
    docHtml = (x) =>
      cardH(
        x.title,
        `<small>${esc(x.site)} · ${esc(x.submittedBy)} · ${esc(validity(x))} · v${+x.edition || 1} · ${stamp(x.modifiedAt || x.createdAt)} ${pending(x) ? " · Acknowledgement pending" : ""}</small>` +
          para(x.summary) +
          para(x.action) +
          fileLinks(x.attachments),
        msgLink(x),
      ),
    issueHtml = (x) =>
      cardH(
        x.site + " · " + x.priority,
        para(x.summary) + para([x.next, x.logs].filter(Boolean).join(" · ")),
        b("Open issue", "openIssue", x.id),
      ),
    taskHtml = (t) =>
      cardH(
        t.title,
        para(
          [t.site, ownerName(t.owner), stamp(t.due) + " AZ", t.info, t.logs].filter(Boolean).join(" · "),
        ),
        b("View follow-up", "openTask", t.id),
      ),
    histHtml = (p) => reportBody(p) + postMeta(p) + pastActions(p) + addenda(p),
    addenda = (p) =>
      extraList("correction")
        .filter((x) => x.post === p.id)
        .map((x) => cardH("Addendum · " + stamp(x.modifiedAt), para(x.text)))
        .join("");
  function timeline() {
    const q = $("historySearch").value,
      site = $("historySite").value;
    const events = [
      ...managers().flatMap((x) =>
        [...(x.versions || x.amendments || []), x].map((m, i) => ({
          site: x.site,
          title: m.title || x.title,
          summary: m.summary,
          at: m.modifiedAt || m.amendedAt || m.createdAt || m.at,
          body: btn((m.title || x.title) + " · v" + (m.edition || i + 1), "alert", x.id),
        })),
      ),
      ...taskRows().flatMap((t) =>
        (t.history || [])
          .filter((h) => h.event === "Completed")
          .map((h) => ({
            site: t.site,
            title: t.title,
            at: h.at,
            body: btn(t.title + " · Completed by " + h.by, "locate", t.id),
          })),
      ),
    ];
    set(
      "hTimeline",
      listH(
        events
          .filter((e) => (!site || site === e.site) && contains(q, e.title, e.site, e.summary, e.at))
          .sort((a, b) => String(b.at).localeCompare(a.at)),
        (e) => `<div class="hr">${e.body}<small>${esc(stamp(e.at) || e.at)}</small></div>`,
      ),
    );
  }
  let catchDays = 7,
    customDates,
    cacheDeck = null,
    mirror,
    voiceIndex = 0,
    readingVoice,
    voicePaused = false,
    mediaTimer,
    mirrorDoc;
  function catchHome() {
    const last = lastReviewed(),
      today = localDate(),
      resume = readSetting("recap"),
      done = readSetting("recapFinished");
    let from = customDates?.from || last || inc(today, -6),
      to = customDates?.to || today;
    set(
      "hb-recap",
      `<div class="recapIntro"><small>SHIFT HISTORY · ARIZONA</small><h1>Catch Up</h1>
 ${last ? para("Last reviewed shift · " + human(last)) : para("Choose the days you want to catch up on.")}
 <div class="hr">${[2, 3, 4, 7, 14].map((n) => b(n + " days", "period", n, "", inc(to, 1 - n) === from ? "selected" : "")).join("")}${last ? b("Since review", "period", 0) : ""}</div><div class="hr">${field("catchStart", "From", from, "date")}${field("catchEnd", "Through", to, "date")}</div>
 <div class="hr">${b("Start Catch Up", "recap", "", "play", "accent")}${b("Quick Read", "recap", "quick", "book-open")}${resume ? b("Resume · " + human(resume.from), "resume") : ""}${done ? b("Replay last period", "replay") : ""}</div>
 <p>Based on submitted reports and recorded changes. Reading this recap leaves acknowledgements, report reviews and open issues unchanged.</p></div>`,
    );
  }
  function recapSlides(r) {
    const { from, to, cut } = r,
      within = (d) => period(from, to, d),
      session = posts
        .filter((p) => within(p.date) && (!p.createdAt || p.createdAt <= cut))
        .sort((a, b) => a.date.localeCompare(b.date) || a.shift.localeCompare(b.shift) || newest(b, a)),
      groups = new Map(),
      warnings = [],
      scheduleGaps = [],
      days = dateWindow(from, to),
      src = new Map(),
      active = activeItems().sort((a, b) => rankOf(a.priority) - rankOf(b.priority)),
      out = [];
    const add = (title, body, sub = "") => {
      if (body) out.push({ title, body, sub });
    };
    for (const p of session) {
      const k = p.date + p.shift;
      if (!src.has(k)) src.set(k, []);
      src.get(k).push(p);
      for (const row of approvedRows(p))
        if (row.issue) {
          if (!groups.has(row.issue)) groups.set(row.issue, []);
          groups.get(row.issue).push({ row, p });
        }
    }
    for (const day of days)
      for (const s of ["Day Shift", "Night Shift"]) {
        const end = Date.parse(day + "T00:00:00-07:00") + (s === "Day Shift" ? 18 : 30) * 3600000;
        if (end > Date.parse(cut) || src.has(day + s)) continue;
        let requirement = configValue("Schedule", day)?.shifts;
        (requirement === "Both" || requirement === s ? warnings : scheduleGaps).push(
          human(day) + " · " + s,
        );
      }
    const gaps = (arr, msg) =>
      arr.length
        ? `<details class="recapWarn"><summary>${msg} · ${arr.length}</summary>${para(arr.join("\n"))}</details>`
        : "";
    add(
      "Welcome back.",
      para(human(from) + " – " + human(to)) +
        para(
          session.length +
            " reports · " +
            src.size +
            " distinct shifts · " +
            days.length +
            " calendar days",
        ) +
        gaps(warnings, "Missing expected passdowns") +
        gaps(scheduleGaps, "No report on file · expectation unconfirmed") +
        `<small>Only completed shift windows are checked. A gap tells us nothing about site conditions. Status marked “now” reflects the latest sync when this recap opened.</small>`,
      "Your shift recap",
    );
    const hot = active.filter(critical);
    add(
      "What matters now",
      hot.map(issueHtml).join("") || para("No open critical or urgent records in this copy."),
      "Current · includes older open items",
    );
    const seen = new Map();
    const chrono = session
      .map((p) => {
        const rows = approvedRows(p),
          parts = rows.filter((x) => {
            if (!x.issue) return true;
            let sig = JSON.stringify([x.summary, x.site, x.next, x.logs, x.priority]);
            if (seen.get(x.issue) === sig) return false;
            seen.set(x.issue, sig);
            return true;
          });
        return cardH(
          p.date + " · " + p.shift,
          `<small>${esc(p.submittedBy)} · ${stamp(p.createdAt)}</small>` +
            (rows.length
              ? parts.map(publishedLine).join("") || para("Repeated entries · see source")
              : reportBody(p)) +
            addenda(p),
          sourceLink(p),
        );
      })
      .join("");
    add("While you were away", chrono, "In shift order · unchanged linked entries grouped");
    let highlights = [];
    for (const [id, a] of groups) {
      const x = item(id),
        first = a[0],
        last = a.at(-1),
        parts = a.filter(
          (v, i) =>
            !i ||
            ["summary", "next", "logs", "priority", "site"].some((k) => v.row[k] !== a[i - 1].row[k]),
        );
      highlights.push(
        cardH(
          first.row.site +
            " · " +
            (x ? (finished(x) ? "Resolved now" : "Open now") : "Current status unavailable"),
          parts
            .map(
              ({ row, p }) =>
                `<small>${stamp(p.createdAt)} · ${esc(p.shift)}</small>` + publishedLine(row),
            )
            .join("") +
            (x ? para("Latest · " + x.summary + " " + (x.logs || "")) : "") +
            sourceLink(first.p) +
            (last.p !== first.p ? sourceLink(last.p) : ""),
          x ? b("Current details", "openIssue", id) : "",
        ),
      );
    }
    let history = data
      .filter((x) => !isManagement(x))
      .flatMap((x) =>
        (x.events || [])
          .filter((e) => e.at && e.at <= cut && within(isoDay(e.at)))
          .map((e) => ({ x, e })),
      )
      .sort((a, b) => a.e.at.localeCompare(b.e.at));
    const updates = history.filter(
      ({ e, x }) =>
        !finished(e) &&
        !groups.get(x.id)?.some((v) => e.event?.includes(v.row.summary) && v.row.summary === e.summary),
    );
    add(
      "Site progression",
      highlights.join("") +
        updates
          .map(({ e, x }) =>
            cardH(
              (e.site || x.site) + " · " + stamp(e.at),
              para(e.event),
              b("Current details", "openIssue", x.id),
            ),
          )
          .join("") +
        active
          .filter((x) => !groups.has(x.id) && !critical(x))
          .map(issueHtml)
          .join(""),
      "Only stable issue IDs are combined. Unlinked notes remain with their report.",
    );
    const closed = history.filter(({ e }) => finished(e));
    add(
      "Resolutions",
      closed
        .map(({ e, x }) =>
          cardH(
            (e.site || x.site) + " · " + stamp(e.at),
            para(e.event),
            b(finished(x) ? "Resolved now" : "Reopened since", "openIssue", x.id),
          ),
        )
        .join("") +
        data
          .filter(
            (x) =>
              !isManagement(x) &&
              finished(x) &&
              x.resolvedAt &&
              x.resolvedAt <= cut &&
              within(isoDay(x.resolvedAt)) &&
              !closed.some((v) => v.x.id === x.id),
          )
          .map((x) => cardH(x.site, para(x.history.at(-1)), b("History", "openIssue", x.id)))
          .join(""),
      "Historical events · check current status",
    );
    const comm = managers().filter(
      (x) =>
        !x.withdrawnAt ||
        within(String(x.updated || x.date)) ||
        (x.versions || []).some((v) => within(v.updated || v.date)),
    );
    add(
      "Management",
      comm
        .map(
          (x) =>
            (x.withdrawnAt
              ? cardH(x.title, para(validity(x) + " · " + (x.withdrawalReason || "")), msgLink(x))
              : docHtml(x)) +
            ((x.versions || []).length
              ? `<details><summary>Earlier versions</summary>${x.versions.map((v) => cardH(v.title, para(v.summary))).join("")}</details>`
              : ""),
        )
        .join(""),
      "Current instructions and recorded changes",
    );
    add(
      "Incoming responsibilities",
      taskRows()
        .filter((t) => openTask(t) && mine(t))
        .sort((a, b) => dueAt(a) - dueAt(b))
        .map(taskHtml)
        .join(""),
      "Check the next due time",
    );
    add(
      "Ready for turnover?",
      para(
        "Return to the passdown for the latest information. Complete required acknowledgements separately.",
      ) + b("Finish & return to Passdown", "finishRecap", "", "", "accent"),
    );
    return out;
  }
  function digest() {
    return JSON.stringify([
      posts.map((x) => x.id),
      data.map((x) => [x.id, x._rev || x.modifiedAt || x.createdAt]),
      [...extras.values()]
        .filter((x) => ["config", "task", "correction"].includes(x.kind))
        .map((x) => x._rev),
    ]);
  }
  function openRecap(mode, saved) {
    const r = saved || {
      from: $("catchStart").value,
      to: $("catchEnd").value,
      cut: now(),
      i: 0,
      continuous: mode === "quick",
    };
    if (!r.from || !r.to || r.from > r.to || r.to > localDate() || +r.from.slice(0, 4) < 1900)
      return toast("Use a valid period through today.");
    const frozen = cacheDeck && cacheDeck.cut === r.cut ? cacheDeck : null;
    const slides = frozen?.slides || recapSlides(r);
    if (saved && !frozen)
      slides[0].body += para(
        "Resumed period. The report cutoff is retained. Live issues, responsibilities and instructions reflect this session.",
      );
    const meta = {
      ...r,
      kind: "recap",
      slides,
      baseline: frozen?.baseline || digest(),
      i: Math.min(r.i, slides.length - 1),
    };
    cacheDeck = meta;
    openDeck(meta);
  }
  async function outgoing() {
    const ctx = shiftContext(),
      room = roomOf(ctx);
    if (pad?.room === room && pad.loaded && !pad.published)
      return {
        rich: pad.ui.json(),
        text: pad.ui.text(),
        attachments: pad.ui.files.toArray(),
        unsaved: pad.queue.length || pad.offline,
      };
    if (!window.readVersion) return null;
    let edits = [];
    if (teamMode) {
      const r = await client
        .rpc("roc_pad", { room, after_seq: 0, tabid: tab, cursor_value: "", change_id: null, patch: "" })
        .abortSignal(AbortSignal.timeout(9000));
      if (r.error) throw r.error;
      if (r.data.published) return null;
      edits = r.data.edits;
    } else {
      if (posts.some((p) => p.room === room)) return null;
      edits = Object.keys(localStorage)
        .filter((k) => k.startsWith("roc-pad3-" + room + ":"))
        .map((k) => JSON.parse(localStorage.getItem(k)));
    }
    if (!edits.length) return null;
    const d = window.readVersion(edits),
      tmp = document.createElement("div");
    tmp.innerHTML = window.richText(d.json);
    return { rich: d.json, text: tmp.innerText || tmp.textContent, attachments: d.files };
  }
  async function deck(kind = "turn", target) {
    let slides = [],
      push = (title, body, sub) => {
        if (body) slides.push({ title, body, sub });
      },
      ctx = shiftContext(),
      p = briefing;
    if (kind === "history") {
      const source = posts.filter((x) =>
        target
          ? x.id === target
          : (historyMode !== "calendar" || x.date === selectedDay) &&
            matchesPost(x, $("historySearch").value, $("historySite").value),
      );
      if (!target && source.length > 1) {
        displaySheet(
          "Choose a passdown",
          source
            .map((x) =>
              b(
                x.date + " · " + x.shift + " · " + x.title + " · " + stamp(x.createdAt),
                "choosePresentation",
                x.id,
              ),
            )
            .join(""),
        );
        return;
      }
      p = source[0];
      if (!p) return toast("No matching passdown. Choose a day with a report.");
    }
    if (kind === "turn") {
      let live;
      try {
        live = await outgoing();
      } catch {
        push(
          "Shared draft unavailable",
          para("Check the connection and confirm any unsubmitted changes."),
        );
      }
      const hot = activeItems()
        .filter(critical)
        .sort((a, b) => rankOf(a.priority) - rankOf(b.priority));
      push("Critical & urgent", hot.map(issueHtml).join(""), "Open now");
      if (live && (live.text.trim() || live.attachments.length))
        push(
          "Unsubmitted · Live Draft",
          reportBody(live),
          ctx.date + " · " + ctx.shift + (live.unsaved ? " · local changes pending" : ""),
        );
      if (drafts.operator?.trim())
        push(
          "Unsubmitted · personal notes",
          para(drafts.operator),
          "Check the shift before relying on these notes",
        );
      if (!p || p.date !== ctx.date || p.shift !== ctx.shift)
        push(
          "Awaiting this shift",
          para("No submission on file for " + ctx.shift + " · " + human(ctx.date) + "."),
          p ? "Previous report follows" : "No earlier report available",
        );
    }
    if (["history", "turn", "overview"].includes(kind) && p) {
      const meta = "Submitted · " + p.date + " · " + p.shift + " · " + (p.submittedBy || "Operator"),
        rows = approvedRows(p);
      if (rows.length) {
        let chunks = [];
        for (let r of rows) {
          if (chunks.at(-1)?.site !== r.site) chunks.push({ site: r.site, html: "" });
          chunks.at(-1).html += publishedLine(r);
        }
        chunks.forEach((r, i) =>
          push(
            r.site,
            r.html +
              (i === chunks.length - 1 ? fileLinks(p.attachments) + postMeta(p) + addenda(p) : "") +
              sourceLink(p),
            meta,
          ),
        );
      } else {
        // Keep raw paragraphs intact. Only break at an explicit directory heading.
        const node = document.createElement("template");
        node.innerHTML = reportBody(p);
        let groups = [];
        const body = node.content.querySelector(".report");
        if (body && !body.matches(".rich"))
          for (let line of body.children) {
            const tag = line.querySelector(":scope > b")?.textContent?.replace(/:$/, "");
            const begin = tag && mentions(tag).length;
            if (!groups.length || begin) groups.push({ title: begin ? tag : p.title, html: "" });
            groups.at(-1).html += line.outerHTML;
          }
        if (groups.length < 2) push(p.title, histHtml(p) + sourceLink(p), meta);
        else
          groups.forEach((g, i) =>
            push(
              g.title,
              '<div class="report">' +
                g.html +
                "</div>" +
                (i === groups.length - 1 ? fileLinks(p.attachments) + postMeta(p) + addenda(p) : "") +
                sourceLink(p),
              meta,
            ),
          );
      }
    }
    if (kind === "roc" || kind === "notices") {
      let x = kind === "roc" && item(selectedH);
      for (let m of x ? [x] : managers().filter((x) => !x.withdrawnAt))
        push(
          m.title,
          m.withdrawnAt ? para(validity(m) + " · " + m.withdrawalReason) : docHtml(m),
          "Management",
        );
    }
    if (kind === "turn") {
      push(
        "Management",
        managers()
          .filter((x) => !x.withdrawnAt)
          .map(docHtml)
          .join(""),
        "Active communications",
      );
      push(
        "Outstanding follow-ups",
        taskRows()
          .filter((t) => openTask(t) && mine(t))
          .sort((a, b) => dueAt(a) - dueAt(b))
          .map(taskHtml)
          .join(""),
        "Assigned to you or your shift",
      );
    }
    if (kind === "library")
      for (let rule of rules())
        push(
          rule.phrase,
          para([rule.site, rule.text, rule.priority, rule.exception].join("\n")),
          "Reference",
        );
    if (!slides.length)
      push(panels[kind] || "Turnover", para("Nothing available to present in this view."));
    openDeck({ kind, slides, i: 0, continuous: false, baseline: digest() });
  }
  function openDeck(d) {
    deckInfo = d;
    const el = $("deckH");
    stopSpeech();
    el.innerHTML = `<div class="deckTools hr"><b>${d.kind === "recap" ? "Catch Up" : d.kind === "turn" ? "Turnover" : panels[d.kind]}</b>${b("Quick Read", "continuous")}<select id="deckSize" aria-label="Reading size">${options(["Standard", "Large", "XL"], readSetting("deckSize", "Large"))}</select>${b("Play", "speak", "", "audio-lines")}${b("Stop", "stop")}${ib("Full screen", "full", "", "maximize-2")}${b("Second screen", "mirror")}${ib("Return", "endDeck", "", "x")}</div><div id="deckAlert"></div><div id="deckText" tabindex="0"></div><div class="hr" id="deckFoot">${b("Previous", "prev")}<div id="markers"></div>${b("Next", "next", "", "", "accent")}</div>`;
    el.onclose = () => {
      if (document.fullscreenElement && el.dataset.owned) document.exitFullscreen().catch(() => {});
      delete el.dataset.owned;
      stopDeck();
      mirror?.close();
      mirror = null;
      clearInterval(mediaTimer);
      deckInfo = null;
      if (visible("recap")) catchHome();
    };
    $("deckSize").onchange = () => {
      setting("deckSize", $("deckSize").value);
      applyDeckSize();
    };
    if (!el.open) el.showModal();
    drawDeck();
  }
  function applyDeckSize() {
    $("deckH").style.setProperty("--large", [23, 27, 32][$("deckSize").selectedIndex] + "px");
    syncMirror();
  }
  function deckBanner() {
    if (!deckInfo || !$("deckAlert")) return;
    const u = pendingAlerts().filter((x) => pending(x) || level(x) === "Urgent"),
      hot = activeItems().filter(critical);
    set(
      "deckAlert",
      (digest() !== deckInfo.baseline ? b("New activity · reopen for latest", "endDeck") : "") +
        (u.length ? b(u.length + " management to review", "openMsg", u[0].id) : "") +
        (hot.length ? b(hot.length + " open priorities", "openIssue", hot[0].id) : "") +
        (!$("offlineNotice").hidden ? " · Offline or stale" : ""),
    );
  }
  function progressDeck() {
    let { kind, i, from, to, cut, continuous } = deckInfo;
    if (kind === "recap") setting("recap", { i, from, to, cut, continuous });
  }
  function drawDeck() {
    stopDeck();
    const d = deckInfo,
      content = $("deckText");
    let part = (s, i) =>
      `<section class="chapter" data-chapter="${i}"><small>${esc(s.sub || "")} · ${i + 1} / ${d.slides.length}</small><h1>${esc(s.title)}</h1>${s.body}</section>`;
    content.innerHTML = d.continuous ? d.slides.map(part).join("") : part(d.slides[d.i], d.i);
    content.scrollTop = 0;
    $("markers").innerHTML = d.slides
      .map((s, i) =>
        b(String(i + 1), "chapter", i, "", d.i === i ? "selected" : "").replace(
          "<button",
          '<button aria-label="' + esc(s.title) + '"',
        ),
      )
      .join("");
    $("deckFoot").querySelector("[data-h=prev]").disabled = d.i === 0;
    $("deckFoot").querySelector("[data-h=next]").disabled = d.i === d.slides.length - 1;
    $("deckH").querySelector("[data-h=continuous] span").textContent = d.continuous
      ? d.kind === "recap"
        ? "Guided"
        : "Site by site"
      : d.kind === "recap"
        ? "Quick Read"
        : "Continuous";
    deckBanner();
    applyDeckSize();
    progressDeck();
    if (d.continuous)
      content.querySelector('[data-chapter="' + d.i + '"]').scrollIntoView({ block: "start" });
    content.onscroll = () => {
      if (d.continuous) {
        const top = content.getBoundingClientRect().top;
        let s = [...content.querySelectorAll(".chapter")].find(
          (n) => n.getBoundingClientRect().bottom > top + 36,
        );
        if (s && d.i !== +s.dataset.chapter) {
          d.i = +s.dataset.chapter;
          all("#markers button").forEach((b, i) => b.classList.toggle("selected", i === d.i));
          $("deckFoot").querySelector("[data-h=prev]").disabled = d.i === 0;
          $("deckFoot").querySelector("[data-h=next]").disabled = d.i === d.slides.length - 1;
          progressDeck();
        }
      }
      if (mirror && !mirror.closed) mirror.document.documentElement.scrollTop = content.scrollTop;
    };
  }
  function seek(i) {
    if (!deckInfo) return;
    deckInfo.i = cap(i, 0, deckInfo.slides.length - 1);
    drawDeck();
  }
  function deckKeys(e) {
    if (viewer.open || sheet.open || e.target.matches("select,input,textarea")) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      seek(deckInfo.i + (e.key === "ArrowRight" ? 1 : -1));
    }
  }
  function stopDeck() {
    voiceIndex++;
    readingVoice = null;
    voicePaused = false;
    if (voiceAvailable) speechSynthesis.cancel();
    const s = $("deckH")?.querySelector("[data-h=speak] span");
    if (s) s.textContent = "Play";
  }
  function speak() {
    if (!voiceAvailable) {
      $("deckH").querySelector("[data-h=speak] span").textContent = "Audio unavailable";
      return;
    }
    const s = $("deckH").querySelector("[data-h=speak] span");
    if (readingVoice) {
      voicePaused = !voicePaused;
      voicePaused ? speechSynthesis.pause() : speechSynthesis.resume();
      s.textContent = voicePaused ? "Resume" : "Pause";
      return;
    }
    const id = ++voiceIndex,
      lines = $("deckText").innerText.match(/[\s\S]{1,175}(?:\s|$)|[\s\S]{1,175}/g) || [];
    let next = () => {
      if (id !== voiceIndex) return;
      if (!lines.length) return stopDeck();
      readingVoice = new SpeechSynthesisUtterance(lines.shift());
      readingVoice.onend = next;
      readingVoice.onerror = () => {
        if (id === voiceIndex) {
          stopDeck();
          s.textContent = "Retry voice";
        }
      };
      speechSynthesis.speak(readingVoice);
    };
    s.textContent = "Pause";
    next();
  }
  function syncMirror() {
    if (!mirror || mirror.closed || !deckInfo) return;
    let el = $("deckText").cloneNode(true);
    el.querySelectorAll("button,script,iframe,object,embed").forEach((n) => n.remove());
    for (let n of el.querySelectorAll("roc-preview")) {
      let d = document.createElement("div");
      d.innerHTML = n.innerHTML;
      n.replaceWith(d);
    }
    el.querySelectorAll("canvas").forEach((c) => {
      const p = document.createElement("p");
      p.textContent = "Use the main viewer for this file.";
      c.replaceWith(p);
    });
    mirror.document.body.style.cssText =
      "padding:4vw;margin:0;color:#153b48;background:#fff;overflow-wrap:anywhere;font:" +
      [23, 27, 32][$("deckSize").selectedIndex] +
      "px/1.6 system-ui";
    mirror.document.body.innerHTML =
      "<style>img,video,canvas{max-width:100%}table{display:block;overflow:auto}small{display:block;color:#436169}.chapter{border-bottom:1px solid #ddd}.brief-line{margin-bottom:1em}</style>" +
      el.innerHTML;
    mirror.document.documentElement.scrollTop = $("deckText").scrollTop;
  }
  Object.assign(extraOps, {
    period: (n) => {
      customDates = n > 0 ? { from: inc(localDate(), 1 - n), to: localDate() } : null;
      catchHome();
    },
    recap: (m) => openRecap(m),
    resume: () => openRecap("", readSetting("recap")),
    replay: () => {
      const r = readSetting("recapFinished");
      openRecap("", { ...r, i: 0, cut: now() });
    },
    finishRecap: () => {
      let { from, to } = deckInfo;
      setting("recapFinished", { from, to, at: now() });
      setting("recap", null);
      setPref(sessionKey() + "-invite", lastReviewed() || "");
      $("deckH").close();
      go("overview");
    },
    choosePresentation: (id) => {
      sheet.close();
      return deck("history", id);
    },
    turn: () => deck("turn"),
    present: (k) => deck(k),
    endDeck: () => $("deckH").close(),
    continuous: () => {
      deckInfo.continuous = !deckInfo.continuous;
      drawDeck();
    },
    next: () => seek(deckInfo.i + 1),
    prev: () => seek(deckInfo.i - 1),
    chapter: (i) => seek(+i),
    speak,
    stop: stopDeck,
    full: async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else {
          await document.documentElement.requestFullscreen();
          $("deckH").dataset.owned = "yes";
        }
      } catch {
        $("deckAlert").textContent = "Full screen unavailable. Expanded reading remains available.";
      }
    },
    mirror: () => {
      if (!mirror || mirror.closed) {
        mirror = window.open("", "_blank", "popup,width=1200,height=800");
        if (!mirror) {
          $("deckAlert").textContent = "Allow pop-ups for second screen.";
          return;
        }
        mirror.opener = null;
        mirror.document.title = "Horizon · Presentation";
      }
      syncMirror();
      mirror.focus();
      clearTimeout(mediaTimer);
      mediaTimer = setTimeout(syncMirror, 1400);
    },
    source: (id) => postView(id),
    openIssue: (id) => {
      $("deckH").close();
      openDetail(id);
    },
    openMsg: (id) => {
      $("deckH").close();
      openAlert(id);
    },
    openTask: (id) => {
      $("deckH").close();
      locateTask(id);
    },
  });

  bridge.timeline = timeline;

  const ops = {
    go: (k) => {
      sheet.close();
      if (k === "tools") return tools();
      if (k === "settings") return ops.settings();
      if (k === "procedures") {
        go("roc");
        pendingOnly=false;$("rocSearch").value=$("rocSite").value="";tabH = "Procedures";
        renderROC();
        return;
      }
      go(k);
    },
    edit: () => {
      $("profileH").close();
      beginEdit();
    },
    profile: () => $("profileH").showModal(),
    profileClose: () => $("profileH").close(),
    settings: () => {
      $("profileH").close();
      showSettings();
    },
    tour: () => {
      ops.edit();
      tour = 0;
      drawTour();
    },
    nextTour: () => {
      tour++;
      drawTour();
    },
    cancel: () => finishEdit(false),
    done: () => finishEdit(tour < 0),
    preset,
    dock: (v) => change((l) => (l.dock = v), false),
    undo: () => {
      if (past.length) {
        const prior=past.pop();layoutH=prior.layout;Personal.restore(prior.appearance);
        arrange();
        render();
      } else toast("No earlier changes");
    },
    stack: () =>
      change((l) => {
        l.cols = l.cols.length > 1 ? [l.cols.flat()] : l.cols.flat().map((k) => [k]);
        l.width = [50, 50];
      }, false),
    add: () =>
      displaySheet(
        "Add panel",
        Object.entries(panels)
          .filter(([k]) => can(k) && !layoutH.cols.flat().includes(k))
          .map(([k, t]) => b(t, "insert", k, glyph[k]))
          .join("") || empty("All panels are in the workspace"),
      ),
    insert: (k) => {
      sheet.close();
      change((l) => {
        l.name = "Personal";
        if (l.cols.length === 1 && innerWidth >= 760) {
          l.cols.push([k]);
          l.width.push(35);
        } else l.cols.at(-1).push(k);
      });
    },
    panel: panelMenu,
    adjust: (v) => {
      sheet.close();
      adjust(...v.split("|"));
    },
    expand,
    fold,
    return: () => (focusH ? expand(focusH) : go("overview")),
    size: () => {
      const s = lookup("overview").size || "standard",
        v = s === "large" ? "extra" : s === "extra" ? "standard" : "large";
      if (page === "overview") updateLook({ size: v });
      else {
        const opt = readSetting("page-overview", {});
        setting("page-overview", { ...opt, current: { ...opt.current, size: v } });
        changeReader(v);
      }
    },
    line:v=>{
     const entry=$("currentPassdownContent").querySelectorAll(".brief-line,.report>p")[v];if(!entry)return;
     $("hIndex").firstChild.open=false;
     entry.tabIndex=-1;entry.focus({preventScroll:true});entry.scrollIntoView({block:"center"})
    },
    ...extraOps,
  };
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-h]");
    if (!t || busy || t.disabled) return;
    const f = ops[t.dataset.h];
    if (typeof f === "function")
      Promise.resolve().then(() => f(t.dataset.v, t)).catch((err) => {
        console.error(err);
        toast("Action interrupted. Review the current state before trying again.");
      });
  });
  document.addEventListener(
    "keydown",
    (e) => {
      const t = e.target?.matches ? e.target : document.body;
      if(t.id==="findLine34"&&e.key==="Escape")return;
      if (t.dataset?.resize || t.classList.contains("mover")) {
        let k = t.dataset.resize || t.dataset.move,
          v = (
            t.dataset.resize
              ? { ArrowUp: "Shorter", ArrowDown: "Taller", ArrowLeft: "Narrower", ArrowRight: "Wider" }
              : {
                  ArrowUp: "Move up",
                  ArrowDown: "Move down",
                  ArrowRight: "New column",
                  Enter: "Options",
                }
          )[e.key];
        if (v) {
          e.preventDefault();
          if (v === "Options") panelMenu(k);
          else {
            adjust(k, v);
            $("h-" + k)
              .querySelector(t.dataset.resize ? ".resizeH" : ".mover")
              ?.focus();
          }
          return;
        }
      }
      if ($("deckH").open) return deckKeys(e);
      if (
        e.key === "Escape" &&
        $("briefMenu").hidden &&
        !document.querySelector("dialog[open],.modal-backdrop.open") &&
        $("layoutPanel").hidden &&
        $("notificationPanel").classList.contains("hidden")
      ) {
        if (focusH) expand(focusH);
        else if (editH) finishEdit(false);
        else if (route && !t.matches("input,textarea,select,[contenteditable=true]")) go("overview");
      }
    },
    true,
  );
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (started && !editH && bucket !== screenKey()) {
        bucket = screenKey();
        layoutH = initial();
        arrange();
        render();
      }
    }, 220);
  });
  return {
    arrange,
    start,
    resetWorkspace34:()=>Personal.full(resetLayout34,"screen"),resetInbox:()=>{selectedH="";tabH="Active"},
    visible,
    navigate,
    board,
    refresh,
    settings,
    noticePreview,
    reading,
    afterRender,
    synced,
    inboxMatch,
    inbox,
    choose,
    validity,
    edition,
    compose,
    message,
    published,
    posted,
    prepare,
    alerts,
    detail,
    corrections,
    ...bridge,
  };
})();
initHub().then(tick);
