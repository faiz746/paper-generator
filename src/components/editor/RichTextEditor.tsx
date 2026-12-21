"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import Placeholder from "@tiptap/extension-placeholder";
import { NodeSelection } from "@tiptap/pm/state";
import { useState } from "react";
import {
  MathDisplay,
  MathInline,
} from "@/components/editor/math-extensions";
import {
  EquationEditor,
  type EquationInsertPayload,
} from "@/components/editor/EquationEditor";
import "katex/dist/katex.min.css";

type Props = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  compact?: boolean;
};

type EquationSession = {
  latex: string;
  display: boolean;
  editing: boolean;
};

function ToolbarButton({
  active,
  onClick,
  children,
  title,
}: {
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  title: string;
}) {
  return (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
        active
          ? "bg-[#1e4d8c] text-white"
          : "bg-white text-[#334155] hover:bg-[#eef3fa]"
      }`}
    >
      {children}
    </button>
  );
}

function readSelectedMath(editor: NonNullable<ReturnType<typeof useEditor>>): {
  latex: string;
  display: boolean;
} | null {
  const { selection } = editor.state;
  if (selection instanceof NodeSelection) {
    const node = selection.node;
    if (node.type.name === "mathInline") {
      return { latex: String(node.attrs.latex || ""), display: false };
    }
    if (node.type.name === "mathDisplay") {
      return { latex: String(node.attrs.latex || ""), display: true };
    }
  }
  return null;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Type here…",
  compact = false,
}: Props) {
  const [equationSession, setEquationSession] =
    useState<EquationSession | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        codeBlock: false,
        blockquote: false,
        horizontalRule: false,
        bulletList: false,
        orderedList: false,
        listItem: false,
      }),
      Underline,
      Subscript,
      Superscript,
      Placeholder.configure({ placeholder }),
      MathInline,
      MathDisplay,
    ],
    content: value || "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: compact
          ? "rich-editor-content min-h-[2.5rem] px-2 py-1.5 text-sm focus:outline-none"
          : "rich-editor-content min-h-[4.5rem] px-3 py-2 text-sm focus:outline-none",
      },
      handleDOMEvents: {
        dblclick: (view, event) => {
          const coords = view.posAtCoords({
            left: event.clientX,
            top: event.clientY,
          });
          if (!coords) return false;
          const $pos = view.state.doc.resolve(coords.inside);
          for (let depth = $pos.depth; depth > 0; depth--) {
            const node = $pos.node(depth);
            if (
              node.type.name === "mathInline" ||
              node.type.name === "mathDisplay"
            ) {
              const pos = $pos.before(depth);
              view.dispatch(
                view.state.tr.setSelection(
                  NodeSelection.create(view.state.doc, pos)
                )
              );
              setEquationSession({
                latex: String(node.attrs.latex || ""),
                display: node.type.name === "mathDisplay",
                editing: true,
              });
              return true;
            }
          }
          // Atom at exact pos
          const at = view.state.doc.nodeAt(coords.pos);
          if (
            at &&
            (at.type.name === "mathInline" || at.type.name === "mathDisplay")
          ) {
            view.dispatch(
              view.state.tr.setSelection(
                NodeSelection.create(view.state.doc, coords.pos)
              )
            );
            setEquationSession({
              latex: String(at.attrs.latex || ""),
              display: at.type.name === "mathDisplay",
              editing: true,
            });
            return true;
          }
          return false;
        },
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  function openEquationPanel() {
    if (!editor) return;
    const selected = readSelectedMath(editor);
    if (selected) {
      setEquationSession({
        latex: selected.latex,
        display: selected.display,
        editing: true,
      });
      return;
    }
    setEquationSession({
      latex: "",
      display: false,
      editing: false,
    });
  }

  function applyEquation({ latex, display }: EquationInsertPayload) {
    if (!editor || !latex.trim()) return;

    const selected = readSelectedMath(editor);
    const chain = editor.chain().focus();

    if (selected || equationSession?.editing) {
      // Replace selected math node (or insert if selection lost)
      if (editor.state.selection instanceof NodeSelection) {
        const { from } = editor.state.selection;
        chain
          .deleteSelection()
          .insertContentAt(from, {
            type: display ? "mathDisplay" : "mathInline",
            attrs: { latex: latex.trim() },
          })
          .run();
      } else if (display) {
        chain.insertMathDisplay(latex.trim()).run();
      } else {
        chain.insertMathInline(latex.trim()).run();
      }
    } else if (display) {
      chain.insertMathDisplay(latex.trim()).run();
    } else {
      chain.insertMathInline(latex.trim()).run();
    }

    setEquationSession(null);
  }

  if (!editor) {
    return (
      <div className="rounded-xl border border-[#d7d0c2] bg-white px-3 py-2 text-sm text-zinc-400">
        Loading editor…
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#d7d0c2] bg-white shadow-[0_1px_0_rgba(255,255,255,0.8)] focus-within:border-[#1e4d8c] focus-within:shadow-[0_0_0_3px_rgba(30,77,140,0.12)]">
      <div className="flex flex-wrap gap-1 border-b border-[#ece4d6] bg-[#f8f4ec] px-2 py-1.5">
        <ToolbarButton
          title="Bold"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          B
        </ToolbarButton>
        <ToolbarButton
          title="Italic"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <span className="italic">I</span>
        </ToolbarButton>
        <ToolbarButton
          title="Underline"
          active={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <span className="underline">U</span>
        </ToolbarButton>
        <ToolbarButton
          title="Subscript"
          active={editor.isActive("subscript")}
          onClick={() => editor.chain().focus().toggleSubscript().run()}
        >
          X₂
        </ToolbarButton>
        <ToolbarButton
          title="Superscript"
          active={editor.isActive("superscript")}
          onClick={() => editor.chain().focus().toggleSuperscript().run()}
        >
          X²
        </ToolbarButton>
        <ToolbarButton title="Equation" onClick={openEquationPanel}>
          Equation
        </ToolbarButton>
      </div>

      {equationSession ? (
        <EquationEditor
          key={`${equationSession.editing}-${equationSession.latex}-${equationSession.display}`}
          initialLatex={equationSession.latex}
          initialDisplay={equationSession.display}
          editing={equationSession.editing}
          onInsert={applyEquation}
          onCancel={() => setEquationSession(null)}
        />
      ) : null}

      <EditorContent editor={editor} />
    </div>
  );
}
