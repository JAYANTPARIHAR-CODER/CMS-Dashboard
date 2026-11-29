"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Edit3 } from "lucide-react";

type PreviewData = {
  id?: string | null;
  title: string;
  slug: string;
  excerpt?: string;
  content: Record<string, any>;
  featuredImage?: { id: string; url: string; altText?: string; originalName?: string } | null;
  altText?: string;
};

function TipTapContent({ node }: { node: any }) {
  if (!node) return null;

  if (node.type === "text") {
    let text: ReactNode = node.text;
    const marks = Array.isArray(node.marks) ? node.marks : [];
    if (marks.some((mark: any) => mark.type === "bold")) text = <strong>{text}</strong>;
    if (marks.some((mark: any) => mark.type === "italic")) text = <em>{text}</em>;
    if (marks.some((mark: any) => mark.type === "link")) {
      const link = marks.find((mark: any) => mark.type === "link");
      text = <a href={link?.attrs?.href} target="_blank" rel="noreferrer">{text}</a>;
    }
    return text;
  }

  const children = (node.content || []).map((child: any, index: number) => (
    <TipTapContent key={index} node={child} />
  ));

  switch (node.type) {
    case "doc":
      return <>{children}</>;
    case "paragraph":
      return <p>{children}</p>;
    case "heading":
      if (node.attrs?.level === 2) return <h2>{children}</h2>;
      if (node.attrs?.level === 3) return <h3>{children}</h3>;
      if (node.attrs?.level === 4) return <h4>{children}</h4>;
      return <h1>{children}</h1>;
    case "bulletList":
      return <ul>{children}</ul>;
    case "orderedList":
      return <ol>{children}</ol>;
    case "listItem":
      return <li>{children}</li>;
    case "blockquote":
      return <blockquote>{children}</blockquote>;
    case "image":
      return (
        <img
          src={node.attrs?.src}
          alt={node.attrs?.alt || ""}
          className="max-w-full rounded-lg"
        />
      );
    case "hardBreak":
      return <br />;
    default:
      return <>{children}</>;
  }
}

export default function BlogPreviewPage() {
  const router = useRouter();
  const [preview, setPreview] = useState<PreviewData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("obrive-cms-blog-preview");
      if (!raw) {
        setError("No unsaved preview data is available. Return to the editor and try again.");
        return;
      }
      setPreview(JSON.parse(raw));
    } catch {
      setError("The preview data could not be read.");
    }
  }, []);

  function returnToEditor() {
    router.push(
      preview?.id
        ? `/dashboard/create-blog?blogId=${encodeURIComponent(preview.id)}`
        : "/dashboard/create-blog"
    );
  }

  if (error) {
    return (
      <div className="editor-card p-6">
        <p className="text-red-700">{error}</p>
        <button className="btn btn-outline mt-4" type="button" onClick={returnToEditor}>
          <ArrowLeft size={16} /> Back to editing
        </button>
      </div>
    );
  }

  if (!preview) return <div className="editor-card p-6">Loading preview...</div>;

  return (
    <>
      <div className="editor-page-header">
        <div>
          <h1 className="microgramma">Article preview</h1>
          <p>Unsaved changes are shown as they appear in the editor.</p>
        </div>
        <button className="btn btn-outline" type="button" onClick={returnToEditor}>
          <Edit3 size={16} /> Back to editing
        </button>
      </div>

      <article className="editor-card mx-auto max-w-3xl p-8">
        {preview.featuredImage?.url && (
          <img
            src={preview.featuredImage.url}
            alt={preview.altText || preview.featuredImage.altText || preview.title}
            className="mb-6 max-h-[420px] w-full rounded-lg object-cover"
          />
        )}
        <p className="mb-2 text-sm text-gray-500">/blog/{preview.slug}</p>
        <h1 className="microgramma mb-4">{preview.title}</h1>
        {preview.excerpt && <p className="mb-6 text-lg text-gray-600">{preview.excerpt}</p>}
        <div className="blog-preview-content">
          <TipTapContent node={preview.content} />
        </div>
      </article>
    </>
  );
}
