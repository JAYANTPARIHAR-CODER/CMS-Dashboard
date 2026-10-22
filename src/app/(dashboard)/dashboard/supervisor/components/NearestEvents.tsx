"use client";

import { ChevronDown, ChevronUp, Clock, Plus } from "lucide-react";
import { useState } from "react";
import AddEventDialog from "@/components/dashboard/AddEventDialog";

interface EventItem {
  id: string;
  title: string;
  time: string;
  priority: "high" | "medium" | "low";
  duration?: string;
  borderColor: string;
}

interface NearestEventsProps {
  events?: EventItem[];
  setActiveSection: (key: string) => void;
  onEventCreated?: () => void;
}

export default function NearestEvents({
  events = [],
  setActiveSection,
  onEventCreated,
}: NearestEventsProps) {
  const [isAddEventOpen, setIsAddEventOpen] = useState(false);

  const getPriorityIcon = (priority: string) => {
    if (priority === "high") {
      return <ChevronUp className="w-4 h-4 text-green-500" />;
    }
    return <ChevronDown className="w-4 h-4 text-green-500" />;
  };

  return (
    <div className="flex h-full w-full flex-col">
      <div className="mb-2 flex items-center justify-between border-b border-gray-200 pb-2">
        <h3 className="text-sm font-bold text-gray-900">Nearest Events</h3>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsAddEventOpen(true)}
            className="inline-flex items-center gap-1 rounded-lg bg-[#eef7ff] px-2 py-1 text-[11px] font-semibold text-[#073933] hover:bg-[#dceeff] transition-colors"
          >
            <Plus className="h-3 w-3" />
            Add Event
          </button>

          <button
            onClick={() => setActiveSection("calender")}
            className="flex items-center gap-1 text-xs font-semibold text-teal-600 transition hover:text-teal-700"
          >
            View all
            <svg
              className="w-3 h-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pe-1">
        {events.length === 0 ? (
          <p className="text-center text-xs text-gray-500 py-4">
            No upcoming events
          </p>
        ) : (
          events.map((event) => (
            <div
              key={event.id}
              className="cursor-pointer overflow-hidden rounded-lg border border-[#e8f0fb] bg-white shadow-sm transition hover:bg-gray-50"
              style={{
                borderLeftWidth: "4px",
                borderLeftColor:
                  event.borderColor === "bg-blue-500" ? "#3b82f6" : "#a855f7",
              }}
            >
              <div className="flex items-start gap-3 p-3">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[#eef7ff] text-[#073933]">
                  <Clock className="h-4 w-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-gray-900 line-clamp-2">
                        {event.title}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-500">
                        {event.time}
                      </p>
                    </div>

                    <div className="mt-0.5 flex-shrink-0">
                      {getPriorityIcon(event.priority)}
                    </div>
                  </div>

                  {event.duration ? (
                    <div className="mt-2 flex items-center gap-1 text-[9px] font-medium text-gray-600">
                      <Clock className="h-3 w-3" />
                      <span>{event.duration}</span>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <AddEventDialog
        isOpen={isAddEventOpen}
        onClose={() => setIsAddEventOpen(false)}
        onEventAdded={() => {
          setIsAddEventOpen(false);
          if (onEventCreated) onEventCreated();
        }}
      />
    </div>
  );
}
