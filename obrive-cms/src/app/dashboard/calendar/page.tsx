"use client";

import {
  Plus,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Globe,
  Calendar as CalendarIcon,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { getAllCmsBlogs } from "@/lib/cms-posts";

type CalendarEventStatus =
  | "SCHEDULED"
  | "PUBLISHED"
  | "DRAFT"
  | "FAILED";

interface CalendarEvent {
  id: string;
  blogId: string;
  title: string;
  status: CalendarEventStatus;
  timestamp: number;
  websiteId: string;
  websiteName: string;
}

interface CalendarDay {
  date: Date;
  dateKey: string;
  isCurrentMonth: boolean;
  isToday: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isObriveDomain(value: unknown): boolean {
  if (typeof value !== "string") return false;
  return value
    .trim()
    .replace(/^https?:\/\//i, "")
    .split(/[/?#]/, 1)[0]
    .replace(/^www\./i, "")
    .toLowerCase() === "obrive.com";
}

function getTimestamp(value: unknown): number | null {
  if (typeof value !== "string" || value.trim() === "") return null;

  const normalizedValue = value.trim();
  const isoDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(normalizedValue);
  const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalizedValue);
  const utcValue = isoDateOnly
    ? `${normalizedValue}T00:00:00Z`
    : /^\d{4}-\d{2}-\d{2}T/.test(normalizedValue) && !hasTimezone
      ? `${normalizedValue}Z`
      : normalizedValue;
  const timestamp = Date.parse(utcValue);
  return Number.isNaN(timestamp) ? null : timestamp;
}

function getDateKey(date: Date): string {
  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0"),
  ].join("-");
}

function getTimestampDateKey(timestamp: number): string {
  return getDateKey(new Date(timestamp));
}

function getCalendarEvents(value: unknown): CalendarEvent[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item, blogIndex) => {
    if (!isRecord(item) || typeof item.id !== "string") return [];
    if (typeof item.title !== "string" || item.title.trim() === "") return [];
    if (String(item.status).toUpperCase() === "ARCHIVED") return [];

    const blogId = item.id;
    const title = item.title;
    const destinations = Array.isArray(item.destinations)
      ? item.destinations
      : [];

    return destinations.flatMap((destination, destinationIndex) => {
      if (!isRecord(destination)) return [];

      const status = String(destination.status || "").toUpperCase();
      if (
        status !== "SCHEDULED" &&
        status !== "PUBLISHED" &&
        status !== "DRAFT" &&
        status !== "FAILED"
      ) {
        return [];
      }

      const website = isRecord(destination.website)
        ? destination.website
        : null;
      if (!isObriveDomain(website?.domain)) return [];
      const websiteId =
        typeof destination.websiteId === "string"
          ? destination.websiteId
          : typeof website?.id === "string"
            ? website.id
            : "";
      const websiteName =
        (typeof website?.domain === "string" && website.domain) ||
        (typeof website?.name === "string" && website.name) ||
        "Unknown website";

      let timestamp: number | null = null;
      if (status === "SCHEDULED") {
        timestamp = getTimestamp(destination.scheduledAt);
      } else if (status === "PUBLISHED") {
        timestamp = getTimestamp(destination.publishedAt);
      } else if (status === "DRAFT") {
        timestamp = getTimestamp(item.updatedAt);
      } else {
        timestamp =
          getTimestamp(destination.scheduledAt) ??
          getTimestamp(destination.publishedAt);
      }

      if (timestamp === null) return [];

      const eventStatus: CalendarEventStatus = status;
      const destinationId =
        typeof destination.id === "string"
          ? destination.id
          : `${blogId}-${blogIndex}-${destinationIndex}`;

      return [
        {
          id: `${destinationId}-${eventStatus}`,
          blogId,
          title,
          status: eventStatus,
          timestamp,
          websiteId,
          websiteName,
        },
      ];
    });
  });
}

function formatUtcTime(timestamp: number): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(timestamp);
}

function formatUtcDate(timestamp: number): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(timestamp);
}

function getMonthDays(year: number, month: number): CalendarDay[] {
  const firstDay = new Date(Date.UTC(year, month, 1));
  const mondayOffset = (firstDay.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const dayCount = Math.ceil((mondayOffset + daysInMonth) / 7) * 7;
  const today = new Date();
  const todayKey = getDateKey(
    new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
    )
  );

  return Array.from({ length: dayCount }, (_, index) => {
    const date = new Date(
      Date.UTC(year, month, index - mondayOffset + 1)
    );

    return {
      date,
      dateKey: getDateKey(date),
      isCurrentMonth: date.getUTCMonth() === month,
      isToday: getDateKey(date) === todayKey,
    };
  });
}

export default function ContentCalendarPage() {
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return { year: now.getUTCFullYear(), month: now.getUTCMonth() };
  });
  const [blogs, setBlogs] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedWebsite, setSelectedWebsite] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const reloadRef = useRef<() => void>(() => {});

  useEffect(() => {
    let active = true;
    let requestInFlight = false;

    async function loadBlogs(showLoading: boolean) {
      if (requestInFlight) return;
      requestInFlight = true;

      if (showLoading) setLoading(true);
      setError("");

      try {
        const result: unknown = await getAllCmsBlogs();
        if (!Array.isArray(result)) {
          throw new Error("The CMS returned an invalid blogs response.");
        }

        if (active) setBlogs(result);
      } catch (loadError) {
        console.error("Content calendar loading error:", loadError);
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load calendar data."
          );
        }
      } finally {
        requestInFlight = false;
        if (active && showLoading) setLoading(false);
      }
    }

    const refresh = () => {
      void loadBlogs(false);
    };

    reloadRef.current = () => {
      void loadBlogs(true);
    };

    void loadBlogs(true);
    window.addEventListener("focus", refresh);

    return () => {
      active = false;
      window.removeEventListener("focus", refresh);
    };
  }, []);

  const events = useMemo(() => getCalendarEvents(blogs), [blogs]);

  const websites = useMemo(() => {
    const websiteMap = new Map<string, string>();

    events.forEach((event) => {
      if (event.websiteId) {
        websiteMap.set(event.websiteId, event.websiteName);
      }
    });

    return Array.from(websiteMap, ([id, name]) => ({ id, name })).sort(
      (a, b) => a.name.localeCompare(b.name)
    );
  }, [events]);

  const statusOptions = useMemo(
    () =>
      (["SCHEDULED", "PUBLISHED", "DRAFT", "FAILED"] as const).filter(
        (status) => events.some((event) => event.status === status)
      ),
    [events]
  );

  const filteredEvents = useMemo(
    () =>
      events.filter(
        (event) =>
          (selectedWebsite === "all" ||
            event.websiteId === selectedWebsite) &&
          (selectedStatus === "all" || event.status === selectedStatus)
      ),
    [events, selectedStatus, selectedWebsite]
  );

  const eventsByDate = useMemo(() => {
    const grouped = new Map<string, CalendarEvent[]>();

    filteredEvents.forEach((event) => {
      const dateKey = getTimestampDateKey(event.timestamp);
      const dayEvents = grouped.get(dateKey) || [];
      dayEvents.push(event);
      grouped.set(dateKey, dayEvents);
    });

    return grouped;
  }, [filteredEvents]);

  const calendarDays = useMemo(
    () => getMonthDays(month.year, month.month),
    [month]
  );

  const upcomingPosts = useMemo(() => {
    const now = Date.now();

    return filteredEvents
      .filter(
        (event) => event.status === "SCHEDULED" && event.timestamp >= now
      )
      .sort((a, b) => a.timestamp - b.timestamp);
  }, [filteredEvents]);

  const scheduledThisMonth = filteredEvents.filter((event) => {
    const date = new Date(event.timestamp);
    return (
      event.status === "SCHEDULED" &&
      date.getUTCFullYear() === month.year &&
      date.getUTCMonth() === month.month
    );
  }).length;

  function changeMonth(offset: number) {
    setMonth((current) => {
      const date = new Date(
        Date.UTC(current.year, current.month + offset, 1)
      );
      return { year: date.getUTCFullYear(), month: date.getUTCMonth() };
    });
  }

  function goToToday() {
    const now = new Date();
    setMonth({ year: now.getUTCFullYear(), month: now.getUTCMonth() });
  }

  const monthLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(month.year, month.month, 1)));

  return (
    <>
      <div className="calendar-page-header">
        <div>
          <h1 className="microgramma">Content Calendar</h1>
          <p>Plan the story. Keep every destination in rhythm.</p>
        </div>
        <div className="welcome-actions">
          <Link href="/dashboard/create-blog" className="btn btn-mint">
            <Plus size={16} /> Create blog
          </Link>
        </div>
      </div>

      <div className="calendar-toolbar">
        <div className="filter-group">
          <div
            className="media-select"
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <Globe size={14} />
            <select
              aria-label="Filter by website"
              value={selectedWebsite}
              onChange={(event) => setSelectedWebsite(event.target.value)}
              style={{
                appearance: "none",
                background: "transparent",
                border: 0,
                color: "inherit",
                font: "inherit",
                outline: "none",
              }}
            >
              <option value="all">All websites</option>
              {websites.map((website) => (
                <option key={website.id} value={website.id}>
                  {website.name}
                </option>
              ))}
            </select>
            <ChevronDown size={14} />
          </div>

          <div
            className="media-select"
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <select
              aria-label="Filter by editorial state"
              value={selectedStatus}
              onChange={(event) => setSelectedStatus(event.target.value)}
              style={{
                appearance: "none",
                background: "transparent",
                border: 0,
                color: "inherit",
                font: "inherit",
                outline: "none",
              }}
            >
              <option value="all">All editorial states</option>
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0) + status.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
            <ChevronDown size={14} />
          </div>
        </div>

        <div className="legend-group">
          <div className="legend-item michroma">
            <div className="legend-dot published"></div> Published
          </div>
          <div className="legend-item michroma">
            <div className="legend-dot scheduled"></div> Scheduled
          </div>
          {statusOptions.includes("DRAFT") && (
            <div className="legend-item michroma">
              <div className="legend-dot draft"></div> Draft
            </div>
          )}
          {statusOptions.includes("FAILED") && (
            <div className="legend-item michroma">
              <div className="legend-dot draft"></div> Failed
            </div>
          )}
          <span style={{ color: "#a0aaa5" }}>
            All times <span className="michroma">UTC</span>
          </span>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          style={{
            color: "#b42318",
            marginBottom: 16,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <AlertCircle size={16} />
          <span>{error}</span>
          <button
            type="button"
            className="page-btn"
            onClick={() => reloadRef.current()}
          >
            Retry
          </button>
        </div>
      )}

      <div className="calendar-layout">
        <div>
          <div className="calendar-container">
            <div className="calendar-top-nav">
              <div className="month-selector">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => changeMonth(-1)}
                  style={{
                    padding: 0,
                    border: 0,
                    background: "transparent",
                    lineHeight: 0,
                  }}
                >
                  <ChevronLeft size={18} />
                </button>
                <span>{monthLabel}</span>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => changeMonth(1)}
                  style={{
                    padding: 0,
                    border: 0,
                    background: "transparent",
                    lineHeight: 0,
                  }}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
              <div className="calendar-view-btns">
                <button
                  type="button"
                  className="page-btn"
                  onClick={goToToday}
                >
                  Today
                </button>
                <button type="button" className="page-btn">
                  Month <ChevronDown size={12} />
                </button>
              </div>
            </div>

            <div className="calendar-grid">
              <div className="calendar-day-header">MON</div>
              <div className="calendar-day-header">TUE</div>
              <div className="calendar-day-header">WED</div>
              <div className="calendar-day-header">THU</div>
              <div className="calendar-day-header">FRI</div>
              <div className="calendar-day-header">SAT</div>
              <div className="calendar-day-header">SUN</div>

              {calendarDays.map((day) => {
                const dayEvents = eventsByDate.get(day.dateKey) || [];
                const cellClasses = [
                  "calendar-cell",
                  !day.isCurrentMonth && "empty",
                  day.isToday && "today",
                ]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <div className={cellClasses} key={day.dateKey}>
                    <span className="cell-date">
                      {day.date.getUTCDate()}
                    </span>
                    {dayEvents.map((event) => {
                      const statusClass =
                        event.status === "FAILED"
                          ? "failed draft"
                          : event.status.toLowerCase();
                      const eventLabel =
                        event.status === "DRAFT"
                          ? `DRAFT · UPDATED ${formatUtcTime(event.timestamp)}`
                          : `${event.status} · ${formatUtcTime(event.timestamp)}`;

                      return (
                        <Link
                          key={event.id}
                          href={`/dashboard/create-blog?blogId=${encodeURIComponent(
                            event.blogId
                          )}`}
                          className={`cal-event ${statusClass}`}
                          style={{ display: "block", textDecoration: "none" }}
                          title={`${event.title} - ${event.websiteName}`}
                        >
                          <strong>{eventLabel}</strong>
                          {event.title}
                          <span>{event.websiteName}</span>
                        </Link>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="calendar-banner" role="status">
            <CalendarIcon size={16} />
            {loading
              ? "Loading CMS calendar data..."
              : `${scheduledThisMonth} scheduled destination deliveries this month. Draft entries use their last-updated date, not a publication date.`}
          </div>
        </div>

        <div>
          <div className="side-panel">
            <h2 className="microgramma">Up next</h2>
            <p className="subtitle">Confirmed publishing queue · UTC</p>

            {loading && (
              <div className="upnext-item">
                <div className="upnext-title">Loading scheduled posts...</div>
              </div>
            )}

            {!loading && upcomingPosts.length === 0 && (
              <div className="upnext-item">
                <div className="upnext-title">
                  No upcoming scheduled posts
                </div>
                <div className="upnext-meta">
                  Scheduled destinations matching your filters will appear
                  here.
                </div>
              </div>
            )}

            {!loading &&
              upcomingPosts.slice(0, 3).map((event) => (
                <div className="upnext-item" key={event.id}>
                  <div className="upnext-header">
                    <span className="upnext-date michroma">
                      {formatUtcDate(event.timestamp).toUpperCase()} ·{" "}
                      {formatUtcTime(event.timestamp)} UTC
                    </span>
                    <span
                      className="status status-scheduled"
                      style={{ padding: "2px 8px", fontSize: "9px" }}
                    >
                      Scheduled
                    </span>
                  </div>
                  <div className="upnext-title">{event.title}</div>
                  <div className="upnext-meta">{event.websiteName}</div>
                  <div className="upnext-status">
                    <CheckCircle2 size={12} />
                    Destination status: Scheduled
                  </div>
                </div>
              ))}

            <Link
              href="/dashboard/scheduled-posts"
              className="btn btn-outline"
              style={{ width: "100%", marginTop: 16 }}
            >
              <ArrowRight size={14} /> View all {upcomingPosts.length}{" "}
              scheduled posts
            </Link>
          </div>

          <div className="side-panel">
            <h2 className="microgramma">Editorial focus</h2>
            <div className="focus-title">
              No editorial tasks or review milestones available
            </div>
            <div className="focus-desc">
              The existing calendar task API exposes generic tasks without a
              blog link or editorial marker, so no tasks can be identified
              safely as editorial.
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
