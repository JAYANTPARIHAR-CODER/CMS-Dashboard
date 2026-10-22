"use client";
import type { EventContentArg, EventDropArg } from "@fullcalendar/core";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api"; // Or use your relative path
// import ProfileNotifications from '@app/(dashboard)/dashboard/employee/components/ProfileNotifications'

import { AlignLeft, Clock, MapPin, Trash2, User } from "lucide-react";
import AddEventDialog from "./AddEventDialog";
import ConfirmationAlert from "@/components/ConfirmationAlert";
import { showToast } from "@/lib/toast";

export default function Calendar() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventDescription, setNewEventDescription] = useState("");
  const [newEventLocation, setNewEventLocation] = useState("");
  const [newEventDuration, setNewEventDuration] = useState("1h");
  const [newEventTrend, setNewEventTrend] = useState("up");
  const [eventToDelete, setEventToDelete] = useState<string | null>(null);

  // 1. Keep your state but start with an empty array
  const [events, setEvents] = useState<any[]>([]);

  // Fetch current user
  const fetchUser = useCallback(async () => {
    try {
      const response = await apiFetch("/auth/me");
      const result = await response.json();
      if (result.success) {
        setCurrentUser(result.data);
      }
    } catch (error) {
      console.error("Failed to fetch user:", error);
    }
  }, []);

  // 2. Create a function to fetch tasks from the backend
  const fetchCalendarTasks = useCallback(async () => {
    try {
      // Calls your new backend route
      const response = await apiFetch("/calendar/tasks");
      const result = await response.json();

      if (result.success && result.data) {
        // 3. Map your Postgres 'tasks' to FullCalendar 'Event' format
        const formattedEvents = result.data.map((task: any) => ({
          id: String(task.id),
          title: task.title,
          start: task.deadline, // Use the deadline field from your database
          allDay: true, // You can configure this based on your database times
          extendedProps: {
            description: task.description,
            location: task.location,
            created_by: task.created_by,
            duration: "1h", // Default fallback
            trend: task.status === "completed" ? "up" : "down",
            color: task.status === "completed" ? "#60a5fa" : "#c084fc",
          },
        }));

        setEvents(formattedEvents);
      }
    } catch (error) {
      console.error("Failed to load calendar tasks:", error);
    }
  }, []);

  // 4. Fetch the events when the component loads
  useEffect(() => {
    fetchUser();
    fetchCalendarTasks();
  }, [fetchCalendarTasks, fetchUser]);
  const openAddEventModal = (dateStr?: string) => {
    setSelectedDate(dateStr || new Date().toISOString().split("T")[0]);
    setNewEventTitle("");
    setNewEventDescription("");
    setNewEventLocation("");
    setIsModalOpen(true);
  };

  // CREATE EVENT (Click on date)
  const handleDateClick = (arg: { dateStr: string }) => {
    openAddEventModal(arg.dateStr);
  };

  // VIEW EVENT DETAILS (Click on event)
  const handleEventClick = (info: any) => {
    setSelectedEvent({
      id: info.event.id,
      title: info.event.title,
      start: info.event.startStr,
      ...info.event.extendedProps,
    });
    setIsDetailModalOpen(true);
  };

  const handleSaveEvent = async () => {
    if (!newEventTitle.trim()) {
      showToast.warning("Please enter a title for the event");
      return;
    }

    try {
      const response = await apiFetch("/calendar/tasks", {
        method: "POST",
        body: JSON.stringify({
          title: newEventTitle,
          description: newEventDescription,
          location: newEventLocation,
          deadline: selectedDate,
          status: "pending",
          created_by: currentUser?.id,
        }),
      });

      const result = await response.json();
      if (result.success) {
        setEvents([
          ...events,
          {
            id: String(result.data.id),
            title: newEventTitle,
            start: selectedDate,
            allDay: true,
            extendedProps: {
              description: newEventDescription,
              location: newEventLocation,
              created_by: currentUser?.id,
              status: "pending",
              color: "#073933",
            },
          },
        ]);
        setIsModalOpen(false);
        showToast.success("Event created successfully");
      } else {
        showToast.error(result.message || "Failed to create event");
      }
    } catch (error) {
      console.error("Failed to create task:", error);
      showToast.error(error, "Failed to create event. Please try again.");
    }
  };

  // DRAG & DROP
  const handleEventDrop = async (info: EventDropArg) => {
    const eventCreatedBy = info.event.extendedProps.created_by;

    // Check if the current user is the creator
    if (
      currentUser &&
      eventCreatedBy &&
      Number(currentUser.id) !== Number(eventCreatedBy)
    ) {
      showToast.warning("Only the person who created this event can reschedule it.");
      info.revert();
      return;
    }

    try {
      const response = await apiFetch(`/calendar/tasks/${info.event.id}`, {
        method: "PUT",
        body: JSON.stringify({
          deadline: info.event.startStr,
        }),
      });

      const result = await response.json();
      if (result.success) {
        // Update local state
        setEvents(
          events.map((e) =>
            e.id === info.event.id ? { ...e, start: info.event.startStr } : e,
          ),
        );
        showToast.success("Event date updated");
      } else {
        showToast.error(result.message || "Failed to update event date");
        info.revert();
      }
    } catch (error) {
      console.error("Failed to update task:", error);
      showToast.error(error, "Failed to update event date");
      info.revert();
    }
  };

  const confirmDeleteEvent = async () => {
    if (!eventToDelete) return;
    const eventId = eventToDelete;

    try {
      const response = await apiFetch(`/calendar/tasks/${eventId}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (result.success) {
        setEvents(events.filter((e) => e.id !== eventId));
        setIsDetailModalOpen(false);
        setEventToDelete(null);
        showToast.success("Event deleted from calendar");
      } else {
        showToast.error(result.message || "Failed to delete event");
      }
    } catch (error) {
      console.error("Failed to delete event:", error);
      showToast.error(error, "Failed to delete event");
    }
  };

  const renderEventContent = (eventInfo: EventContentArg) => {
    const { duration, trend, color } = eventInfo.event.extendedProps || {};

    return (
      <div
        style={{ borderLeftColor: color || "#073933", borderLeftWidth: "3px" }}
        className="flex flex-col p-1.5 bg-[#F4F9FD] hover:bg-[#eef7ff] rounded-lg w-full overflow-hidden shadow-2xs border border-slate-100 transition"
      >
        <div className="font-bold text-xs text-[#073933] truncate leading-tight tracking-tight">
          {eventInfo.event.title}
        </div>
        {duration && (
          <div className="text-[10px] text-gray-500 font-medium flex items-center mt-1">
            {duration}
            {trend === "up" ? (
              <svg
                className="w-3 h-3 text-amber-500 ms-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M5 10l7-7m0 0l7 7m-7-7v18"
                ></path>
              </svg>
            ) : (
              <svg
                className="w-3 h-3 text-emerald-600 ms-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 14l-7 7m0 0l-7-7m7 7V3"
                ></path>
              </svg>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="relative flex h-full min-h-0 flex-1 flex-col gap-3 p-3 overflow-hidden">
      <style>{`
        .fc .fc-toolbar.fc-header-toolbar {
          padding: 0.25rem;
          margin-bottom: 0.5rem;
        }
        .fc .fc-toolbar-title {
          font-size: 0.95rem;
          font-weight: 700;
          color: #073933;
          margin: 0 0.75rem;
        }
        .fc .fc-toolbar-chunk {
          display: flex !important;
          align-items: center;
          justify-content: center;
        }
        .fc .fc-button-group {
          display: flex;
          align-items: center;
          gap: 2px;
        }
        .fc .fc-button-primary {
          background-color: #f4f9fd !important;
          border: 1px solid #e2e8f0 !important;
          color: #073933 !important;
          box-shadow: none !important;
          padding: 0.25rem 0.6rem;
          border-radius: 10px !important;
          font-weight: 600;
          font-size: 0.75rem;
          transition: all 0.2s;
        }
        .fc .fc-button-primary:not(:disabled):active,
        .fc .fc-button-primary:not(:disabled):hover {
          background-color: #073933 !important;
          color: #ffffff !important;
          border-color: #073933 !important;
        }
        .fc .fc-button .fc-icon {
          font-size: 1.1rem;
        }
        .fc-theme-standard th {
          background: #ffffff;
          font-weight: 700;
          color: #64748b;
          font-size: 0.75rem;
          text-align: center;
          padding: 0.4rem 0;
        }
        .fc-theme-standard td, .fc-theme-standard th {
          border-color: #f1f5f9;
        }
        .fc .fc-daygrid-day-top {
          flex-direction: row;
          padding: 0.4rem;
        }
        .fc .fc-daygrid-day-number {
          padding: 0;
          font-size: 0.8rem;
          color: #64748b;
          font-weight: 600;
        }
        .fc .fc-daygrid-day-events {
          padding: 0 0.35rem 0.35rem 0.35rem !important;
        }
        .fc-col-header-cell-cushion {
          background: #f8fafc;
          padding: 2px 10px;
          border-radius: 9999px;
          display: inline-block;
          font-size: 0.75rem;
          font-weight: 700;
          color: #073933;
        }
        .fc .fc-day-today {
          background-color: #f0fdf4 !important;
        }
        .fc-h-event {
          background-color: transparent !important;
          border: transparent !important;
        }
      `}</style>
      <div className="flex items-center justify-between shrink-0 mb-1 px-1">
        {/* <p className="text-xs text-slate-500 font-medium">
          Calendar schedule & tasks
        </p> */}

        <button
          onClick={() => openAddEventModal()}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-[#073933] hover:bg-[#0b534b] px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition-colors cursor-pointer"
        >
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 4v16m8-8H4"
            ></path>
          </svg>
          Add Event
        </button>
      </div>

      <div className="flex-1 min-h-0 w-full overflow-hidden rounded-2xl bg-white p-3 shadow-2xs border border-slate-100 flex flex-col">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: "",
            center: "prev title next",
            right: "",
          }}
          editable={true}
          selectable={true}
          events={events}
          dateClick={handleDateClick}
          eventClick={handleEventClick}
          eventDrop={handleEventDrop}
          eventContent={renderEventContent}
          height="100%"
          dayHeaderFormat={{ weekday: "short" }}
        />
      </div>

      {/* Add Event Modal */}
      <AddEventDialog
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchCalendarTasks}
        defaultDate={selectedDate}
        currentUserId={currentUser?.id}
      />

      {/* Event Details Modal */}
      {isDetailModalOpen && selectedEvent && (
        <div className="text-sm fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-xl animate-in fade-in zoom-in-95 duration-200">
            <div
              className={`h-2 w-full ${selectedEvent.trend === "up" ? "bg-blue-400" : "bg-purple-400"}`}
            />

            <div className="flex items-center justify-between px-6 py-4">
              <h2 className="text-xl font-bold text-gray-800">
                {selectedEvent.title}
              </h2>
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-gray-100"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  ></path>
                </svg>
              </button>
            </div>

            <div className="px-6 pb-6 space-y-5">
              <div className="flex items-center gap-3 text-gray-600">
                <div className="p-2 bg-gray-50 rounded-lg">
                  <Clock className="h-4 w-4 text-gray-400" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-bold text-gray-400">
                    Date & Time
                  </p>
                  <p className="text-sm font-medium">
                    {new Date(selectedEvent.start).toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>

              {selectedEvent.location && (
                <div className="flex items-center gap-3 text-gray-600">
                  <div className="p-2 bg-gray-50 rounded-lg">
                    <MapPin className="h-4 w-4 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-bold text-gray-400">
                      Location
                    </p>
                    <p className="text-sm font-medium">
                      {selectedEvent.location}
                    </p>
                  </div>
                </div>
              )}

              {selectedEvent.description && (
                <div className="flex gap-3 text-gray-600">
                  <div className="p-2 bg-gray-50 rounded-lg h-fit">
                    <AlignLeft className="h-4 w-4 text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] uppercase tracking-wider font-bold text-gray-400">
                      Description
                    </p>
                    <p className="text-sm font-medium leading-relaxed">
                      {selectedEvent.description}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 text-gray-600">
                <div className="p-2 bg-gray-50 rounded-lg">
                  <User className="h-4 w-4 text-gray-400" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-bold text-gray-400">
                    Created By
                  </p>
                  <p className="text-sm font-medium">
                    {Number(selectedEvent.created_by) ===
                      Number(currentUser?.id)
                      ? "You"
                      : `User ID: ${selectedEvent.created_by}`}
                  </p>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center rounded-b-2xl">
              {Number(selectedEvent.created_by) === Number(currentUser?.id) ? (
                <button
                  onClick={() => setEventToDelete(selectedEvent.id)}
                  className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              ) : (
                <div />
              )}

              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#073933] hover:bg-[#0b534b] rounded-xl transition shadow-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmationAlert
        isOpen={Boolean(eventToDelete)}
        title="Delete Calendar Event?"
        description="Are you sure you want to remove this event from your calendar? This action cannot be undone."
        type="warning"
        confirmLabel="Delete Event"
        cancelLabel="Cancel"
        onConfirm={confirmDeleteEvent}
        onCancel={() => setEventToDelete(null)}
      />
    </div>
  );
}
