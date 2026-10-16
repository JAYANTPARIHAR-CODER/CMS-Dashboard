"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { showToast } from "@/lib/toast";

interface AddEventDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  onEventAdded?: () => void;
  defaultDate?: string;
  currentUserId?: string | number;
}

export default function AddEventDialog({
  isOpen,
  onClose,
  onSuccess,
  onEventAdded,
  defaultDate,
  currentUserId,
}: AddEventDialogProps) {
  const todayStr = new Date().toISOString().split("T")[0];
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState(defaultDate || todayStr);
  const [duration, setDuration] = useState("1h");
  const [priority, setPriority] = useState<"high" | "medium" | "low">("medium");
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast.warning("Please enter a title for the event");
      return;
    }

    try {
      setSaving(true);
      const res = await apiFetch("/calendar/tasks", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || undefined,
          location: location.trim() || undefined,
          deadline: date,
          duration: duration,
          priority: priority,
          status: "pending",
          created_by: currentUserId || undefined,
        }),
      });

      const result = await res.json();
      if (res.ok && (result.success || result.data)) {
        showToast.success("Event created successfully");
        setTitle("");
        setDescription("");
        setLocation("");
        onClose();
        onSuccess?.();
        onEventAdded?.();
      } else {
        showToast.error(result.message || "Failed to create event");
      }
    } catch (err) {
      console.error("Failed to create event:", err);
      showToast.error(err, "Failed to create event. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 font-michroma">
            Add New Event
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Event Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Strategy Review & Sync"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 shadow-2xs transition-all focus:border-[#073933] focus:ring-2 focus:ring-[#073933]/15 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-2xs transition-all focus:border-[#073933] focus:ring-2 focus:ring-[#073933]/15 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Duration
              </label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-2xs transition-all focus:border-[#073933] focus:ring-2 focus:ring-[#073933]/15 focus:outline-none"
              >
                <option value="30m">30 minutes</option>
                <option value="1h">1 hour</option>
                <option value="2h">2 hours</option>
                <option value="3h">3 hours</option>
                <option value="All Day">All Day</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Location / Link
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Conference Room A or Google Meet"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 placeholder-slate-400 shadow-2xs transition-all focus:border-[#073933] focus:ring-2 focus:ring-[#073933]/15 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Priority
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["low", "medium", "high"] as const).map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => setPriority(p)}
                  className={`py-1.5 px-3 rounded-xl text-xs font-semibold capitalize border transition-all ${
                    priority === p
                      ? p === "high"
                        ? "bg-red-50 text-red-700 border-red-300 ring-2 ring-red-100"
                        : p === "medium"
                          ? "bg-amber-50 text-amber-700 border-amber-300 ring-2 ring-amber-100"
                          : "bg-emerald-50 text-emerald-700 border-emerald-300 ring-2 ring-emerald-100"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add agenda, notes or briefing..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 placeholder-slate-400 shadow-2xs transition-all focus:border-[#073933] focus:ring-2 focus:ring-[#073933]/15 focus:outline-none resize-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center rounded-xl bg-[#073933] px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0b534b] active:scale-95 transition-all disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
