
"use client";

import { useEffect } from "react";
import type { ComponentType, ReactNode } from "react";

import {
  EditorContent,
  useEditor,
} from "@tiptap/react";

import type { JSONContent } from "@tiptap/core";

import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";

import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code,
  Minus,
  Link as LinkIcon,
  Image as ImageIcon,
  Undo,
  Redo,
  Pilcrow,
  Unlink,
} from "lucide-react";

type TipTapEditorProps = {
  content: JSONContent | Record<string, any> | null;
  onChange: (content: JSONContent) => void;
};

// Compatibility wrapper for React/TipTap JSX type differences.
const CompatibleEditorContent =
  EditorContent as unknown as ComponentType<any>;

const EMPTY_DOCUMENT: JSONContent = {
  type: "doc",
  content: [
    {
      type: "paragraph",
    },
  ],
};

export default function TipTapEditor({
  content,
  onChange,
}: TipTapEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,

    extensions: [
      StarterKit,
      Underline,

      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        HTMLAttributes: {
          target: "_blank",
          rel: "noopener noreferrer",
          class: "editor-link",
        },
      }),

      Image.configure({
        inline: false,
        allowBase64: false,
        HTMLAttributes: {
          class: "editor-image",
        },
      }),
    ],

    content: content || EMPTY_DOCUMENT,

    editorProps: {
      attributes: {
        class:
          "tiptap-content min-h-[350px] w-full px-6 py-5 outline-none focus:outline-none",
        spellcheck: "true",
      },
    },

    onUpdate: ({ editor }) => {
      onChange(editor.getJSON());
    },
  });

  // Load content when editing an existing blog.
  useEffect(() => {
    if (!editor || !content) return;

    const currentContent = JSON.stringify(editor.getJSON());
    const incomingContent = JSON.stringify(content);

    if (currentContent !== incomingContent) {
      editor.commands.setContent(content as JSONContent, {
        emitUpdate: false,
      });
    }
  }, [editor, content]);

  if (!editor) {
    return (
      <div className="min-h-[350px] p-6 text-sm text-gray-400">
        Loading editor...
      </div>
    );
  }

  const buttonClass = (active = false) =>
    `flex h-9 min-w-9 items-center justify-center rounded-md px-2 transition-colors ${
      active
        ? "bg-[#b2eee1] text-[#06483f]"
        : "text-[#58716c] hover:bg-[#e9f5f1]"
    }`;

  const ToolButton = ({
    title,
    active = false,
    disabled = false,
    onClick,
    children,
  }: {
    title: string;
    active?: boolean;
    disabled?: boolean;
    onClick: () => void;
    children: ReactNode;
  }) => (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className={`${buttonClass(active)} ${
        disabled ? "cursor-not-allowed opacity-30" : ""
      }`}
    >
      {children}
    </button>
  );

  const addLink = () => {
    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt(
      "Enter URL:",
      previousUrl || "https://"
    );

    if (url === null) return;

    if (!url.trim()) {
      editor.chain().focus().unsetLink().run();
      return;
    }

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run();
  };

  const addImage = () => {
    const url = window.prompt("Enter image URL:");

    if (!url?.trim()) return;

    try {
      const parsed = new URL(url.trim());

      if (!["http:", "https:"].includes(parsed.protocol)) {
        window.alert("Please enter a valid HTTP or HTTPS image URL.");
        return;
      }

      editor.chain().focus().setImage({ src: parsed.href }).run();
    } catch {
      window.alert("Please enter a valid image URL.");
    }
  };

  return (
    <div className="overflow-hidden rounded-b-xl border border-[#dce9e5] bg-white">
      {/* Formatting toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-[#e2ece8] bg-[#f8fbfa] px-3 py-2">
        <ToolButton
          title="Bold"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold size={17} />
        </ToolButton>

        <ToolButton
          title="Italic"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic size={17} />
        </ToolButton>

        <ToolButton
          title="Underline"
          active={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <UnderlineIcon size={17} />
        </ToolButton>

        <ToolButton
          title="Strikethrough"
          active={editor.isActive("strike")}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <Strikethrough size={17} />
        </ToolButton>

        <div className="mx-1 h-6 w-px bg-[#dce9e5]" />

        <ToolButton
          title="Paragraph"
          active={editor.isActive("paragraph")}
          onClick={() => editor.chain().focus().setParagraph().run()}
        >
          <Pilcrow size={17} />
        </ToolButton>

        <ToolButton
          title="Heading 1"
          active={editor.isActive("heading", { level: 1 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()
          }
        >
          <Heading1 size={18} />
        </ToolButton>

        <ToolButton
          title="Heading 2"
          active={editor.isActive("heading", { level: 2 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
        >
          <Heading2 size={18} />
        </ToolButton>

        <ToolButton
          title="Heading 3"
          active={editor.isActive("heading", { level: 3 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
        >
          <Heading3 size={18} />
        </ToolButton>

        <div className="mx-1 h-6 w-px bg-[#dce9e5]" />

        <ToolButton
          title="Bullet list"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List size={18} />
        </ToolButton>

        <ToolButton
          title="Numbered list"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered size={18} />
        </ToolButton>

        <ToolButton
          title="Blockquote"
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote size={17} />
        </ToolButton>

        <ToolButton
          title="Code block"
          active={editor.isActive("codeBlock")}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        >
          <Code size={17} />
        </ToolButton>

        <ToolButton
          title="Horizontal divider"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
        >
          <Minus size={18} />
        </ToolButton>

        <div className="mx-1 h-6 w-px bg-[#dce9e5]" />

        <ToolButton
          title="Add link"
          active={editor.isActive("link")}
          onClick={addLink}
        >
          <LinkIcon size={17} />
        </ToolButton>

        <ToolButton
          title="Remove link"
          disabled={!editor.isActive("link")}
          onClick={() => editor.chain().focus().unsetLink().run()}
        >
          <Unlink size={17} />
        </ToolButton>

        <ToolButton
          title="Insert image URL"
          onClick={addImage}
        >
          <ImageIcon size={17} />
        </ToolButton>

        <div className="mx-1 h-6 w-px bg-[#dce9e5]" />

        <ToolButton
          title="Undo"
          disabled={!editor.can().undo()}
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo size={17} />
        </ToolButton>

        <ToolButton
          title="Redo"
          disabled={!editor.can().redo()}
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo size={17} />
        </ToolButton>
      </div>

      {/* Rich text editor */}
      <CompatibleEditorContent editor={editor} />

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-[#edf2ef] bg-[#fbfdfc] px-5 py-2 text-xs text-[#879891]">
        <span>Rich text editor · Tiptap</span>
        <span>JSON content enabled</span>
      </div>

      {/* Editor styles */}
      <style jsx global>{`
        .tiptap-content {
          color: #173e38;
          font-size: 15px;
          line-height: 1.8;
          min-height: 350px;
        }

        .tiptap-content p {
          margin: 0 0 14px;
        }

        .tiptap-content h1 {
          font-size: 2rem;
          font-weight: 700;
          line-height: 1.25;
          margin: 24px 0 14px;
        }

        .tiptap-content h2 {
          font-size: 1.6rem;
          font-weight: 700;
          line-height: 1.3;
          margin: 22px 0 12px;
        }

        .tiptap-content h3 {
          font-size: 1.25rem;
          font-weight: 700;
          margin: 18px 0 10px;
        }

        .tiptap-content ul {
          list-style: disc;
          padding-left: 28px;
          margin: 12px 0;
        }

        .tiptap-content ol {
          list-style: decimal;
          padding-left: 28px;
          margin: 12px 0;
        }

        .tiptap-content li {
          margin: 5px 0;
        }

        .tiptap-content blockquote {
          border-left: 4px solid #9de6d6;
          padding-left: 18px;
          margin: 18px 0;
          color: #647d76;
        }

        .tiptap-content pre {
          background: #103d35;
          color: #ffffff;
          padding: 16px;
          border-radius: 8px;
          overflow-x: auto;
          margin: 16px 0;
        }

        .tiptap-content code {
          background: #edf5f2;
          padding: 2px 5px;
          border-radius: 4px;
        }

        .tiptap-content pre code {
          background: transparent;
          padding: 0;
        }

        .tiptap-content a {
          color: #078c79;
          text-decoration: underline;
        }

        .tiptap-content img {
          display: block;
          max-width: 100%;
          height: auto;
          border-radius: 8px;
          margin: 18px 0;
        }

        .tiptap-content hr {
          border: none;
          border-top: 1px solid #dce9e5;
          margin: 24px 0;
        }

        .tiptap-content p.is-editor-empty:first-child::before {
          content: "Start writing your article here...";
          color: #a0b0aa;
          float: left;
          height: 0;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}
