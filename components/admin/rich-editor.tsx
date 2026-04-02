"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import Youtube from "@tiptap/extension-youtube";
import {
  Bold,
  Code2,
  Heading2,
  ImagePlus,
  Italic,
  Link2,
  List,
  Quote,
  Underline as UnderlineIcon,
  Video,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

function ToolbarButton({
  active,
  icon,
  label,
  onClick,
}: {
  active?: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      className={`inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm font-medium transition ${
        active
          ? "bg-[color:var(--ink)] text-[color:var(--paper)]"
          : "bg-[color:var(--paper)] text-[color:var(--ink)]"
      }`}
      onClick={onClick}
      type="button"
    >
      {icon}
      {label}
    </button>
  );
}

export function RichEditor({
  initialContent,
  initialText = "",
  htmlInputName = "contentHtml",
  textInputName = "contentText",
}: {
  initialContent: string;
  initialText?: string;
  htmlInputName?: string;
  textInputName?: string;
}) {
  const [html, setHtml] = useState(initialContent);
  const [text, setText] = useState(initialText);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({
        openOnClick: false,
      }),
      Image,
      Underline,
      Placeholder.configure({
        placeholder:
          "Write a serious revision. Mix headings, quotations, video, code, and documents where they strengthen the argument.",
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Youtube.configure({
        inline: false,
        controls: true,
        nocookie: true,
      }),
    ],
    content: initialContent,
    editorProps: {
      attributes: {
        class:
          "min-h-[22rem] rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] px-5 py-4 text-[color:var(--ink)] outline-none",
      },
    },
    onUpdate({ editor: nextEditor }) {
      setHtml(nextEditor.getHTML());
      setText(nextEditor.getText());
    },
  });

  if (!editor) {
    return null;
  }

  function insertLink() {
    const url = globalThis.prompt("Paste a URL");

    if (!url) {
      return;
    }

    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }

  function insertImage() {
    const url = globalThis.prompt("Paste an image URL");

    if (!url) {
      return;
    }

    editor.chain().focus().setImage({ src: url }).run();
  }

  function insertVideo() {
    const url = globalThis.prompt("Paste a YouTube URL");

    if (!url) {
      return;
    }

    editor.commands.setYoutubeVideo({
      src: url,
      width: 720,
      height: 405,
    });
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
      <Card className="space-y-4 p-5">
        <input name={htmlInputName} type="hidden" value={html} />
        <input name={textInputName} type="hidden" value={text} />
        <div className="flex flex-wrap gap-2">
          <ToolbarButton
            active={editor.isActive("heading", { level: 2 })}
            icon={<Heading2 className="size-4" />}
            label="H2"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          />
          <ToolbarButton
            active={editor.isActive("bold")}
            icon={<Bold className="size-4" />}
            label="Bold"
            onClick={() => editor.chain().focus().toggleBold().run()}
          />
          <ToolbarButton
            active={editor.isActive("italic")}
            icon={<Italic className="size-4" />}
            label="Italic"
            onClick={() => editor.chain().focus().toggleItalic().run()}
          />
          <ToolbarButton
            active={editor.isActive("underline")}
            icon={<UnderlineIcon className="size-4" />}
            label="Underline"
            onClick={() => editor.chain().focus().toggleUnderline().run()}
          />
          <ToolbarButton
            active={editor.isActive("bulletList")}
            icon={<List className="size-4" />}
            label="List"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          />
          <ToolbarButton
            active={editor.isActive("blockquote")}
            icon={<Quote className="size-4" />}
            label="Quote"
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
          />
          <ToolbarButton
            active={editor.isActive("codeBlock")}
            icon={<Code2 className="size-4" />}
            label="Code"
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          />
          <ToolbarButton icon={<Link2 className="size-4" />} label="Link" onClick={insertLink} />
          <ToolbarButton
            icon={<ImagePlus className="size-4" />}
            label="Image"
            onClick={insertImage}
          />
          <ToolbarButton icon={<Video className="size-4" />} label="YouTube" onClick={insertVideo} />
        </div>
        <EditorContent editor={editor} />
      </Card>
      <div className="space-y-4">
        <Card className="p-5">
          <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
            Editor output
          </p>
          <p className="mt-3 text-sm text-[color:var(--ink)]">
            {text.length} characters in current revision
          </p>
          <div className="mt-4 rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4 text-xs text-[color:var(--muted-ink)]">
            HTML is ready to store into `PostRevision.contentHtml`, while extracted text feeds search and reading-time estimates.
          </div>
          <Button
            className="mt-4 w-full"
            onClick={() => navigator.clipboard.writeText(html)}
            type="button"
            variant="secondary"
          >
            Copy HTML Snapshot
          </Button>
        </Card>
        <Card className="p-5">
          <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
            Editorial checklist
          </p>
          <ul className="mt-3 space-y-2 text-sm text-[color:var(--ink)]">
            <li>Lead with a clear claim.</li>
            <li>Separate evidence from interpretation.</li>
            <li>Embed media only where it advances the argument.</li>
            <li>Leave a revision note before sending to review.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
