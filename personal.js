// Horizon • appearance preview and scoped restores. No operational data in these preferences.
const Personal = (() => {
  const palettes = {
    Horizon: ["f2f5f4", "ffffff", "153b48", "10232b", "192f39", "Teal"],
    Obsidian: ["e9ecf2", "fbfcff", "232d43", "0e1119", "191f2d", "Slate"],
    Glacier: ["edf4fc", "ffffff", "173957", "101e33", "182d45", "Blue"],
    Evergreen: ["eef5ee", "fdfffc", "193b31", "10271e", "19362b", "Green"],
    Sandstone: ["f7f3ed", "fffefa", "49392c", "271e18", "392c24", "Amber"],
    Monochrome: ["f3f3f3", "ffffff", "242424", "161616", "252525", "Graphite"],
  };
  const colors = {
    Teal: ["116970", "90ded5"],
    Blue: ["185f9d", "a1d5ff"],
    Violet: ["6347a2", "d2bcff"],
    Green: ["246946", "9ae6b7"],
    Amber: ["884a0e", "ffcf93"],
    Slate: ["465674", "c4d5f7"],
    Rose: ["9b3c5d", "ffb5cd"],
    Graphite: ["404040", "ededed"],
  };
  const appearanceDefaults = {
    version: 1,
    palette: "Horizon",
    accent: "Auto",
    size: "standard",
    density: "balanced",
    art: "Show",
  };
  let prefs = {},
    original,
    owner,
    dirty = false;
  const mode = (v) => (["Light", "Dark", "System"].includes(v) ? v : "Light");
  function validated(x = {}) {
    x = x || {};
    return {
      ...appearanceDefaults,
      palette: Object.hasOwn(palettes, x.palette) ? x.palette : "Horizon",
      accent: Object.hasOwn(colors, x.accent) ? x.accent : "Auto",
      size: ["standard", "large", "extra"].includes(x.size)
        ? x.size
        : "standard",
      density: ["balanced", "compact", "detailed"].includes(x.density)
        ? x.density
        : "balanced",
      art: x.art === "Hide" ? "Hide" : "Show",
    };
  }
  function init() {
    if (owner !== sessionKey()) {
      Builder.clear();
      Smart.clear();
      owner = sessionKey();
    }
    workspace.theme = mode(workspace.theme);
    prefs = validated(readSetting("appearance34", {}));
    original = null;
    dirty = false;
    paint();
  }
  function paint() {
    if (!prefs.palette) return;
    const root = document.body,
      dark =
        workspace.theme === "Dark" ||
        (workspace.theme === "System" &&
          matchMedia("(prefers-color-scheme: dark)").matches);
    const pal = palettes[prefs.palette],
      legacy = { ocean: "Blue", iris: "Violet", grove: "Green" }[
        lookup(page).tone
      ];
    const accent =
      colors[
        (!original && legacy) ||
          (prefs.accent === "Auto" ? pal[5] : prefs.accent)
      ];
    root.classList.toggle("dark", dark);
    Object.assign(root.dataset, {
      palette: prefs.palette,
      space34: prefs.density,
      art: prefs.art,
      read34: prefs.size,
    });
    if (original) {
      $("page-overview").dataset.density = prefs.density;
      $("page-overview").dataset.layout = prefs.density;
    }
    const values = {
      paper: "#" + pal[dark ? 4 : 1],
      soft: "#" + pal[dark ? 3 : 0],
      ink: dark ? "#f5f8fb" : "#" + pal[2],
      teal: "#" + accent[+dark],
      accent: "#" + accent[+dark],
      solid: "#" + accent[0],
      muted: "color-mix(in srgb,var(--ink) 79%,var(--paper))",
      line: "color-mix(in srgb,var(--ink) 16%,var(--paper))",
      tint: "color-mix(in srgb,var(--accent) 11%,var(--paper))",
      reading34: { standard: "19px", large: "23px", extra: "28px" }[prefs.size],
    };
    for (let [k, v] of Object.entries(values))
      root.style.setProperty("--" + k, v);
    const local = lookup("overview");
    const sz =
      original && prefs.size !== original.size
        ? prefs.size
        : local.size || prefs.size;
    const read =
      { standard: "19px", large: "23px", extra: "28px" }[sz] || "19px";
    root.style.setProperty("--read", read);
    root.style.setProperty("--sizeChoice", read);
  }
  const snapshot = () => ({ ...prefs, mode: workspace.theme });
  function restore(p) {
    prefs = validated(p);
    workspace.theme = mode(p.mode);
    paint();
  }
  function begin() {
    const local = lookup("overview");
    prefs = validated({
      ...prefs,
      size: local.size || prefs.size,
      density: local.density || prefs.density,
    });
    original = snapshot();
    dirty = false;
  }
  function finish(ok) {
    if (!original) return true;
    let result = true;
    if (!ok) restore(original);
    else {
      result = setting("appearance34", prefs);
      if (workspace.theme !== original.mode)
        result = setting("interface", workspace) && result;
      for (let field of ["size", "density", "tone"])
        if (
          field === "tone"
            ? prefs.accent !== original.accent ||
              prefs.palette !== original.palette
            : prefs[field] !== original[field]
        ) {
          for (let n of Object.keys(names)) {
            const s = readSetting("page-" + n, {}) || {};
            const choice = field === "tone" ? "lagoon" : prefs[field];
            const current = { ...s.current, [field]: choice };
            result = setting("page-" + n, { ...s, current }) && result;
            $("page-" + n).dataset[field] = choice;
            if (n === page) look[field] = choice;
          }
        }
    }
    original = null;
    dirty = false;
    paint();
    return result;
  }
  function mount(change) {
    const host = $("hEdit");
    let area = $("design34");
    if (!area) {
      area = document.createElement("details");
      area.id = "design34";
      host.append(area);
      area.innerHTML = '<summary></summary><div class="designGrid"></div>';
      area.open = innerWidth > 930 && innerHeight > 730;
    }
    area.firstChild.textContent =
      "Appearance · " + prefs.palette + " · " + workspace.theme;
    const group = (key, label, items) =>
      '<div class="set34" role="group" aria-label="' +
      label +
      '"><b>' +
      label +
      "</b><div>" +
      items
        .map((t) => {
          const val = Array.isArray(t) ? t[0] : t,
            name = Array.isArray(t) ? t[1] : t,
            p = palettes[val];
          const swatch =
            key === "palette"
              ? '<i style="--p:#' +
                p[document.body.classList.contains("dark") ? 3 : 0] +
                ";--c:#" +
                colors[p[5]][0] +
                '"></i>'
              : key === "accent" && colors[val]
                ? '<i style="background:#' +
                  colors[val][+document.body.classList.contains("dark")] +
                  '"></i>'
                : "";
          return (
            '<button class="hb" title="' +
            name +
            '" data-pref="' +
            key +
            '" data-choice="' +
            val +
            '" aria-label="' +
            name +
            '" aria-pressed="' +
            (snapshot()[key] === val) +
            '">' +
            swatch +
            (key === "accent" && swatch ? "" : name) +
            "</button>"
          );
        })
        .join("") +
      "</div></div>";
    let body = area.lastChild,
      active = document.activeElement,
      focus = body.contains(active)
        ? [...body.querySelectorAll("button")].indexOf(active)
        : -1;
    const html =
      group("palette", "Palette", Object.keys(palettes)) +
      group("mode", "Lighting", ["Light", "Dark", "System"]) +
      group("accent", "Accent", [
        "Auto",
        ...Object.keys(colors).filter((x) => x !== "Graphite"),
      ]) +
      group("size", "Reading size", [
        ["standard", "Standard"],
        ["large", "Large"],
        ["extra", "Extra large"],
      ]) +
      group("density", "Spacing", [
        ["compact", "Compact"],
        ["balanced", "Balanced"],
        ["detailed", "Spacious"],
      ]) +
      group("art", "Landscape", ["Show", "Hide"]) +
      '<button class="hb" data-defaultstyle>Restore appearance</button>';
    if (body._last !== html) {
      body._last = html;
      body.innerHTML = html;
      if (focus >= 0)
        body.querySelectorAll("button")[focus]?.focus({ preventScroll: true });
    }
    body.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const { pref, choice } = b.dataset;
      change(() => {
        dirty = true;
        restore(
          pref
            ? { ...snapshot(), [pref]: choice }
            : { ...appearanceDefaults, mode: "Light" },
        );
      }, false);
    };
    host
      .querySelectorAll("[data-h=dock]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", b.classList.contains("selected")),
      );
  }
  function feedback(ok, message, retry) {
    const area = $("status34");
    area.textContent = ok
      ? message +
        (teamMode
          ? " Saved here. Team sync is separate."
          : " Saved on this browser.")
      : "Applied here only. Browser storage failed. Free space and retry.";
    if (!ok && retry) {
      const b = document.createElement("button");
      b.className = "hb";
      b.textContent = "Retry";
      b.onclick = retry;
      area.append(" ", b);
    }
    toast(area.firstChild.textContent);
  }
  function filters() {
    if (page === "communications") resetFilters();
    if (page === "roc") {
      pendingOnly = false;
      $("rocSearch").value = $("rocSite").value = "";
      H.resetInbox();
    }
    if (page === "history") {
      $("historySite").value = $("historySearch").value = "";
      selectedDay = localDate();
      $("historyClear").click();
    }
    if (page === "overview") {
      $("briefStyle").selectedIndex = 0;
    }
    if (page === "sites") {
      siteOnlyActive = false;
      sitesLimit = 8;
      siteListLimit = 6;
      siteFilter = "All";
      $("siteFilters").value = "All";
      for (let el of all(
        "#page-sites input[type=search],#page-sites input[type=text]",
      ))
        el.value = "";
    }
    if (page === "tasks") {
      $("taskQuery").value = "";
      $("taskOwner").selectedIndex = $("taskPeriod").selectedIndex = 0;
    }
    if (page === "library")
      for (let el of all("#page-library input[type=search]")) el.value = "";
  }
  function full(resetLayout, scope = "all", ask = true) {
    if (
      ask &&
      !confirm(
        scope === "all"
          ? "Restore personal appearance and layout defaults on all screen sizes? Saved layouts, alerts, pinned sites, records and drafts stay intact."
          : "Reset the workspace on this screen size? Your appearance and saved layouts stay intact.",
      )
    )
      return;
    let ok = true;
    if (scope === "all") {
      workspace = defaults();
      prefs = validated();
      ok = setting("appearance34", prefs);
      ok = setting("interface", workspace) && ok;
      for (let n of Object.keys(names)) {
        const s = readSetting("page-" + n, {}) || {};
        const reset = Object.fromEntries(
          Object.entries({ ...viewFields, ...pageFields[n] }).map(
            ([f, [label, choices]]) => [f, Object.keys(choices)[0]],
          ),
        );
        ok = setting("page-" + n, { ...s, current: reset }) && ok;
        for (let k of Object.keys({ ...viewFields, ...pageFields[n] }))
          delete $("page-" + n).dataset[k];
      }
      setLook({}, true);
      filters();
    }
    ok = resetLayout(scope === "all") && ok;
    paint();
    showSettings();
    feedback(
      ok,
      scope === "all" ? "Personal display reset." : "Workspace reset.",
      () => full(resetLayout, scope, false),
    );
  }
  return {
    init,
    paint,
    mount,
    snapshot,
    restore,
    begin,
    finish,
    filters,
    feedback,
    full,
  };
})();

// The proposed array is the only editable model. The snapshot is produced by preparePost.
const Builder = (() => {
  const ids = [
    "reportDate",
    "reportShift",
    "reportType",
    "reportPriority",
    "defaultLogs",
    "defaultNext",
    "mTitle",
    "mStart",
    "mReview",
    "mLevel",
    "directiveType",
    "managementTarget",
    "managementAckMode",
    "managementAuthorSelect",
    "managementCustomAuthor",
    "mRepeat",
  ];
  let stash = {},
    opened = new Set(),
    undo = null,
    base = "",
    saving = false;
  const $modal = () => $("pasteModal");
  const stashKey = () => sessionKey() + "-compose-34-" + editingKey;
  const get = () => {
    try {
      return JSON.parse(sessionStorage.getItem(stashKey()));
    } catch {
      return null;
    }
  };
  const cloneRows = () => JSON.parse(JSON.stringify(proposed));
  function cache() {
    if (!modalOpen() || modalOpen() !== $modal() || saving || busy) return;
    const record = {
      text: $("reportText").value,
      fields: Object.fromEntries(
        ids.map((k) => [
          k,
          $(k).type === "checkbox" ? $(k).checked : $(k).value,
        ]),
      ),
      audience: all("#audienceList input:checked").map((e) => e.value),
      rows: cloneRows(),
      shift: shiftContext().date + shiftContext().shift,
      room: sharedPlan?.room,
      rev: sharedPlan?.padSeq,
      files: draft.rows.length,
      raw: base,
    };
    stash[editingKey] = record;
    if (!manager && editingKey === "operator")
      try {
        if (record.text.trim())
          sessionStorage.setItem(stashKey(), JSON.stringify(record));
        else sessionStorage.removeItem(stashKey());
      } catch {
        warn("Keep this tab open. Review edits could not be backed up.");
      }
  }
  function forget() {
    delete stash[editingKey];
    try {
      sessionStorage.removeItem(stashKey());
    } catch {}
  }
  function clear() {
    stash = {};
    opened.clear();
    undo = null;
    base = "";
  }
  function warn(text) {
    $("composerNote").textContent = text;
  }
  function open() {
    $("composerNote").textContent = "";
    $modal().classList.toggle("writing34", !manager);
    $("noteTools").hidden = manager || !!sharedPlan;
    $("insertOpen").hidden = !activeItems().length;
    $("carry34").hidden = true;
    $("carry34").replaceChildren();
    undo = null;
    opened.clear();
    base = "";
    const r = stash[editingKey] || (!manager && !sharedPlan && get());
    if (
      r &&
      r.text === $("reportText").value &&
      r.room === sharedPlan?.room &&
      r.rev === sharedPlan?.padSeq &&
      r.text.trim()
    ) {
      const changedShift =
        r.shift !== shiftContext().date + shiftContext().shift;
      for (let [id, v] of Object.entries(r.fields))
        if (
          ids.includes(id) &&
          !(changedShift && ["reportShift", "reportDate"].includes(id))
        ) {
          let el = $(id);
          if (el.type === "checkbox") el.checked = v;
          else if (
            el.tagName !== "SELECT" ||
            [...el.options].some((o) => o.value === v)
          )
            el.value = v;
        }
      for (let el of all("#audienceList input"))
        el.checked = r.audience.includes(el.value);
      if (manager)
        $("managementCustomAuthorWrap").hidden =
          $("managementAuthorSelect").value !== "custom";
      if (
        !manager &&
        Array.isArray(r.rows) &&
        r.rows.length &&
        r.rows.every(
          (x) =>
            typeof x?.summary === "string" &&
            typeof x.site === "string" &&
            typeof x.action === "string" &&
            priorities.includes(x.priority),
        )
      ) {
        proposed = r.rows;
        base = r.raw;
        drawReview();
      }
      if (changedShift || r.files !== draft.rows.length)
        warn(
          [
            changedShift
              ? "Draft from an earlier shift. Verify date and shift."
              : "",
            r.files !== draft.rows.length
              ? "Reattach missing files before submitting."
              : "",
          ].join(" "),
        );
    }
    sync();
  }
  function sync() {
    const reviewing = !manager && !!proposed.length;
    $modal().classList.toggle("review34", reviewing);
    $("organizeOptionalBtn").hidden = reviewing;
    $("reviewArea").classList.toggle("hidden", !reviewing);
    $("pasteTitle").textContent = manager
      ? "Management update"
      : reviewing
        ? "Review passdown"
        : sharedPlan
          ? "Review shared passdown"
          : "New passdown";
    $("analyzeBtn").textContent = manager
      ? "Publish update"
      : reviewing
        ? "Submit passdown"
        : "Submit as written";
    if (reviewing) counts();
  }
  function counts() {
    const n = proposed.length,
      create = proposed.filter((x) => x.action === "new").length,
      only = proposed.filter((x) => x.action === "skip").length,
      close = proposed.filter((x) => x.resolve).length;
    if ($("outcomes34"))
      $("outcomes34").textContent = [
        n + " entries",
        create && create + " new issues",
        n - create - only - close && n - create - only - close + " updates",
        close && close + " to resolve",
        only && only + " post only",
      ]
        .filter(Boolean)
        .join("  ·  ");
  }
  function reset() {
    opened.clear();
    undo = null;
    base = "";
    if ($("noteTools")) {
      sync();
      warn("");
    }
  }
  function organized() {
    proposed.forEach((x, i) => (x.sourceOrder = i));
    base = JSON.stringify(proposed);
    proposed.sort((a, b) => rankOf(a.priority) - rankOf(b.priority));
    opened.clear();
    undo = null;
  }
  function draw() {
    sync();
    if (!proposed.length) {
      warn(
        "No entries found. Add a site and a note or submit your original text.",
      );
      return;
    }
    const seen = new Set();
    $("reviewArea").innerHTML =
      '<div class="reviewHead"><div><b id="outcomes34" role="status"></b><p>Open an entry to edit. Post only leaves the issue list unchanged.</p></div><button class="hb" id="skipReview">Back to notes</button></div>' +
      '<div class="inline order34"><button class="hb" data-sort34="priority">Priority first</button><button class="hb" data-sort34="source">Original order</button><button class="hb" data-sort34="only">Post all without tracking</button>' +
      (undo ? '<button class="hb" data-sort34="undo">Undo</button>' : "") +
      "</div>" +
      proposed
        .map((r, i) => {
          const key = normalized(r.site + " " + r.summary),
            dub = seen.has(key);
          seen.add(key);
          const flags = [
            dub ? "Possible duplicate" : "",
            r.suggested || r.site === "Unassigned" ? "Check site" : "",
            riskReason(r) || (/check context/i.test(r.hint) ? r.hint : ""),
            !r.next &&
            /\b(pending|monitor|recheck|follow up)\b/i.test(r.summary)
              ? "Check next action"
              : "",
          ].filter(Boolean);
          const choices = activeItems().filter((x) => x.site === r.site),
            linked = item(r.action);
          let op =
            r.action === "skip"
              ? "Post only"
              : r.action === "new"
                ? "New issue"
                : r.resolve
                  ? "Resolve"
                  : linked
                    ? "Update issue"
                    : "Check link";
          return (
            '<details class="entry34" data-index="' +
            i +
            '" ' +
            (opened.has(r) ? "open" : "") +
            '><summary><span class="report">' +
            publishedLine(r) +
            '</span><span class="entryActions"><b>' +
            op +
            "</b>  Edit</span></summary>" +
            '<div class="change34"><div class="form-grid"><label>Site<select data-field="site">' +
            options(labels, r.site) +
            '</select></label><label>Priority<select data-field="priority">' +
            options(priorities, r.priority) +
            '</select></label><label>Issue action<select data-field="action">' +
            (!linked && !["new", "skip"].includes(r.action)
              ? '<option selected value="' +
                esc(r.action) +
                '">Unavailable · choose again</option>'
              : "") +
            '<option value="skip" ' +
            (r.action === "skip" ? "selected" : "") +
            '>Post only</option><option value="new" ' +
            (r.action === "new" ? "selected" : "") +
            ">Create new issue</option>" +
            choices
              .map(
                (x) =>
                  '<option value="' +
                  esc(x.id) +
                  '" ' +
                  (x.id === r.action ? "selected" : "") +
                  ">Update · " +
                  esc(x.title) +
                  " · " +
                  formatDate(x.date) +
                  "</option>",
              )
              .join("") +
            "</select></label></div>" +
            (linked
              ? "<small>Current issue · " +
                esc(linked.summary) +
                '</small><label class="check-line"><input type="checkbox" data-resolve-upon ' +
                (r.resolve ? "checked" : "") +
                ">Resolve this issue on submission</label>"
              : "") +
            reviewExtras(r) +
            "</div></details>" +
            (flags.length
              ? '<small class="flag34">' + esc(flags.join(" · ")) + "</small>"
              : "")
          );
        })
        .join("");
    for (let [i, d] of all("#reviewArea details.entry34").entries()) {
      const row = proposed[i];
      d.ontoggle = () => {
        if (d.isConnected) {
          if (d.open) opened.add(row);
          else opened.delete(row);
        }
      };
      d.querySelector('[data-reorder="-1"]').disabled = i === 0;
      d.querySelector('[data-reorder="1"]').disabled =
        i === proposed.length - 1;
    }
    counts();
    priorityBanner();
    cache();
  }
  function back() {
    if (
      proposed.length &&
      JSON.stringify(
        [...proposed].sort((a, b) => a.sourceOrder - b.sourceOrder),
      ) !== base &&
      !confirm(
        "Return to your original notes and discard changes to the organized copy?",
      )
    )
      return;
    resetReview();
    cache();
    $("reportText").focus();
  }
  function append(value) {
    const e = $("reportText");
    e.value = (e.value.trimEnd() ? e.value.trimEnd() + "\n" : "") + value;
    e.dispatchEvent(new Event("input", { bubbles: true }));
    e.focus();
    e.setSelectionRange(e.value.length, e.value.length);
  }
  function setup() {
    $("reportText").insertAdjacentHTML(
      "afterend",
      '<div id="noteTools" class="inline"><button class="hb" id="addSite34">＋ Site note</button><button class="hb" id="insertOpen">Carry forward</button><span id="siteChoice34" hidden><select aria-label="Insert site">' +
        options(labels, "ROC") +
        '</select><button class="hb">Insert</button></span></div><div id="carry34" hidden></div>',
    );
    $("reviewArea").before(
      Object.assign(document.createElement("p"), {
        id: "composerNote",
        role: "status",
      }),
    );
    $("addSite34").onclick = () => {
      const el = $("siteChoice34");
      el.hidden = !el.hidden;
      if (!el.hidden) el.firstChild.focus();
    };
    $("siteChoice34").lastChild.onclick = () => {
      append($("siteChoice34").firstChild.value + ": ");
      $("siteChoice34").hidden = true;
    };
    $("insertOpen").onclick = () => {
      const box = $("carry34");
      box.hidden = !box.hidden;
      if (!box.hidden)
        box.innerHTML =
          "<p>Select open items to copy. Review their current status before submitting.</p>" +
          activeItems()
            .map(
              (x) =>
                '<label class="check-line"><input type="checkbox" value="' +
                esc(x.id) +
                '">' +
                esc(x.site + " · " + x.summary) +
                "</label>",
            )
            .join("") +
          '<button class="hb">Add selected</button>';
    };
    $("carry34").onclick = (e) => {
      if (e.target.tagName !== "BUTTON") return;
      const selected = all("#carry34 input:checked")
          .map((e) => item(e.value))
          .filter((x) => x && !finished(x)),
        lines = selected
          .map((x) => x.site + ": " + x.summary)
          .filter((l) => !$("reportText").value.split("\n").includes(l));
      if (lines.length) {
        append(lines.join("\n"));
        $("carry34").hidden = true;
        warn(
          "Copied " +
            lines.length +
            " open items. Organize to verify links, log IDs and next actions.",
        );
      } else warn("Select an open item that is not already in these notes.");
    };
    $modal().addEventListener("input", (e) => {
      if (e.target.closest("[data-index]")) undo = null;
      if (!busy) cache();
    });
    $modal().addEventListener("change", (e) => {
      if (e.target.hasAttribute("data-resolve-upon")) {
        let row = e.target.closest("details");
        row.querySelector("summary .entryActions b").textContent = e.target
          .checked
          ? "Resolve"
          : "Update issue";
        setTimeout(counts);
      }
      queueMicrotask(cache);
    });
    $("reviewArea").addEventListener("click", (e) => {
      const k = e.target.dataset.sort34;
      if (!k) return;
      if (k === "undo") {
        proposed = undo;
        undo = null;
        opened.clear();
      } else {
        undo = cloneRows();
        if (k === "only")
          proposed.forEach((r) => {
            r.action = "skip";
            r.resolve = false;
          });
        else
          proposed.sort((a, b) =>
            k === "source"
              ? a.sourceOrder - b.sourceOrder
              : rankOf(a.priority) - rankOf(b.priority),
          );
      }
      draw();
      $("reviewArea")
        .querySelector('[data-sort34="' + k + '"]')
        ?.focus();
    });
  }
  function pending(on) {
    saving = on;
    $("analyzeBtn").disabled = on;
    $modal().setAttribute("aria-busy", String(on));
    if (on) {
      warn("Saving…");
      $("analyzeBtn").textContent = "Saving…";
    } else {
      if ($("composerNote").textContent === "Saving…") warn("");
      sync();
    }
  }
  return {
    open,
    draw,
    back,
    setup,
    cache,
    clear,
    forget,
    reset,
    organized,
    pending,
    warn,
    counts,
  };
})();

// Deliberately local extraction. Only approved fields reach the existing publish command.
const Smart = (() => {
  let rows = [],
    source = "",
    phase = 0,
    posting = false,
    batch = "",
    owner = "",
    dlg;
  const active = () => canManage() && owner === sessionKey();
  function clear() {
    rows = [];
    source = "";
    phase = 0;
    batch = "";
    owner = "";
    if (dlg) {
      dlg.close();
      dlg.innerHTML = "";
    }
  }
  function setup() {
    dlg = document.createElement("dialog");
    dlg.id = "smart34";
    dlg.setAttribute("aria-labelledby", "smartTitle");
    document.body.append(dlg);
    $("smartOpen").onclick = () => {
      if (!canManage()) return;
      if (owner !== sessionKey()) clear();
      owner = sessionKey();
      draw();
      dlg.showModal();
      $("smartText")?.focus();
    };
    dlg.addEventListener("cancel", (e) => {
      if (posting) e.preventDefault();
    });
    dlg.addEventListener("click", (e) => {
      const b = e.target.closest("[data-smart]");
      if (!b || posting || !active()) return;
      const k = b.dataset.smart,
        i = Number(b.dataset.index34);
      if (k === "close") return dlg.close();
      if (k === "split") {
        if (!source.trim()) return;
        $("smartText").value = source;
        split();
        phase = 1;
      }
      if (k === "again") {
        if (
          !confirm(
            "Discard this review and start a new one? Published messages stay in the inbox.",
          )
        )
          return;
        rows = [];
        source = "";
        phase = 0;
      }
      if (k === "approve" || k === "reject") {
        const r = rows[i];
        if (r.done) return;
        if (k === "approve" && !valid(r)) {
          say(
            "Enter a title, message, effective date and audience before approving.",
          );
          return;
        }
        r.decision = k;
        r.failed = false;
        draw(i);
        return;
      }
      if (k === "edit") phase = 1;
      if (k === "preview" && ready()) phase = 2;
      if (k === "publish" && ready() && phase === 2) {
        if (
          rows.some(
            (r) =>
              !r.done &&
              r.decision === "approve" &&
              r.priority !== "Urgent" &&
              /\b(urgent|critical)\b/i.test(r.s),
          ) &&
          !confirm(
            "At least one source mentions urgent or critical. Publish with your edited alert level?",
          )
        )
          return;
        return publish();
      }
      if (k === "inbox") {
        dlg.close();
        H.choose(rows.find((x) => x.done)?.id);
        $("rocSearch").value = $("rocSite").value = "";
        pendingOnly = false;
        showPage("roc");
        return;
      }
      draw();
    });
    dlg.addEventListener("input", (e) => {
      if (!active() || posting) return;
      const t = e.target;
      if (t.id === "smartText") {
        source = t.value;
        $("splitSmart").disabled = !source.trim();
        return;
      }
      if (!t.dataset.smartField) return;
      const c = t.closest("[data-row34]"),
        r = rows[c.dataset.row34];
      if (!r || r.done) return;
      r[t.dataset.smartField] = t.type === "checkbox" ? t.checked : t.value;
      r.decision = "";
      r.failed = false;
      c.querySelector(".decision").textContent = "Review changes";
      c.querySelectorAll("[aria-pressed]").forEach((b) =>
        b.setAttribute("aria-pressed", "false"),
      );
      $("previewSmart").disabled = !ready();
    });
  }
  const valid = (r) =>
    !!(r.title.trim() && r.summary.trim() && r.site && r.effective);
  const ready = () =>
    rows.some((r) => !r.done && r.decision === "approve") &&
    rows.every(
      (r) =>
        r.done ||
        r.decision === "reject" ||
        (valid(r) && r.decision === "approve"),
    );
  function split() {
    batch = uid();
    let blocks = [];
    source.split(/\r?\n/).forEach((line, i) => {
      if (!line.trim()) {
        blocks.push(null);
        return;
      }
      const prev = blocks.at(-1);
      if (
        !prev ||
        /^\s*(?:[-*•]\s|#)/.test(line) ||
        heading.test(clean(line)) ||
        /^\s*ROC\s*:/i.test(line) ||
        reportHeader(clean(prev.s))
      )
        blocks.push({ line: i + 1, s: line });
      else prev.s += "\n" + line;
    });
    rows = blocks.filter(Boolean).map(({ line, s }, i) => {
      const sites = unique(mentions(clean(s))),
        level = detect(s, sites[0]).priority;
      return {
        id: uid(),
        line,
        s,
        summary: s,
        title: clean(s.split("\n")[0]).slice(0, 160),
        site: sites.length === 1 ? sites[0] : /^\s*ROC\b/i.test(s) ? "ROC" : "",
        type: /\b(procedure|steps|SOP)\b/i.test(s)
          ? "Procedure"
          : "Announcement",
        ack: !/\b(FYI|informational only|no acknowledgement required)\b/i.test(
          s,
        ),
        priority:
          /\b(critical|urgent)\b/i.test(s) ||
          ["Critical", "Urgent"].includes(level)
            ? "Urgent"
            : "Important",
        effective: localDate(),
        decision: "",
      };
    });
  }
  const say = (t) => {
    $("smartStatus").textContent = t;
  };
  function draw(focus = -1) {
    const hold = dlg.scrollTop;
    const btn = (name, k, i = "", extra = "") =>
      '<button class="hb" data-smart="' +
      k +
      '" data-index34="' +
      i +
      '" ' +
      extra +
      ">" +
      name +
      "</button>";
    const pending = rows.filter(
      (r) => !r.done && r.decision === "approve",
    ).length;
    const result = rows
      .map((r, i) => {
        const field = (label, k, items) =>
          "<label>" +
          label +
          '<select data-smart-field="' +
          k +
          '">' +
          (k === "site" ? '<option value="">Choose audience</option>' : "") +
          options(items, r[k]) +
          "</select></label>";
        const name = r.done
          ? "Published"
          : r.failed
            ? "Publish failed"
            : r.decision === "approve"
              ? "Approved"
              : r.decision === "reject"
                ? "Rejected"
                : "Review";
        const dup =
          rows.some((q) => q !== r && q.summary.trim() === r.summary.trim()) ||
          data.some(
            (x) =>
              isManagement(x) && x.summary === r.summary && x.site === r.site,
          );
        const head =
          '<div class="smartItem" data-row34="' +
          i +
          '"><div class="inline"><b class="decision">' +
          name +
          "</b><small>Source line " +
          r.line +
          "</small>" +
          (dup && !r.done ? "<strong>Possible duplicate</strong>" : "") +
          "</div>";
        if (phase === 2 || r.done)
          return (
            head +
            "<h3>" +
            esc(r.title) +
            "</h3>" +
            (r.decision === "reject"
              ? "Excluded from publication"
              : "<p>" +
                esc(
                  [
                    r.site,
                    r.type,
                    r.priority,
                    r.effective + " Arizona",
                    r.ack ? "Acknowledgement required" : "Information only",
                    person(),
                  ].join(" · "),
                ) +
                '</p><div class="multiline">' +
                esc(r.summary) +
                "</div>") +
            "</div>"
          );
        return (
          head +
          '<label>Title<input maxlength="200" data-smart-field="title" value="' +
          esc(r.title) +
          '"></label><label>Message<textarea data-smart-field="summary" rows="3">' +
          esc(r.summary) +
          '</textarea></label><div class="form-grid">' +
          field("Audience", "site", ["ROC", "All sites", ...directory]) +
          field(
            "Type",
            "type",
            [...$("directiveType").options].map((o) => o.value),
          ) +
          field("Priority", "priority", ["Normal", "Important", "Urgent"]) +
          '<label>Effective · Arizona<input type="date" data-smart-field="effective" value="' +
          esc(r.effective) +
          '"></label></div><div class="inline"><label class="check-line"><input type="checkbox" data-smart-field="ack" ' +
          (r.ack ? "checked" : "") +
          ">Require acknowledgement</label>" +
          btn(
            "Approve",
            "approve",
            i,
            'aria-pressed="' + (r.decision === "approve") + '"',
          ) +
          btn(
            "Reject",
            "reject",
            i,
            'aria-pressed="' + (r.decision === "reject") + '"',
          ) +
          "</div></div>"
        );
      })
      .join("");
    dlg.innerHTML =
      '<header class="inline"><h2 id="smartTitle">' +
      ["Smart publish", "Review each message", "Confirm publication"][phase] +
      "</h2>" +
      btn("Close", "close") +
      "</header>" +
      (!phase
        ? '<p>Paste a report or set of notices. Separate messages with a blank line or site heading. Your source stays in this tab until you refresh, sign out or start over.</p><label>Original source<textarea id="smartText" rows="10">' +
          esc(source) +
          "</textarea></label>" +
          btn(
            "Prepare messages",
            "split",
            "",
            'id="splitSmart" ' + (!source.trim() ? "disabled" : ""),
          )
        : '<div class="smartCols"><aside><b>Original source</b><pre>' +
          esc(source) +
          "</pre></aside><div>" +
          result +
          '</div></div><footer class="inline">' +
          btn("Start over", "again") +
          (phase === 1
            ? btn(
                "Preview approved",
                "preview",
                "",
                'id="previewSmart" ' + (!ready() ? "disabled" : ""),
              )
            : (pending
                ? btn("Edit review", "edit") +
                  btn(
                    (rows.some((r) => r.failed) ? "Retry " : "Publish ") +
                      pending +
                      " approved",
                    "publish",
                  )
                : "") +
              (rows.some((r) => r.done) ? btn("View inbox", "inbox") : "")) +
          "</footer>") +
      '<p role="status" id="smartStatus"></p>';
    dlg.scrollTop = focus < 0 ? 0 : hold;
    if (focus >= 0)
      dlg
        .querySelector(
          '[data-smart="' +
            rows[focus].decision +
            '"][data-index34="' +
            focus +
            '"]',
        )
        ?.focus({ preventScroll: true });
    else if (dlg.open)
      dlg.querySelector("button").focus({ preventScroll: true });
  }
  async function publish() {
    if (posting || busy || saving || !active()) return;
    posting = true;
    busy = true;
    dlg.setAttribute("aria-busy", "true");
    dlg.querySelectorAll("button").forEach((b) => (b.disabled = true));
    try {
      for (const r of rows) {
        if (!active()) break;
        if (r.done || r.decision !== "approve") continue;
        say("Publishing · " + r.title);
        const time = now(),
          x = {
            id: r.id,
            managementUpdate: true,
            site: r.site,
            audience: [],
            type: r.type,
            category: r.type,
            priority: r.priority,
            effective: r.effective,
            reviewOn: "",
            edition: 1,
            status: "Active",
            title: r.title,
            summary: r.summary,
            submittedBy: person(),
            createdAt: time,
            date: localDate(),
            updated: localDate(),
            attachments: [],
            ackRequired: r.ack,
            acknowledgements: [],
            thread: [],
            history: [
              stamp(time) +
                " — Published by " +
                person() +
                " · " +
                batch +
                " · source line " +
                r.line,
            ],
          };
        try {
          const exists = item(r.id);
          r.done = exists
            ? isManagement(exists) &&
              [
                "summary",
                "title",
                "site",
                "type",
                "priority",
                "effective",
                "ackRequired",
              ].every((k) => exists[k] === x[k])
            : teamMode
              ? await teamWrite("publish", x)
              : commit([x, ...data], posts);
        } catch {
          r.done = false;
        }
        r.failed = !r.done;
      }
    } finally {
      posting = false;
      busy = false;
      dlg.setAttribute("aria-busy", "false");
      if (active()) {
        draw();
        const failed = rows.filter((r) => r.failed).length;
        say(
          rows.filter((r) => r.done).length +
            " published. " +
            (failed
              ? failed +
                " unconfirmed. Check the inbox and connection before retrying. Published messages are skipped."
              : "Rejected messages were excluded."),
        );
        render();
      }
    }
  }
  return { setup, clear };
})();
