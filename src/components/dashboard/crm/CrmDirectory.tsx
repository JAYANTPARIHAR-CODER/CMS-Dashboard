"use client";

import { motion } from "framer-motion";
import {
  Building2,
  Calendar,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  Globe,
  Mail,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  User,
  Users,
  Video,
  X,
} from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";
import SkeletonLoading from "@/components/SkelitonLoading";
import { apiFetch } from "@/lib/api";

interface Company {
  id: number;
  name: string;
  domain?: string | null;
  industry?: string | null;
  size?: string | null;
  phone?: string | null;
  address?: string | null;
  created_at: string;
  _count?: {
    deals: number;
    contacts: number;
  };
}

interface Contact {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  job_title?: string | null;
  company_id?: number | null;
  created_at: string;
  company?: {
    id: number;
    name: string;
  } | null;
}

export default function CrmDirectory() {
  const [activeTab, setActiveTab] = useState<"companies" | "contacts">(
    "companies",
  );
  const [companies, setCompanies] = useState<Company[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");

  // Modals & Editing State
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);

  // New Company form
  const [compName, setCompName] = useState("");
  const [compDomain, setCompDomain] = useState("");
  const [compIndustry, setCompIndustry] = useState("");
  const [compSize, setCompSize] = useState("");
  const [compPhone, setCompPhone] = useState("");
  const [compAddress, setCompAddress] = useState("");

  // New Contact form
  const [contName, setContName] = useState("");
  const [contEmail, setContEmail] = useState("");
  const [contPhone, setContPhone] = useState("");
  const [contJobTitle, setContJobTitle] = useState("");
  const [contCompanyId, setContCompanyId] = useState<number | "">("");

  // Quick Activity Logging Modal State (Twenty CRM Parity)
  const [activityTarget, setActivityTarget] = useState<{
    type: "company" | "contact";
    id: number;
    name: string;
  } | null>(null);
  const [activityType, setActivityType] = useState<"note" | "call" | "meeting">(
    "note",
  );
  const [activityContent, setActivityContent] = useState("");
  const [loggingActivity, setLoggingActivity] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchCompanies = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      else setRefreshing(true);
      const res = await apiFetch("/crm/companies");
      if (res.ok) {
        const body = await res.json();
        setCompanies(body.data || []);
      }
    } catch (err) {
      console.error("Failed to load companies:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const fetchContacts = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      else setRefreshing(true);
      const res = await apiFetch("/crm/contacts");
      if (res.ok) {
        const body = await res.json();
        setContacts(body.data || []);
      }
    } catch (err) {
      console.error("Failed to load contacts:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "companies") {
      fetchCompanies();
    } else {
      fetchContacts();
    }
  }, [activeTab, fetchCompanies, fetchContacts]);

  const handleOpenNewCompany = () => {
    setEditingCompany(null);
    setCompName("");
    setCompDomain("");
    setCompIndustry("");
    setCompSize("");
    setCompPhone("");
    setCompAddress("");
    setActionError(null);
    setIsCompanyModalOpen(true);
  };

  const handleEditCompany = (c: Company) => {
    setEditingCompany(c);
    setCompName(c.name);
    setCompDomain(c.domain || "");
    setCompIndustry(c.industry || "");
    setCompSize(c.size || "");
    setCompPhone(c.phone || "");
    setCompAddress(c.address || "");
    setActionError(null);
    setIsCompanyModalOpen(true);
  };

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!compName.trim()) return;

    try {
      setSubmitting(true);
      setActionError(null);
      const url = editingCompany
        ? `/crm/companies/${editingCompany.id}`
        : "/crm/companies";
      const method = editingCompany ? "PUT" : "POST";

      const res = await apiFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: compName.trim(),
          domain: compDomain.trim() || null,
          industry: compIndustry.trim() || null,
          size: compSize.trim() || null,
          phone: compPhone.trim() || null,
          address: compAddress.trim() || null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to save company");
      }

      setEditingCompany(null);
      setCompName("");
      setCompDomain("");
      setCompIndustry("");
      setCompSize("");
      setCompPhone("");
      setCompAddress("");
      setIsCompanyModalOpen(false);
      fetchCompanies(true);
    } catch (err: any) {
      setActionError(err.message || "Could not save company");
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenNewContact = () => {
    setEditingContact(null);
    setContName("");
    setContEmail("");
    setContPhone("");
    setContJobTitle("");
    setContCompanyId("");
    setActionError(null);
    setIsContactModalOpen(true);
  };

  const handleEditContact = (c: Contact) => {
    setEditingContact(c);
    setContName(c.name);
    setContEmail(c.email);
    setContPhone(c.phone || "");
    setContJobTitle(c.job_title || "");
    setContCompanyId(c.company_id || "");
    setActionError(null);
    setIsContactModalOpen(true);
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contName.trim() || !contEmail.trim()) return;

    try {
      setSubmitting(true);
      setActionError(null);
      const url = editingContact
        ? `/crm/contacts/${editingContact.id}`
        : "/crm/contacts";
      const method = editingContact ? "PUT" : "POST";

      const res = await apiFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: contName.trim(),
          email: contEmail.trim(),
          phone: contPhone.trim() || null,
          job_title: contJobTitle.trim() || null,
          company_id: contCompanyId ? Number(contCompanyId) : null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to save contact");
      }

      setEditingContact(null);
      setContName("");
      setContEmail("");
      setContPhone("");
      setContJobTitle("");
      setContCompanyId("");
      setIsContactModalOpen(false);
      fetchContacts(true);
    } catch (err: any) {
      setActionError(err.message || "Could not save contact");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCompany = async (id: number) => {
    if (!confirm("Are you sure you want to delete this company?")) return;
    try {
      const res = await apiFetch(`/crm/companies/${id}`, { method: "DELETE" });
      if (res.ok) {
        setCompanies((prev) => prev.filter((c) => c.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteContact = async (id: number) => {
    if (!confirm("Are you sure you want to delete this contact?")) return;
    try {
      const res = await apiFetch(`/crm/contacts/${id}`, { method: "DELETE" });
      if (res.ok) {
        setContacts((prev) => prev.filter((c) => c.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityTarget || !activityContent.trim()) return;

    try {
      setLoggingActivity(true);
      const payload: any = {
        type: activityType,
        content: activityContent.trim(),
      };
      if (activityTarget.type === "company") {
        payload.companyId = activityTarget.id;
      } else {
        payload.contactId = activityTarget.id;
      }

      const res = await apiFetch("/crm/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setActivityTarget(null);
        setActivityContent("");
      }
    } catch (err) {
      console.error("Failed to log activity:", err);
    } finally {
      setLoggingActivity(false);
    }
  };

  const filteredCompanies = companies.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.domain && c.domain.toLowerCase().includes(search.toLowerCase())) ||
      (c.industry && c.industry.toLowerCase().includes(search.toLowerCase())),
  );

  const filteredContacts = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      (c.company &&
        c.company.name.toLowerCase().includes(search.toLowerCase())),
  );

  const exportCsv = () => {
    if (activeTab === "companies") {
      const headers = ["ID", "Name", "Domain", "Industry", "Size", "Phone", "Address", "Created At"];
      const rows = filteredCompanies.map((c) => [
        c.id,
        `"${(c.name || "").replace(/"/g, '""')}"`,
        `"${(c.domain || "").replace(/"/g, '""')}"`,
        `"${(c.industry || "").replace(/"/g, '""')}"`,
        `"${(c.size || "").replace(/"/g, '""')}"`,
        `"${(c.phone || "").replace(/"/g, '""')}"`,
        `"${(c.address || "").replace(/"/g, '""')}"`,
        `"${new Date(c.created_at).toLocaleDateString()}"`,
      ]);
      const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `crm_accounts_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      const headers = ["ID", "Name", "Email", "Phone", "Job Title", "Company", "Created At"];
      const rows = filteredContacts.map((c) => [
        c.id,
        `"${(c.name || "").replace(/"/g, '""')}"`,
        `"${(c.email || "").replace(/"/g, '""')}"`,
        `"${(c.phone || "").replace(/"/g, '""')}"`,
        `"${(c.job_title || "").replace(/"/g, '""')}"`,
        `"${(c.company?.name || "").replace(/"/g, '""')}"`,
        `"${new Date(c.created_at).toLocaleDateString()}"`,
      ]);
      const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `crm_contacts_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col h-full w-full gap-4 p-2 sm:p-4 overflow-hidden"
    >
      {/* Header bar */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-[#073933] font-michroma tracking-tight">
              CRM Directory
            </h1>
            <span className="text-xs bg-[#eef7ff] text-[#073933] font-semibold px-2.5 py-1 rounded-full border border-blue-100">
              Twenty Engine
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Manage company accounts, decision makers, and verified contacts.
          </p>
        </div>

        {/* Tab pills & Action buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-[#F4F9FD] p-1 rounded-2xl flex items-center border border-gray-200">
            <button
              type="button"
              onClick={() => setActiveTab("companies")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                activeTab === "companies"
                  ? "bg-[#073933] text-white shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              Accounts ({companies.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("contacts");
                if (contacts.length === 0) fetchContacts();
              }}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                activeTab === "contacts"
                  ? "bg-[#073933] text-white shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Contacts ({contacts.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (activeTab === "companies") fetchCompanies(true);
              else fetchContacts(true);
            }}
            disabled={refreshing}
            className="p-2 bg-gray-50 border border-gray-200 text-gray-600 hover:text-[#073933] rounded-xl transition"
            title="Refresh Directory"
          >
            <RefreshCw
              className={`w-4 h-4 ${refreshing ? "animate-spin text-[#073933]" : ""}`}
            />
          </button>

          <button
            type="button"
            onClick={exportCsv}
            className="flex items-center gap-1.5 px-3 py-2 bg-gray-50 border border-gray-200 text-gray-700 hover:text-[#073933] hover:bg-gray-100 rounded-xl text-xs font-semibold transition"
            title="Export CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          {activeTab === "companies" ? (
            <button
              type="button"
              onClick={handleOpenNewCompany}
              className="flex items-center gap-2 bg-[#073933] hover:bg-[#0a4a42] text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Add Company
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                fetchCompanies(true);
                handleOpenNewContact();
              }}
              className="flex items-center gap-2 bg-[#073933] hover:bg-[#0a4a42] text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Add Contact
            </button>
          )}
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl border border-gray-100 shadow-sm max-w-md">
        <Search className="w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={
            activeTab === "companies"
              ? "Search companies, domains, industries..."
              : "Search contacts, emails, companies..."
          }
          className="bg-transparent text-xs w-full outline-none text-[#073933] placeholder-gray-400 font-medium"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 bg-white rounded-3xl p-4 sm:p-6 border border-gray-100 shadow-sm overflow-auto">
        {loading ? (
          <SkeletonLoading />
        ) : activeTab === "companies" ? (
          /* ================= COMPANIES VIEW ================= */
          filteredCompanies.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#eef7ff] flex items-center justify-center text-[#073933] mb-3">
                <Building2 className="w-7 h-7" />
              </div>
              <p className="font-bold text-[#073933] text-sm">
                No company accounts found
              </p>
              <p className="text-xs text-gray-500 mt-1 max-w-sm">
                {search
                  ? "No companies matched your search query."
                  : "Track high-value business accounts and sync deals automatically."}
              </p>
              {!search && (
                <button
                  type="button"
                  onClick={() => setIsCompanyModalOpen(true)}
                  className="mt-4 text-xs bg-[#073933] text-white px-4 py-2 rounded-xl font-semibold hover:bg-[#0a4a42] transition"
                >
                  Create First Company
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                    <th className="pb-3 px-3">Company</th>
                    <th className="pb-3 px-3">Domain</th>
                    <th className="pb-3 px-3">Industry</th>
                    <th className="pb-3 px-3">Size</th>
                    <th className="pb-3 px-3">Deals</th>
                    <th className="pb-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-xs">
                  {filteredCompanies.map((comp) => (
                    <tr
                      key={comp.id}
                      className="hover:bg-[#F4F9FD]/60 transition group"
                    >
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-[#073933] text-white flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                            {comp.name.substring(0, 2)}
                          </div>
                          <div>
                            <p className="font-bold text-[#073933]">
                              {comp.name}
                            </p>
                            {comp.phone && (
                              <p className="text-[11px] text-gray-400 flex items-center gap-1">
                                <Phone className="w-3 h-3" /> {comp.phone}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        {comp.domain ? (
                          <a
                            href={
                              comp.domain.startsWith("http")
                                ? comp.domain
                                : `https://${comp.domain}`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#073933] hover:underline font-medium"
                          >
                            <Globe className="w-3.5 h-3.5 text-gray-400" />
                            {comp.domain}
                            <ExternalLink className="w-3 h-3 text-gray-300" />
                          </a>
                        ) : (
                          <span className="text-gray-300">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        {comp.industry ? (
                          <span className="bg-[#eef7ff] text-[#073933] text-[11px] font-semibold px-2.5 py-1 rounded-full border border-blue-50">
                            {comp.industry}
                          </span>
                        ) : (
                          <span className="text-gray-300">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-gray-600 font-medium">
                        {comp.size || "—"}
                      </td>
                      <td className="py-3 px-3">
                        <span className="inline-flex items-center justify-center bg-gray-100 text-gray-700 font-bold px-2 py-0.5 rounded-lg text-[11px]">
                          {comp._count?.deals || 0} active
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEditCompany(comp)}
                            className="p-1.5 text-gray-400 hover:text-[#073933] rounded-lg hover:bg-gray-100 transition"
                            title="Edit Company"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActivityTarget({
                                type: "company",
                                id: comp.id,
                                name: comp.name,
                              })
                            }
                            className="p-1.5 text-gray-400 hover:text-[#073933] rounded-lg hover:bg-gray-100 transition"
                            title="Log Activity"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCompany(comp.id)}
                            className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition"
                            title="Delete Company"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : /* ================= CONTACTS VIEW ================= */
        filteredContacts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#eef7ff] flex items-center justify-center text-[#073933] mb-3">
              <Users className="w-7 h-7" />
            </div>
            <p className="font-bold text-[#073933] text-sm">
              No contacts found
            </p>
            <p className="text-xs text-gray-500 mt-1 max-w-sm">
              {search
                ? "No contacts matched your search query."
                : "Create contacts to link key stakeholders directly to enterprise deals."}
            </p>
            {!search && (
              <button
                type="button"
                onClick={() => {
                  fetchCompanies(true);
                  setIsContactModalOpen(true);
                }}
                className="mt-4 text-xs bg-[#073933] text-white px-4 py-2 rounded-xl font-semibold hover:bg-[#0a4a42] transition"
              >
                Create First Contact
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  <th className="pb-3 px-3">Name & Title</th>
                  <th className="pb-3 px-3">Company</th>
                  <th className="pb-3 px-3">Email</th>
                  <th className="pb-3 px-3">Phone</th>
                  <th className="pb-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-xs">
                {filteredContacts.map((cont) => (
                  <tr
                    key={cont.id}
                    className="hover:bg-[#F4F9FD]/60 transition group"
                  >
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-[#eef7ff] text-[#073933] flex items-center justify-center font-bold text-xs uppercase border border-blue-100">
                          {cont.name.substring(0, 2)}
                        </div>
                        <div>
                          <p className="font-bold text-[#073933]">
                            {cont.name}
                          </p>
                          <p className="text-[11px] text-gray-400">
                            {cont.job_title || "Stakeholder"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      {cont.company ? (
                        <span className="inline-flex items-center gap-1 bg-[#F4F9FD] text-[#073933] text-[11px] font-semibold px-2.5 py-1 rounded-full border border-gray-200">
                          <Building2 className="w-3 h-3 text-gray-400" />
                          {cont.company.name}
                        </span>
                      ) : (
                        <span className="text-gray-300">Independent</span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <a
                        href={`mailto:${cont.email}`}
                        className="inline-flex items-center gap-1.5 text-gray-600 hover:text-[#073933] font-medium"
                      >
                        <Mail className="w-3.5 h-3.5 text-gray-400" />
                        {cont.email}
                      </a>
                    </td>
                    <td className="py-3 px-3 text-gray-600">
                      {cont.phone ? (
                        <a
                          href={`tel:${cont.phone}`}
                          className="inline-flex items-center gap-1 text-gray-600 hover:text-[#073933]"
                        >
                          <Phone className="w-3.5 h-3.5 text-gray-400" />
                          {cont.phone}
                        </a>
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            fetchCompanies(true);
                            handleEditContact(cont);
                          }}
                          className="p-1.5 text-gray-400 hover:text-[#073933] rounded-lg hover:bg-gray-100 transition"
                          title="Edit Contact"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActivityTarget({
                              type: "contact",
                              id: cont.id,
                              name: cont.name,
                            })
                          }
                          className="p-1.5 text-gray-400 hover:text-[#073933] rounded-lg hover:bg-gray-100 transition"
                          title="Log Activity"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteContact(cont.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition"
                          title="Delete Contact"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ================= MODAL: LOG ACTIVITY (TWENTY CRM PARITY) ================= */}
      {activityTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100"
          >
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <div>
                <h2 className="font-bold text-[#073933] text-sm font-michroma">
                  Log Activity &bull; {activityTarget.name}
                </h2>
                <p className="text-[11px] text-gray-400">
                  Record note, call, or meeting to timeline
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivityTarget(null)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleLogActivity} className="space-y-3.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActivityType("note")}
                  className={`flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl transition ${
                    activityType === "note"
                      ? "bg-[#073933] text-white shadow-xs"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" /> Note
                </button>
                <button
                  type="button"
                  onClick={() => setActivityType("call")}
                  className={`flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl transition ${
                    activityType === "call"
                      ? "bg-[#073933] text-white shadow-xs"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" /> Call
                </button>
                <button
                  type="button"
                  onClick={() => setActivityType("meeting")}
                  className={`flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl transition ${
                    activityType === "meeting"
                      ? "bg-[#073933] text-white shadow-xs"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  <Video className="w-3.5 h-3.5" /> Meeting
                </button>
              </div>

              <div>
                <textarea
                  rows={3}
                  required
                  placeholder={`Write details of the ${activityType}...`}
                  value={activityContent}
                  onChange={(e) => setActivityContent(e.target.value)}
                  className="w-full bg-[#F4F9FD] border border-gray-200 rounded-xl p-3 text-xs text-[#073933] outline-none focus:ring-2 focus:ring-[#073933]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActivityTarget(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loggingActivity}
                  className="bg-[#073933] hover:bg-[#0a4a42] text-white px-5 py-2 rounded-xl text-xs font-semibold transition shadow-sm disabled:opacity-50"
                >
                  {loggingActivity ? "Saving..." : "Save Activity"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* ================= MODAL: ADD COMPANY ================= */}
      {isCompanyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100"
          >
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#073933]" />
                <h2 className="font-bold text-[#073933] text-base font-michroma">
                  {editingCompany ? "Edit Company Account" : "Add Account / Company"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsCompanyModalOpen(false)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {actionError && (
              <div className="mb-4 text-xs bg-red-50 text-red-600 p-2.5 rounded-xl border border-red-100">
                {actionError}
              </div>
            )}

            <form onSubmit={handleSaveCompany} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={compName}
                  onChange={(e) => setCompName(e.target.value)}
                  placeholder="e.g. Acme Corporation"
                  className="w-full bg-[#F4F9FD] border border-gray-200 rounded-xl px-3 py-2 text-xs text-[#073933] outline-none focus:ring-2 focus:ring-[#073933]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Domain / Website
                  </label>
                  <input
                    type="text"
                    value={compDomain}
                    onChange={(e) => setCompDomain(e.target.value)}
                    placeholder="acme.com"
                    className="w-full bg-[#F4F9FD] border border-gray-200 rounded-xl px-3 py-2 text-xs text-[#073933] outline-none focus:ring-2 focus:ring-[#073933]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Industry
                  </label>
                  <input
                    type="text"
                    value={compIndustry}
                    onChange={(e) => setCompIndustry(e.target.value)}
                    placeholder="e.g. SaaS / FinTech"
                    className="w-full bg-[#F4F9FD] border border-gray-200 rounded-xl px-3 py-2 text-xs text-[#073933] outline-none focus:ring-2 focus:ring-[#073933]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Size
                  </label>
                  <select
                    value={compSize}
                    onChange={(e) => setCompSize(e.target.value)}
                    className="w-full bg-[#F4F9FD] border border-gray-200 rounded-xl px-3 py-2 text-xs text-[#073933] outline-none focus:ring-2 focus:ring-[#073933]"
                  >
                    <option value="">Select size...</option>
                    <option value="1-10">1-10 Employees</option>
                    <option value="11-50">11-50 Employees</option>
                    <option value="51-200">51-200 Employees</option>
                    <option value="201-500">201-500 Employees</option>
                    <option value="500+">500+ Employees</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={compPhone}
                    onChange={(e) => setCompPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full bg-[#F4F9FD] border border-gray-200 rounded-xl px-3 py-2 text-xs text-[#073933] outline-none focus:ring-2 focus:ring-[#073933]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Headquarters Address
                </label>
                <input
                  type="text"
                  value={compAddress}
                  onChange={(e) => setCompAddress(e.target.value)}
                  placeholder="City, Country"
                  className="w-full bg-[#F4F9FD] border border-gray-200 rounded-xl px-3 py-2 text-xs text-[#073933] outline-none focus:ring-2 focus:ring-[#073933]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsCompanyModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-[#073933] hover:bg-[#0a4a42] text-white px-5 py-2 rounded-xl text-xs font-semibold transition shadow-sm disabled:opacity-50"
                >
                  {submitting
                    ? "Saving..."
                    : editingCompany
                      ? "Save Changes"
                      : "Create Account"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* ================= MODAL: ADD CONTACT ================= */}
      {isContactModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100"
          >
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#073933]" />
                <h2 className="font-bold text-[#073933] text-base font-michroma">
                  {editingContact ? "Edit Contact" : "Add Contact"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsContactModalOpen(false)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {actionError && (
              <div className="mb-4 text-xs bg-red-50 text-red-600 p-2.5 rounded-xl border border-red-100">
                {actionError}
              </div>
            )}

            <form onSubmit={handleSaveContact} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={contName}
                  onChange={(e) => setContName(e.target.value)}
                  placeholder="e.g. Sarah Connor"
                  className="w-full bg-[#F4F9FD] border border-gray-200 rounded-xl px-3 py-2 text-xs text-[#073933] outline-none focus:ring-2 focus:ring-[#073933]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={contEmail}
                  onChange={(e) => setContEmail(e.target.value)}
                  placeholder="sarah@example.com"
                  className="w-full bg-[#F4F9FD] border border-gray-200 rounded-xl px-3 py-2 text-xs text-[#073933] outline-none focus:ring-2 focus:ring-[#073933]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Job Title
                  </label>
                  <input
                    type="text"
                    value={contJobTitle}
                    onChange={(e) => setContJobTitle(e.target.value)}
                    placeholder="VP of Engineering"
                    className="w-full bg-[#F4F9FD] border border-gray-200 rounded-xl px-3 py-2 text-xs text-[#073933] outline-none focus:ring-2 focus:ring-[#073933]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={contPhone}
                    onChange={(e) => setContPhone(e.target.value)}
                    placeholder="+1 555-0199"
                    className="w-full bg-[#F4F9FD] border border-gray-200 rounded-xl px-3 py-2 text-xs text-[#073933] outline-none focus:ring-2 focus:ring-[#073933]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Associated Company
                </label>
                <select
                  value={contCompanyId}
                  onChange={(e) =>
                    setContCompanyId(
                      e.target.value ? Number(e.target.value) : "",
                    )
                  }
                  className="w-full bg-[#F4F9FD] border border-gray-200 rounded-xl px-3 py-2 text-xs text-[#073933] outline-none focus:ring-2 focus:ring-[#073933]"
                >
                  <option value="">No Company (Independent)</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsContactModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-[#073933] hover:bg-[#0a4a42] text-white px-5 py-2 rounded-xl text-xs font-semibold transition shadow-sm disabled:opacity-50"
                >
                  {submitting
                    ? "Saving..."
                    : editingContact
                      ? "Save Changes"
                      : "Create Contact"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
