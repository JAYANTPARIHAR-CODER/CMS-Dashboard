"use client";

import { AlertCircle, BookOpen, Loader2, Play, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export default function ResearchAssetsSection() {
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // PR Pack Modal State
  const [isPrPackModalOpen, setIsPrPackModalOpen] = useState(false);
  const [journalistRequest, setJournalistRequest] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [prPackResult, setPrPackResult] = useState<any | null>(null);
  const [prPackError, setPrPackError] = useState<string | null>(null);

  useEffect(() => {
    fetchAssets();
  }, []);

  const fetchAssets = async () => {
    try {
      setLoading(true);
      const res = await apiFetch("/oblink/research/assets");
      if (!res.ok) throw new Error("Failed to fetch research assets");
      const data = await res.json();
      setAssets(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePrPack = async () => {
    if (!journalistRequest.trim()) return;

    try {
      setIsGenerating(true);
      setPrPackError(null);
      setPrPackResult(null);

      const res = await apiFetch("/oblink/research/pr-pack", {
        method: "POST",
        body: JSON.stringify({ journalistRequest }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Generation failed");
      }

      const data = await res.json();
      setPrPackResult(data);
    } catch (err: any) {
      setPrPackError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#073933] flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Research Assets
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Manage source-backed statistics and facts.
          </p>
        </div>

        <button
          onClick={() => setIsPrPackModalOpen(true)}
          className="bg-[#073933] hover:bg-[#073933]/90 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-sm transition"
        >
          <Play className="w-4 h-4" />
          Generate PR Pack
        </button>
      </div>

      {error ? (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl text-sm border border-red-100 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p>{error}</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50/50 text-gray-500 font-medium">
                <tr>
                  <th className="px-6 py-4">Title / Topic</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Language</th>
                  <th className="px-6 py-4">Statistics</th>
                  <th className="px-6 py-4">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {assets.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-12 text-center text-gray-400"
                    >
                      No research assets found.
                    </td>
                  </tr>
                ) : (
                  assets.map((asset) => (
                    <tr
                      key={asset.id}
                      className="hover:bg-gray-50/50 transition"
                    >
                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-900">
                          {asset.title}
                        </div>
                        <div className="text-gray-500 text-xs mt-0.5">
                          {asset.topic}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                            asset.status === "PUBLISHED"
                              ? "bg-green-50 text-green-700 border-green-200"
                              : asset.status === "DRAFT"
                                ? "bg-gray-50 text-gray-700 border-gray-200"
                                : asset.status === "VALIDATION_FAILED"
                                  ? "bg-red-50 text-red-700 border-red-200"
                                  : "bg-blue-50 text-blue-700 border-blue-200"
                          }`}
                        >
                          {asset.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600 uppercase">
                        {asset.language}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {asset._count?.statistics || 0}
                      </td>
                      <td className="px-6 py-4 text-gray-500">
                        {new Date(asset.updated_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PR Pack Generator Modal */}
      {isPrPackModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                Generate PR Research Pack
              </h3>
              <button
                onClick={() => setIsPrPackModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition"
              >
                &times;
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Journalist Request
                </label>
                <textarea
                  value={journalistRequest}
                  onChange={(e) => setJournalistRequest(e.target.value)}
                  className="w-full h-32 rounded-xl border border-gray-200 p-3 text-sm focus:ring-2 focus:ring-[#073933] focus:border-[#073933] outline-none transition resize-none"
                  placeholder="Paste the journalist's query or prompt here..."
                />
              </div>

              {prPackError && (
                <div className="bg-red-50 text-red-700 p-3 rounded-xl text-sm border border-red-100">
                  {prPackError}
                </div>
              )}

              {prPackResult && (
                <div className="space-y-4">
                  <div className="bg-blue-50/50 rounded-xl p-4 border border-blue-100/50">
                    <h4 className="text-sm font-bold text-blue-900 mb-1">
                      Extracted Topic
                    </h4>
                    <p className="text-sm text-blue-800">
                      {prPackResult.topic}
                    </p>
                  </div>

                  <div className="bg-emerald-50/50 rounded-xl p-4 border border-emerald-100/50">
                    <h4 className="text-sm font-bold text-emerald-900 mb-2">
                      Verified Statistics
                    </h4>
                    {prPackResult.verifiedStatistics &&
                    prPackResult.verifiedStatistics.length > 0 ? (
                      <ul className="space-y-2">
                        {prPackResult.verifiedStatistics.map(
                          (stat: any, i: number) => (
                            <li
                              key={i}
                              className="text-sm text-emerald-800 bg-white rounded-lg p-3 border border-emerald-100"
                            >
                              <strong>Fact:</strong> {stat.fact} <br />
                              <a
                                href={stat.sourceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs text-blue-600 hover:underline mt-1 inline-block"
                              >
                                Source: {stat.sourceName}
                              </a>
                            </li>
                          ),
                        )}
                      </ul>
                    ) : (
                      <p className="text-sm text-gray-500 italic">
                        No verified statistics found for this topic.
                      </p>
                    )}
                  </div>

                  <div className="bg-amber-50/50 rounded-xl p-4 border border-amber-100/50">
                    <h4 className="text-sm font-bold text-amber-900 mb-1">
                      Knowledge Gaps
                    </h4>
                    <ul className="list-disc pl-5 text-sm text-amber-800 space-y-1">
                      {prPackResult.expertKnowledgeGaps?.map(
                        (gap: string, i: number) => (
                          <li key={i}>{gap}</li>
                        ),
                      )}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-end gap-3">
              <button
                onClick={() => setIsPrPackModalOpen(false)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-200 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleGeneratePrPack}
                disabled={isGenerating || !journalistRequest.trim()}
                className="bg-[#073933] hover:bg-[#073933]/90 disabled:opacity-50 disabled:cursor-not-allowed text-white px-5 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-2"
              >
                {isGenerating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Generate PR Pack"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
