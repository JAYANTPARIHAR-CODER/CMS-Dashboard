import { ArrowLeft, Calendar, CheckCircle, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export const revalidate = 60; // ISR cache

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function getAsset(slug: string) {
  try {
    const res = await fetch(`${API_URL}/public/research/${slug}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error("Failed to fetch");
    }
    return res.json();
  } catch (err) {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const resolvedParams = await params;
  const asset = await getAsset(resolvedParams.slug);

  if (!asset) {
    return {
      title: "Not Found",
    };
  }

  return {
    title: `${asset.title} | Obrive Research`,
    description: asset.summary,
    alternates: {
      canonical:
        asset.canonicalUrl ||
        `https://obrive.com/resources/research/${asset.slug}`,
    },
  };
}

export default async function ResearchAssetPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = await params;
  const asset = await getAsset(resolvedParams.slug);

  if (!asset) {
    notFound();
  }

  // SEO JSON-LD
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: asset.title,
    description: asset.summary,
    datePublished: asset.created_at,
    dateModified: asset.updated_at,
    author: {
      "@type": "Organization",
      name: "Obrive Research",
    },
    publisher: {
      "@type": "Organization",
      name: "Obrive",
      logo: {
        "@type": "ImageObject",
        url: "https://obrive.com/logo.png",
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className="min-h-screen bg-gray-50 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center text-sm text-gray-500 mb-8 font-medium">
            <Link
              href="/resources"
              className="hover:text-[#073933] transition flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Resources
            </Link>
            <span className="mx-3">/</span>
            <span className="text-gray-900 truncate">
              Research: {asset.topic}
            </span>
          </nav>

          <article className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 sm:p-12 overflow-hidden">
            <header className="mb-12">
              <div className="flex items-center gap-3 mb-6">
                <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-emerald-100 flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5" />
                  Verified Research
                </span>
                <span className="text-gray-400 text-sm flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  {new Date(asset.updated_at).toLocaleDateString()}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#073933] tracking-tight leading-tight mb-6">
                {asset.title}
              </h1>

              <p className="text-lg text-gray-600 leading-relaxed">
                {asset.summary}
              </p>
            </header>

            <div className="prose prose-emerald max-w-none prose-p:text-gray-600 prose-headings:text-[#073933]">
              <h2 className="text-2xl font-bold mb-6">
                Key Statistics & Findings
              </h2>

              <div className="space-y-6">
                {asset.statistics.map((stat: any) => (
                  <div
                    key={stat.id}
                    className="bg-gray-50 rounded-2xl p-6 border border-gray-100"
                  >
                    <p className="text-gray-900 font-medium text-lg leading-relaxed mb-4">
                      "{stat.fact}"
                    </p>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500">Value:</span>
                        <span className="font-bold text-[#073933]">
                          {stat.value} {stat.unit || ""}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-gray-500">Source:</span>
                        <a
                          href={stat.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-blue-600 hover:text-blue-800 transition flex items-center gap-1"
                        >
                          {stat.sourceName}
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>

                      {stat.sourceYear && (
                        <div className="flex items-center gap-2">
                          <span className="text-gray-500">Year:</span>
                          <span className="font-medium text-gray-700">
                            {stat.sourceYear}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <footer className="mt-16 pt-8 border-t border-gray-100 text-sm text-gray-500 text-center">
              <p>
                This research asset was compiled by Obrive using verified
                primary sources.
              </p>
            </footer>
          </article>
        </div>
      </main>
    </>
  );
}
