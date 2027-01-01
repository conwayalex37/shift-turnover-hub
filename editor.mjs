import * as Y from "yjs";
import {
  Awareness,
  encodeAwarenessUpdate,
  applyAwarenessUpdate,
} from "y-protocols/awareness";
import {
  ySyncPlugin,
  yCursorPlugin,
  yUndoPlugin,
  undo,
  redo,
  yXmlFragmentToProsemirrorJSON,
} from "y-prosemirror";
import { Schema, DOMSerializer } from "prosemirror-model";
import { EditorState } from "prosemirror-state";
import { EditorView } from "prosemirror-view";
import { schema as basic } from "prosemirror-schema-basic";
import {
  addListNodes,
  wrapInList,
  splitListItem,
  liftListItem,
} from "prosemirror-schema-list";
import { tableNodes, tableEditing, goToNextCell } from "prosemirror-tables";
import { baseKeymap, toggleMark, setBlockType } from "prosemirror-commands";
import { keymap } from "prosemirror-keymap";
import sanitize from "dompurify";
const schema = new Schema({
  nodes: addListNodes(
    basic.spec.nodes.remove("image"),
    "paragraph block*",
    "block",
  ).append(tableNodes({ tableGroup: "block", cellContent: "block+" })),
  marks: basic.spec.marks.remove("link"),
});
const n = schema.nodes;
const enc = (bytes) => {
  let s = "";
  for (let i = 0; i < bytes.length; i += 16000)
    s += String.fromCharCode(...bytes.subarray(i, i + 16000));
  return btoa(s);
};
const dec = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const txt = (d) => d.textBetween(0, d.content.size, "\n", "\n");
const remote = {};
window.richText = (json) => {
  try {
    const wrap = document.createElement("div");
    wrap.append(
      DOMSerializer.fromSchema(schema).serializeFragment(
        schema.nodeFromJSON(json).content,
      ),
    );
    return sanitize.sanitize(wrap.innerHTML, {
      ALLOWED_TAGS:
        "p h1 h2 h3 h4 h5 h6 ol ul li blockquote pre code strong em br hr table tbody tr td th".split(
          " ",
        ),
      ALLOWED_ATTR: ["colspan", "rowspan", "start"],
    });
  } catch {
    return "";
  }
};
window.readVersion = (edits) => {
  const temp = new Y.Doc(),
    frag = temp.getXmlFragment("report");
  try {
    for (const e of edits) Y.applyUpdate(temp, dec(e.delta));
    return {
      json: yXmlFragmentToProsemirrorJSON(frag),
      files: temp.getArray("files").toArray(),
    };
  } finally {
    temp.destroy();
  }
};
window.combineEdits = (values) => enc(Y.mergeUpdates(values.map(dec)));
window.ROCeditor = (target, name, send, fileHandler) => {
  const doc = new Y.Doc(),
    aw = new Awareness(doc),
    frag = doc.getXmlFragment("report"),
    files = doc.getArray("files"),
    chat = doc.getArray("comments");
  aw.setLocalStateField("user", {
    name,
    color: ["#0c756c", "#8d4291", "#5165b2", "#ac4f3a"][doc.clientID % 4],
  });
  let locked = true;
  const bold = toggleMark(schema.marks.strong),
    italic = toggleMark(schema.marks.em);
  const view = new EditorView(target, {
    state: EditorState.create({
      schema,
      plugins: [
        ySyncPlugin(frag),
        yCursorPlugin(aw),
        yUndoPlugin(),
        tableEditing(),
        keymap({
          "Mod-b": bold,
          "Mod-i": italic,
          "Mod-z": undo,
          "Mod-y": redo,
          "Mod-Shift-z": redo,
          Enter: splitListItem(n.list_item),
          Tab: goToNextCell(1),
          "Shift-Tab": goToNextCell(-1),
        }),
        keymap(baseKeymap),
      ],
    }),
    editable: () => !locked,
    attributes: {
      role: "textbox",
      "aria-label": "Shared shift notes",
      "aria-multiline": "true",
    },
    handlePaste(_, e) {
      if (e.clipboardData?.files.length) {
        fileHandler([...e.clipboardData.files]);
        return true;
      }
    },
    handleDrop(_, e) {
      if (e.dataTransfer?.files.length) {
        fileHandler([...e.dataTransfer.files]);
        return true;
      }
    },
  });
  const commands = {
    Bold: bold,
    Italic: italic,
    Heading: setBlockType(n.heading, { level: 2 }),
    Paragraph: setBlockType(n.paragraph),
    "• List": wrapInList(n.bullet_list),
    "1. List": wrapInList(n.ordered_list),
    Outdent: liftListItem(n.list_item),
    Undo: undo,
    Redo: redo,
    Table: () => {
      const row = () =>
        n.table_row.create(
          null,
          Array.from({ length: 3 }, () => n.table_cell.createAndFill()),
        );
      view.dispatch(
        view.state.tr.replaceSelectionWith(
          n.table.create(null, [row(), row(), row()]),
        ),
      );
      return true;
    },
  };
  doc.on("update", (delta, origin) => {
    if (origin !== remote) send(enc(delta));
  });
  return {
    files,
    chat,
    commands: Object.keys(commands),
    run(k) {
      if (!locked) {
        const res = commands[k](view.state, view.dispatch);
        view.focus();
        return res;
      }
    },
    add(str) {
      if (!locked) {
        const d = view.state.doc;
        view.dispatch(
          view.state.tr
            .insert(
              d.content.size,
              str
                .split("\n")
                .map((s) =>
                  n.paragraph.create(null, s ? [schema.text(s)] : []),
                ),
            )
            .scrollIntoView(),
        );
        view.focus();
      }
    },
    apply(s) {
      Y.applyUpdate(doc, dec(s), remote);
    },
    text: () => txt(view.state.doc),
    json: () => view.state.doc.toJSON(),
    lock(b) {
      if (b !== locked) {
        locked = b;
        view.setProps({ editable: () => !locked });
      }
    },
    cursor: () => enc(encodeAwarenessUpdate(aw, [doc.clientID])),
    see(s) {
      try {
        applyAwarenessUpdate(aw, dec(s), remote);
      } catch {}
    },
    restore(old) {
      doc.transact(() => {
        view.dispatch(
          view.state.tr.replaceWith(
            0,
            view.state.doc.content.size,
            schema.nodeFromJSON(old.json).content,
          ),
        );
        files.delete(0, files.length);
        files.push(old.files);
      });
    },
    destroy() {
      view.destroy();
      aw.destroy();
      doc.destroy();
    },
  };
};
