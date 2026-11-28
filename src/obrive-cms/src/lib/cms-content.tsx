import type { ElementType, ReactNode } from "react";
import type { CmsContentNode } from "@/lib/cms-api";

function safeUrl(value: unknown) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return /^(https?:\/\/|\/)/i.test(trimmed) ? trimmed : null;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function serializeInlineHtml(node: CmsContentNode): string {
  if (node.type === "text") {
    let text = escapeHtml(node.text || "");
    for (const mark of [...(node.marks || [])].reverse()) {
      if (mark.type === "bold") text = `<strong>${text}</strong>`;
      if (mark.type === "italic") text = `<em>${text}</em>`;
      if (mark.type === "underline") text = `<u>${text}</u>`;
      if (mark.type === "strike") text = `<s>${text}</s>`;
      if (mark.type === "code") text = `<code>${text}</code>`;
      if (mark.type === "link") {
        const href = safeUrl(mark.attrs?.href);
        if (href) text = `<a href="${escapeHtml(href)}">${text}</a>`;
      }
    }
    return text;
  }

  if (node.type === "hardBreak") return "<br>";
  return (node.content || []).map(serializeInlineHtml).join("");
}

function serializeEditorHtml(node: CmsContentNode): string {
  const children = (node.content || []).map(serializeEditorHtml).join("");
  switch (node.type) {
    case "doc":
      return children;
    case "paragraph":
      return `<p>${(node.content || []).map(serializeInlineHtml).join("")}</p>`;
    case "heading": {
      const level =
        typeof node.attrs?.level === "number" &&
        node.attrs.level >= 1 &&
        node.attrs.level <= 6
          ? node.attrs.level
          : 2;
      return `<h${level}>${(node.content || []).map(serializeInlineHtml).join("")}</h${level}>`;
    }
    case "bulletList":
      return `<ul>${children}</ul>`;
    case "orderedList":
      return `<ol>${children}</ol>`;
    case "listItem":
      return `<li>${children}</li>`;
    case "blockquote":
      return `<blockquote>${children}</blockquote>`;
    case "codeBlock":
      return `<pre><code>${(node.content || []).map(serializeInlineHtml).join("")}</code></pre>`;
    case "horizontalRule":
      return "<hr>";
    case "image": {
      const src = safeUrl(node.attrs?.src);
      if (!src) return "";
      const alt = typeof node.attrs?.alt === "string" ? node.attrs.alt : "";
      const mediaId =
        typeof node.attrs?.mediaId === "string" ? node.attrs.mediaId : "";
      return `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" data-media-id="${escapeHtml(mediaId)}">`;
    }
    default:
      return children;
  }
}

function readInlineNodes(
  node: Node,
  activeMarks: CmsContentNode["marks"] = [],
): CmsContentNode[] {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent || "";
    return text ? [{ type: "text", text, marks: activeMarks }] : [];
  }
  if (!(node instanceof HTMLElement)) return [];

  const tag = node.tagName.toLowerCase();
  const markType: Record<string, string> = {
    strong: "bold",
    b: "bold",
    em: "italic",
    i: "italic",
    u: "underline",
    s: "strike",
    del: "strike",
    code: "code",
  };
  if (tag === "a") {
    const href = safeUrl(node.getAttribute("href"));
    if (href) {
      return Array.from(node.childNodes).flatMap((child) =>
        readInlineNodes(child, [
          ...activeMarks,
          { type: "link", attrs: { href } },
        ]),
      );
    }
  }
  if (markType[tag]) {
    return Array.from(node.childNodes).flatMap((child) =>
      readInlineNodes(child, [...activeMarks, { type: markType[tag] }]),
    );
  }
  if (tag === "br") return [{ type: "hardBreak" }];
  if (tag === "img") {
    const src = safeUrl(node.getAttribute("src"));
    if (!src) return [];
    return [
      {
        type: "image",
        attrs: {
          src,
          alt: node.getAttribute("alt") || "",
          mediaId: node.getAttribute("data-media-id") || null,
        },
      },
    ];
  }
  return Array.from(node.childNodes).flatMap((child) =>
    readInlineNodes(child, activeMarks),
  );
}

function readBlockNode(node: Node): CmsContentNode | null {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent?.trim();
    return text
      ? { type: "paragraph", content: [{ type: "text", text }] }
      : null;
  }
  if (!(node instanceof HTMLElement)) return null;

  const tag = node.tagName.toLowerCase();
  const blocks = Array.from(node.childNodes)
    .map(readBlockNode)
    .filter((child): child is CmsContentNode => child !== null);
  if (tag === "p") {
    return { type: "paragraph", content: readInlineNodesFromChildren(node) };
  }
  if (/^h[1-6]$/.test(tag)) {
    return {
      type: "heading",
      attrs: { level: Number(tag.slice(1)) },
      content: readInlineNodesFromChildren(node),
    };
  }
  if (tag === "ul" || tag === "ol") {
    return {
      type: tag === "ul" ? "bulletList" : "orderedList",
      content: blocks,
    };
  }
  if (tag === "li") return { type: "listItem", content: blocks };
  if (tag === "blockquote") return { type: "blockquote", content: blocks };
  if (tag === "pre") {
    return {
      type: "codeBlock",
      content: readInlineNodesFromChildren(node),
    };
  }
  if (tag === "hr") return { type: "horizontalRule" };
  if (tag === "br") return { type: "paragraph", content: [{ type: "hardBreak" }] };
  if (tag === "img") {
    const image = readInlineNodes(node)[0];
    return image || null;
  }
  if (tag === "div") {
    return { type: "paragraph", content: readInlineNodesFromChildren(node) };
  }
  return blocks.length === 1
    ? blocks[0]
    : { type: "paragraph", content: readInlineNodesFromChildren(node) };
}

function readInlineNodesFromChildren(element: HTMLElement) {
  return Array.from(element.childNodes).flatMap((child) =>
    readInlineNodes(child),
  );
}

function renderNode(node: CmsContentNode, key: string): ReactNode {
  if (node.type === "text") {
    let content: ReactNode = node.text || "";
    for (const mark of node.marks || []) {
      if (mark.type === "bold") content = <strong key={`${key}-bold`}>{content}</strong>;
      if (mark.type === "italic") content = <em key={`${key}-italic`}>{content}</em>;
      if (mark.type === "underline") content = <u key={`${key}-underline`}>{content}</u>;
      if (mark.type === "strike") content = <s key={`${key}-strike`}>{content}</s>;
      if (mark.type === "code") content = <code key={`${key}-code`}>{content}</code>;
      if (mark.type === "link") {
        const href = safeUrl(mark.attrs?.href);
        if (href) {
          content = (
            <a key={`${key}-link`} href={href} rel="noreferrer">
              {content}
            </a>
          );
        }
      }
    }
    return content;
  }

  const children = (node.content || []).map((child, index) =>
    renderNode(child, `${key}-${index}`),
  );
  switch (node.type) {
    case "doc":
      return <>{children}</>;
    case "paragraph":
      return <p key={key}>{children}</p>;
    case "heading": {
      const level =
        typeof node.attrs?.level === "number" &&
        node.attrs.level >= 1 &&
        node.attrs.level <= 6
          ? node.attrs.level
          : 2;
      const Heading = `h${level}` as ElementType;
      return <Heading key={key}>{children}</Heading>;
    }
    case "bulletList":
      return <ul key={key}>{children}</ul>;
    case "orderedList":
      return <ol key={key}>{children}</ol>;
    case "listItem":
      return <li key={key}>{children}</li>;
    case "blockquote":
      return <blockquote key={key}>{children}</blockquote>;
    case "codeBlock":
      return <pre key={key}><code>{children}</code></pre>;
    case "hardBreak":
      return <br key={key} />;
    case "horizontalRule":
      return <hr key={key} />;
    case "image": {
      const src = safeUrl(node.attrs?.src);
      if (!src) return null;
      const alt = typeof node.attrs?.alt === "string" ? node.attrs.alt : "";
      return <img key={key} src={src} alt={alt} />;
    }
    default:
      return <>{children}</>;
  }
}

export function contentToEditorHtml(content: CmsContentNode | null | undefined) {
  return content ? serializeEditorHtml(content) : "";
}

export function editorHtmlToContent(html: string): CmsContentNode {
  const document = new DOMParser().parseFromString(html, "text/html");
  return {
    type: "doc",
    content: Array.from(document.body.childNodes)
      .map(readBlockNode)
      .filter((child): child is CmsContentNode => child !== null),
  };
}

export function contentWordCount(content: CmsContentNode | null | undefined) {
  const collectText = (node: CmsContentNode): string =>
    node.type === "text"
      ? node.text || ""
      : (node.content || []).map(collectText).join(" ");
  const text = content ? collectText(content).trim() : "";
  return text ? text.split(/\s+/).length : 0;
}

export function CmsRichContent({
  content,
  className,
}: {
  content: CmsContentNode | null | undefined;
  className?: string;
}) {
  if (!content) return null;
  return (
    <div className={className}>
      {(content.content || []).map((node, index) =>
        renderNode(node, `node-${index}`),
      )}
    </div>
  );
}
