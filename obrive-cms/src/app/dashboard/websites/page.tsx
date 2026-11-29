"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Globe, Shield } from "lucide-react";

type WebsiteRecord = {
  id: string;
  name: string;
  domain: string;
  baseUrl: string;
  platform: string;
  isActive: boolean;
  stats: {
    live: number;
    draft: number;
    scheduled: number;
  };
};

function isWebsiteRecord(value: unknown): value is WebsiteRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  const stats = record.stats as Record<string, unknown> | undefined;
  return (
    typeof record.id === "string" &&
    typeof record.name === "string" &&
    typeof record.domain === "string" &&
    typeof record.baseUrl === "string" &&
    typeof record.isActive === "boolean" &&
    Boolean(stats) &&
    typeof stats?.live === "number" &&
    typeof stats.draft === "number" &&
    typeof stats.scheduled === "number"
  );
}

function isObriveDomain(value: string) {
  return value
    .trim()
    .replace(/^https?:\/\//i, "")
    .split(/[/?#]/, 1)[0]
    .replace(/^www\./i, "")
    .toLowerCase() === "obrive.com";
}

export default function WebsitesPage() {
  const [websites, setWebsites] = useState<WebsiteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadWebsites() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/cms/websites", {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        const result: unknown = await response.json();
        if (!result || typeof result !== "object") {
          throw new Error("The CMS returned an invalid websites response.");
        }
        const payload = result as Record<string, unknown>;

        if (!response.ok || payload.success === false) {
          throw new Error(
            typeof payload.message === "string"
              ? payload.message
              : "Unable to load websites."
          );
        }
        if (
          !Array.isArray(payload.data) ||
          !payload.data.every(isWebsiteRecord)
        ) {
          throw new Error("The CMS returned an invalid websites response.");
        }

        const websiteRecords = payload.data.filter(isWebsiteRecord);
        setWebsites(
          websiteRecords.filter((website) => isObriveDomain(website.domain))
        );
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load websites."
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadWebsites();
    return () => controller.abort();
  }, []);

  const totals = useMemo(
    () =>
      websites.reduce(
        (result, website) => ({
          live: result.live + website.stats.live,
          draft: result.draft + website.stats.draft,
          scheduled: result.scheduled + website.stats.scheduled,
        }),
        { live: 0, draft: 0, scheduled: 0 }
      ),
    [websites]
  );

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="microgramma">Websites</h1>
          <p>Obrive.com publishing destination and its current CMS status.</p>
        </div>
      </div>

      {loading ? (
        <div className="panel p-6 text-gray-500">Loading website data...</div>
      ) : error ? (
        <div className="panel p-6 text-red-700" role="alert">{error}</div>
      ) : websites.length === 0 ? (
        <div className="panel p-6 text-gray-500">
          No Obrive.com website record was returned by the CMS.
        </div>
      ) : (
        <>
          <div className="websites-toolbar">
            <div className="summary-text">
              {websites.length} destination · {totals.live} published · {totals.draft} draft · {totals.scheduled} scheduled
            </div>
          </div>

          <div className="websites-grid">
            {websites.map((site) => (
              <div key={site.id} className="website-card">
                <div className="web-card-header">
                  <div className="web-logo">O</div>
                  <div className="web-title-group">
                    <h3 className="microgramma">{site.domain}</h3>
                    <p className="michroma">{site.platform || "Platform not specified"}</p>
                  </div>
                </div>

                <div className="web-connection-row">
                  <div className="connected-badge">
                    {site.isActive ? "Active" : "Inactive"}
                  </div>
                  <div className="connection-type">
                    {site.isActive
                      ? "Available for CMS publishing"
                      : "Unavailable for CMS publishing"}
                  </div>
                </div>

                <div className="web-stats">
                  <div className="web-stat-item">
                    <h4 className="michroma">{site.stats.live}</h4>
                    <p>Published</p>
                  </div>
                  <div className="web-stat-item">
                    <h4 className="michroma">{site.stats.draft}</h4>
                    <p>Draft assignments</p>
                  </div>
                  <div className="web-stat-item">
                    <h4 className="michroma">{site.stats.scheduled}</h4>
                    <p>Scheduled</p>
                  </div>
                </div>

                <div className="web-sync">
                  <Shield size={14} />
                  {site.isActive ? "Database status: Active" : "Database status: Inactive"}
                </div>

                <div className="web-actions">
                  <a
                    href={site.baseUrl}
                    className="view-live-link michroma"
                    target="_blank"
                    rel="noreferrer"
                  >
                    View live <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="info-banner">
        <Globe size={18} />
        Connection health and synchronization timestamps are not provided by the CMS backend. Website status and destination counts above come from the database.
      </div>
    </>
  );
}
