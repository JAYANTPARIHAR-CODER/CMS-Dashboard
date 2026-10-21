"use client";

import { motion } from "framer-motion";
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  FileText,
  MessageSquare,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  TrendingUp,
  User,
  Users,
  Video,
  X,
} from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";
import SkeletonLoading from "@/components/SkelitonLoading";
import { apiFetch } from "@/lib/api";

interface Deal {
  id: number;
  title: string;
  value: number | string;
  currency: string;
  stage_id: number;
  close_date?: string | null;
  company?: { id: number; name: string } | null;
  contact?: { id: number; name: string; email: string } | null;
  owner?: { id: number; name: string; avatar_url?: string | null } | null;
}

interface Stage {
  id: number;
  name: string;
  position: number;
  color?: string | null;
  totalValue?: number;
  dealCount?: number;
  deals: Deal[];
}

interface CompanyOption {
  id: number;
  name: string;
}

interface ContactOption {
  id: number;
  name: string;
  company_id?: number | null;
}

interface ActivityItem {
  id: string;
  userName: string;
  userRole: string;
  avatar: string;
  action: string;
  actionType: string;
  createdAt: string;
}

export default function DealsPipeline() {
  const [stages, setStages] = useState<Stage[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [isNewDealOpen, setIsNewDealOpen] = useState(false);
  const [companies, setCompanies] = useState<CompanyOption[]>([]);
  const [contacts, setContacts] = useState<ContactOption[]>([]);
  const [draggedDeal, setDraggedDeal] = useState<Deal | null>(null);

  // New Deal Form state
  const [newDealTitle, setNewDealTitle] = useState("");
  const [newDealValue, setNewDealValue] = useState("");
  const [newDealStageId, setNewDealStageId] = useState<number | "">("");
  const [newDealCompanyId, setNewDealCompanyId] = useState<number | "">("");
  const [newDealContactId, setNewDealContactId] = useState<number | "">("");
  const [newDealCloseDate, setNewDealCloseDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Selected Deal Detail & Activity State (Twenty CRM Parity)
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [dealActivities, setDealActivities] = useState<ActivityItem[]>([]);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editValue, setEditValue] = useState("");
  const [editStageId, setEditStageId] = useState<number>(0);
  const [editCompanyId, setEditCompanyId] = useState<number | "">("");
  const [editContactId, setEditContactId] = useState<number | "">("");
  const [editCloseDate, setEditCloseDate] = useState("");
  const [isUpdatingDeal, setIsUpdatingDeal] = useState(false);
  const [activeDetailTab, setActiveDetailTab] = useState<
    "details" | "timeline"
  >("details");

  // Activity logging state
  const [activityType, setActivityType] = useState<"note" | "call" | "meeting">(
    "note",
  );
  const [activityContent, setActivityContent] = useState("");
  const [loggingActivity, setLoggingActivity] = useState(false);

  const fetchPipeline = useCallback(async (isSilent = false) => {
    try {
      if (isSilent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const res = await apiFetch("/crm/pipeline-stages");
      const json = await res.json();
      if (res.ok && json.data) {
        setStages(json.data);
      }
    } catch (err) {
      console.error("Failed to load pipeline stages:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const fetchCompanies = useCallback(async () => {
    try {
      const res = await apiFetch("/crm/companies");
      const json = await res.json();
      if (res.ok && json.data) {
        setCompanies(json.data);
      }
    } catch (err) {
      console.error("Failed to load companies:", err);
    }
  }, []);

  const fetchContacts = useCallback(async () => {
    try {
      const res = await apiFetch("/crm/contacts");
      const json = await res.json();
      if (res.ok && json.data) {
        setContacts(
          json.data.map((c: any) => ({
            id: c.id,
            name: `${c.first_name || ""} ${c.last_name || ""}`.trim() || c.email,
            company_id: c.company_id,
          })),
        );
      }
    } catch (err) {
      console.error("Failed to load contacts:", err);
    }
  }, []);

  useEffect(() => {
    fetchPipeline();
    fetchCompanies();
    fetchContacts();
  }, [fetchPipeline, fetchCompanies, fetchContacts]);

  const fetchDealActivities = async (dealId: number) => {
    try {
      setActivitiesLoading(true);
      const res = await apiFetch(`/crm/activities?dealId=${dealId}`);
      if (res.ok) {
        const json = await res.json();
        setDealActivities(json.data || []);
      }
    } catch (err) {
      console.error("Failed to load deal activities:", err);
    } finally {
      setActivitiesLoading(false);
    }
  };

  const handleOpenDeal = (deal: Deal) => {
    setSelectedDeal(deal);
    setEditTitle(deal.title);
    setEditValue(String(deal.value));
    setEditStageId(deal.stage_id);
    setEditCompanyId(deal.company?.id || "");
    setEditContactId(deal.contact?.id || "");
    setEditCloseDate(deal.close_date ? deal.close_date.split("T")[0] : "");
    setActiveDetailTab("details");
    fetchDealActivities(deal.id);
  };

  const handleStageDrop = async (e: React.DragEvent, targetStageId: number) => {
    e.preventDefault();
    if (!draggedDeal || draggedDeal.stage_id === targetStageId) {
      setDraggedDeal(null);
      return;
    }

    const previousStages = stages;
    // Optimistic update
    setStages((prev) =>
      prev.map((stage) => {
        if (stage.id === draggedDeal.stage_id) {
          return {
            ...stage,
            deals: stage.deals.filter((d) => d.id !== draggedDeal.id),
          };
        }
        if (stage.id === targetStageId) {
          return {
            ...stage,
            deals: [
              { ...draggedDeal, stage_id: targetStageId },
              ...stage.deals,
            ],
          };
        }
        return stage;
      }),
    );

    try {
      const res = await apiFetch(`/crm/deals/${draggedDeal.id}/stage`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stageId: targetStageId }),
      });
      if (!res.ok) throw new Error("Failed to update deal stage");
      fetchPipeline(true);
    } catch (err) {
      console.error(err);
      setStages(previousStages);
    } finally {
      setDraggedDeal(null);
    }
  };

  const handleCreateDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDealTitle.trim() || !newDealStageId) return;

    try {
      setSubmitting(true);
      const res = await apiFetch("/crm/deals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newDealTitle.trim(),
          value: parseFloat(newDealValue) || 0,
          stage_id: Number(newDealStageId),
          company_id: newDealCompanyId ? Number(newDealCompanyId) : null,
          contact_id: newDealContactId ? Number(newDealContactId) : null,
          close_date: newDealCloseDate || null,
        }),
      });

      if (res.ok) {
        setIsNewDealOpen(false);
        setNewDealTitle("");
        setNewDealValue("");
        setNewDealStageId("");
        setNewDealCompanyId("");
        setNewDealContactId("");
        setNewDealCloseDate("");
        fetchPipeline(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeal || !editTitle.trim()) return;

    try {
      setIsUpdatingDeal(true);
      const res = await apiFetch(`/crm/deals/${selectedDeal.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle.trim(),
          value: parseFloat(editValue) || 0,
          stage_id: Number(editStageId),
          company_id: editCompanyId ? Number(editCompanyId) : null,
          contact_id: editContactId ? Number(editContactId) : null,
          close_date: editCloseDate || null,
        }),
      });

      if (res.ok) {
        setSelectedDeal(null);
        fetchPipeline(true);
      }
    } catch (err) {
      console.error("Failed to update deal:", err);
    } finally {
      setIsUpdatingDeal(false);
    }
  };

  const handleDeleteDeal = async (dealId: number) => {
    if (!confirm("Are you sure you want to delete this deal?")) return;
    try {
      const res = await apiFetch(`/crm/deals/${dealId}`, { method: "DELETE" });
      if (res.ok) {
        setSelectedDeal(null);
        fetchPipeline(true);
      }
    } catch (err) {
      console.error("Failed to delete deal:", err);
    }
  };

  const handleLogActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeal || !activityContent.trim()) return;

    try {
      setLoggingActivity(true);
      const res = await apiFetch("/crm/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: activityType,
          content: activityContent.trim(),
          dealId: selectedDeal.id,
          companyId: selectedDeal.company?.id || null,
        }),
      });

      if (res.ok) {
        setActivityContent("");
        fetchDealActivities(selectedDeal.id);
      }
    } catch (err) {
      console.error("Failed to log activity:", err);
    } finally {
      setLoggingActivity(false);
    }
  };

  const formatCurrency = (val: number | string) => {
    const num = Number(val) || 0;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(num);
  };

  const totalDealsCount = stages.reduce(
    (sum, s) => sum + (s.deals?.length || 0),
    0,
  );
  const totalPipelineValue = stages.reduce(
    (sum, s) => sum + (s.totalValue || 0),
    0,
  );

  return (
    <div className="flex h-full w-full flex-col gap-4 p-2 sm:p-4 overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-3xl bg-white p-5 shadow-xs border border-gray-100">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-[#073933] font-michroma tracking-tight">
              Deals Pipeline
            </h1>
            <span className="rounded-full bg-[#eef7ff] px-2.5 py-0.5 text-xs font-bold text-[#073933] border border-blue-100">
              {totalDealsCount} Deals
            </span>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Total Pipeline Value:{" "}
            <span className="font-bold text-[#073933]">
              {formatCurrency(totalPipelineValue)}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Search bar */}
          <div className="relative flex items-center">
            <Search className="absolute start-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search deals or accounts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-48 sm:w-64 rounded-2xl border border-gray-200 bg-[#F4F9FD] ps-9 pe-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#073933]/20"
            />
          </div>

          <button
            type="button"
            onClick={() => fetchPipeline(true)}
            disabled={refreshing}
            className="rounded-2xl border border-gray-200 bg-white p-2 text-gray-500 hover:text-[#073933] hover:bg-gray-50 transition"
            title="Refresh pipeline"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin text-[#073933]" : ""}`}
            />
          </button>

          <button
            type="button"
            onClick={() => {
              if (stages.length > 0) setNewDealStageId(stages[0].id);
              setIsNewDealOpen(true);
            }}
            className="flex items-center gap-2 rounded-2xl bg-[#073933] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0a4a42] transition"
          >
            <Plus className="h-4 w-4" />
            <span>New Deal</span>
          </button>
        </div>
      </div>

      {/* Kanban Board Container */}
      <div className="flex-1 overflow-x-auto rounded-3xl bg-white p-4 shadow-xs border border-gray-100">
        {loading ? (
          <SkeletonLoading />
        ) : (
          <div className="flex h-full min-w-max gap-4 pe-4">
            {stages.map((stage) => {
              const filteredDeals = (stage.deals || []).filter(
                (d) =>
                  d.title.toLowerCase().includes(search.toLowerCase()) ||
                  (d.company?.name &&
                    d.company.name
                      .toLowerCase()
                      .includes(search.toLowerCase())),
              );

              return (
                <div
                  key={stage.id}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => handleStageDrop(e, stage.id)}
                  className="flex w-72 flex-col rounded-2xl bg-[#F4F9FD] p-3 border border-slate-200/60 shadow-xs"
                >
                  {/* Stage Header */}
                  <div className="mb-3 flex items-center justify-between border-b border-slate-200/50 pb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: stage.color || "#073933" }}
                      />
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        {stage.name}
                      </h3>
                    </div>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600 shadow-xs">
                      {filteredDeals.length}
                    </span>
                  </div>

                  {/* Stage Total Sum */}
                  <div className="mb-2 text-[11px] font-semibold text-slate-500">
                    Total:{" "}
                    <span className="text-slate-800 font-bold">
                      {formatCurrency(stage.totalValue || 0)}
                    </span>
                  </div>

                  {/* Deals List */}
                  <div className="flex-1 space-y-2.5 overflow-y-auto pe-1 scrollbar-hide">
                    {filteredDeals.length === 0 ? (
                      <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-slate-200 text-[11px] text-slate-400">
                        Drop deals here
                      </div>
                    ) : (
                      filteredDeals.map((deal) => (
                        <motion.div
                          layout
                          key={deal.id}
                          draggable
                          onDragStart={() => setDraggedDeal(deal)}
                          onClick={() => handleOpenDeal(deal)}
                          className="cursor-pointer rounded-xl bg-white p-3.5 shadow-xs border border-slate-100 hover:border-[#073933]/50 hover:shadow-md transition group"
                        >
                          <div className="flex items-start justify-between gap-1">
                            <h4 className="text-xs font-bold text-slate-800 line-clamp-1 group-hover:text-[#073933] transition">
                              {deal.title}
                            </h4>
                          </div>

                          <div className="mt-2 flex items-center justify-between text-xs">
                            <span className="font-extrabold text-[#073933]">
                              {formatCurrency(deal.value)}
                            </span>

                            {deal.close_date && (
                              <span className="flex items-center gap-1 text-[10px] text-slate-400">
                                <Calendar className="h-3 w-3" />
                                {new Date(deal.close_date).toLocaleDateString(
                                  [],
                                  {
                                    month: "short",
                                    day: "numeric",
                                  },
                                )}
                              </span>
                            )}
                          </div>

                          {deal.company && (
                            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500">
                              <Building2 className="h-3 w-3 text-slate-400 shrink-0" />
                              <span className="truncate">
                                {deal.company.name}
                              </span>
                            </div>
                          )}

                          <div className="mt-3 flex items-center justify-between border-t border-slate-50 pt-2 text-[10px] text-slate-400">
                            <span>
                              {deal.contact?.name || "Direct Account"}
                            </span>
                            <div className="h-5 w-5 rounded-full bg-[#073933] text-white flex items-center justify-center font-bold text-[9px]">
                              {deal.owner?.name
                                ? deal.owner.name.charAt(0).toUpperCase()
                                : "U"}
                            </div>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ================= MODAL: NEW DEAL ================= */}
      {isNewDealOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => setIsNewDealOpen(false)}
              className="absolute top-4 end-4 rounded-full p-1.5 text-gray-400 hover:bg-gray-100 transition"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[#073933]" />
              <h2 className="text-base font-bold text-[#073933] font-michroma">
                Create New Deal
              </h2>
            </div>

            <form onSubmit={handleCreateDeal} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                  Deal Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Enterprise License Expansion"
                  value={newDealTitle}
                  onChange={(e) => setNewDealTitle(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#073933]/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                    Value (USD)
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute start-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                    <input
                      type="number"
                      step="any"
                      placeholder="50000"
                      value={newDealValue}
                      onChange={(e) => setNewDealValue(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 ps-7 pe-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#073933]/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                    Stage *
                  </label>
                  <select
                    value={newDealStageId}
                    onChange={(e) => setNewDealStageId(Number(e.target.value))}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#073933]/20 bg-white"
                  >
                    {stages.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                    Account / Company
                  </label>
                  <select
                    value={newDealCompanyId}
                    onChange={(e) => {
                      const val = e.target.value ? Number(e.target.value) : "";
                      setNewDealCompanyId(val);
                      if (val && newDealContactId) {
                        const ct = contacts.find((c) => c.id === newDealContactId);
                        if (ct && ct.company_id && ct.company_id !== val) {
                          setNewDealContactId("");
                        }
                      }
                    }}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#073933]/20 bg-white"
                  >
                    <option value="">No Company</option>
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                    Primary Contact
                  </label>
                  <select
                    value={newDealContactId}
                    onChange={(e) =>
                      setNewDealContactId(
                        e.target.value ? Number(e.target.value) : "",
                      )
                    }
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#073933]/20 bg-white"
                  >
                    <option value="">No Contact</option>
                    {contacts
                      .filter(
                        (c) =>
                          !newDealCompanyId ||
                          !c.company_id ||
                          c.company_id === newDealCompanyId,
                      )
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                  Expected Close Date
                </label>
                <input
                  type="date"
                  value={newDealCloseDate}
                  onChange={(e) => setNewDealCloseDate(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#073933]/20 bg-white"
                />
              </div>

              <div className="mt-6 flex justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsNewDealOpen(false)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-[#073933] px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0a4a42] transition disabled:opacity-50"
                >
                  {submitting ? "Creating..." : "Create Deal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: DEAL DETAILS & ACTIVITY TIMELINE (TWENTY CRM PARITY) ================= */}
      {selectedDeal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-[#eef7ff] text-[#073933] flex items-center justify-center font-bold">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#073933] font-michroma">
                    {selectedDeal.title}
                  </h2>
                  <p className="text-xs text-gray-400">
                    Deal ID #{selectedDeal.id} &bull;{" "}
                    {selectedDeal.company?.name || "Direct Account"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDeal(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tab navigation */}
            <div className="flex items-center gap-2 pt-4 pb-2 border-b border-gray-100">
              <button
                type="button"
                onClick={() => setActiveDetailTab("details")}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold transition ${
                  activeDetailTab === "details"
                    ? "bg-[#073933] text-white"
                    : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                Deal Settings
              </button>
              <button
                type="button"
                onClick={() => setActiveDetailTab("timeline")}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold transition ${
                  activeDetailTab === "timeline"
                    ? "bg-[#073933] text-white"
                    : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                Activity Timeline ({dealActivities.length})
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto py-4 scrollbar-hide">
              {activeDetailTab === "details" ? (
                /* ============= TAB 1: DEAL SETTINGS ============= */
                <form onSubmit={handleUpdateDeal} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                      Deal Title
                    </label>
                    <input
                      type="text"
                      required
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:ring-2 focus:ring-[#073933]/20 outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                        Deal Value (USD)
                      </label>
                      <div className="relative">
                        <DollarSign className="absolute start-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                        <input
                          type="number"
                          step="any"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="w-full rounded-xl border border-gray-200 ps-7 pe-3 py-2 text-xs focus:ring-2 focus:ring-[#073933]/20 outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                        Pipeline Stage
                      </label>
                      <select
                        value={editStageId}
                        onChange={(e) => setEditStageId(Number(e.target.value))}
                        className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs bg-white focus:ring-2 focus:ring-[#073933]/20 outline-none"
                      >
                        {stages.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                        Company / Account
                      </label>
                      <select
                        value={editCompanyId}
                        onChange={(e) => {
                          const val = e.target.value ? Number(e.target.value) : "";
                          setEditCompanyId(val);
                          if (val && editContactId) {
                            const ct = contacts.find((c) => c.id === editContactId);
                            if (ct && ct.company_id && ct.company_id !== val) {
                              setEditContactId("");
                            }
                          }
                        }}
                        className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs bg-white focus:ring-2 focus:ring-[#073933]/20 outline-none"
                      >
                        <option value="">No Company</option>
                        {companies.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                        Primary Contact
                      </label>
                      <select
                        value={editContactId}
                        onChange={(e) =>
                          setEditContactId(
                            e.target.value ? Number(e.target.value) : "",
                          )
                        }
                        className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs bg-white focus:ring-2 focus:ring-[#073933]/20 outline-none"
                      >
                        <option value="">No Contact</option>
                        {contacts
                          .filter(
                            (c) =>
                              !editCompanyId ||
                              !c.company_id ||
                              c.company_id === editCompanyId,
                          )
                          .map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                      Target Close Date
                    </label>
                    <input
                      type="date"
                      value={editCloseDate}
                      onChange={(e) => setEditCloseDate(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs bg-white focus:ring-2 focus:ring-[#073933]/20 outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => handleDeleteDeal(selectedDeal.id)}
                      className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 font-bold px-3 py-2 rounded-xl hover:bg-red-50 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete Deal
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedDeal(null)}
                        className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-500 hover:bg-gray-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isUpdatingDeal}
                        className="bg-[#073933] hover:bg-[#0a4a42] text-white px-5 py-2 rounded-xl text-xs font-semibold transition shadow-xs disabled:opacity-50"
                      >
                        {isUpdatingDeal ? "Saving..." : "Save Changes"}
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                /* ============= TAB 2: TWENTY CRM ACTIVITY TIMELINE ============= */
                <div className="space-y-4">
                  {/* Activity Logger Form */}
                  <form
                    onSubmit={handleLogActivity}
                    className="rounded-2xl bg-[#F4F9FD] p-3.5 border border-gray-200"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[11px] font-bold text-gray-500 uppercase">
                        Log Activity:
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setActivityType("note")}
                          className={`flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg transition ${
                            activityType === "note"
                              ? "bg-[#073933] text-white shadow-xs"
                              : "bg-white text-gray-600 hover:bg-gray-100"
                          }`}
                        >
                          <FileText className="w-3 h-3" /> Note
                        </button>
                        <button
                          type="button"
                          onClick={() => setActivityType("call")}
                          className={`flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg transition ${
                            activityType === "call"
                              ? "bg-[#073933] text-white shadow-xs"
                              : "bg-white text-gray-600 hover:bg-gray-100"
                          }`}
                        >
                          <Phone className="w-3 h-3" /> Call
                        </button>
                        <button
                          type="button"
                          onClick={() => setActivityType("meeting")}
                          className={`flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg transition ${
                            activityType === "meeting"
                              ? "bg-[#073933] text-white shadow-xs"
                              : "bg-white text-gray-600 hover:bg-gray-100"
                          }`}
                        >
                          <Video className="w-3 h-3" /> Meeting
                        </button>
                      </div>
                    </div>

                    <textarea
                      rows={2}
                      required
                      placeholder={
                        activityType === "call"
                          ? "Summarize client phone discussion..."
                          : activityType === "meeting"
                            ? "Document key meeting outcomes and commitments..."
                            : "Write notes on pipeline progress..."
                      }
                      value={activityContent}
                      onChange={(e) => setActivityContent(e.target.value)}
                      className="w-full bg-white rounded-xl border border-gray-200 p-2.5 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-[#073933]/20"
                    />

                    <div className="flex justify-end mt-2">
                      <button
                        type="submit"
                        disabled={loggingActivity}
                        className="bg-[#073933] hover:bg-[#0a4a42] text-white text-xs font-bold px-4 py-1.5 rounded-xl transition shadow-xs disabled:opacity-50"
                      >
                        {loggingActivity ? "Posting..." : "Log Activity"}
                      </button>
                    </div>
                  </form>

                  {/* Activity Timeline List */}
                  {activitiesLoading ? (
                    <SkeletonLoading />
                  ) : dealActivities.length === 0 ? (
                    <div className="py-8 text-center text-xs text-gray-400">
                      No activities logged for this deal yet. Log notes or calls
                      above.
                    </div>
                  ) : (
                    <div className="space-y-2.5 pe-1">
                      {dealActivities.map((act) => (
                        <div
                          key={act.id}
                          className="flex items-start gap-3 rounded-2xl bg-white p-3 border border-gray-100 shadow-xs"
                        >
                          <div className="w-7 h-7 rounded-full bg-[#073933] text-white flex items-center justify-center font-bold text-xs shrink-0">
                            {act.userName ? act.userName.charAt(0) : "U"}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-[#073933]">
                                {act.userName}
                              </span>
                              <span className="text-[10px] text-gray-400">
                                {new Date(act.createdAt).toLocaleString([], {
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </div>
                            <p className="text-xs text-gray-700 mt-1">
                              {act.action}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
