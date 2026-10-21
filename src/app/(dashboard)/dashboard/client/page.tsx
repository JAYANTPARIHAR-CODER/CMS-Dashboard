"use client";

import { FolderOpen, Menu } from "lucide-react";
import { useState } from "react";
import supportImg from "@/assets/images/employee/illustration.png";
import Sidebar from "@/components/dashboard/Sidebar";
import SkeletonLoading from "@/components/SkelitonLoading";
import { formatHumanErrorMessage } from "@/lib/toast";
import Header from "../employee/components/Header";
import { useDashboardData } from "../useDashboardData";
import ProjectsSection from "./sections/ProjectsSection";

export const dynamic = "force-dynamic";

export default function ClientDashboard() {
  const { loading, error, refetch, user, me } = useDashboardData("client");
  const [activeSection, setActiveSection] = useState("projects");
  const [supportOpen, setSupportOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const navItems = [
    { label: "Projects", icon: FolderOpen, key: "projects" },
  ];

  if (loading) {
    return <SkeletonLoading />;
  }
  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-5 rounded-2xl text-center shadow-xs max-w-md">
          <p className="font-bold text-base text-red-900">Dashboard Unavailable</p>
          <p className="text-xs text-red-700 mt-1 mb-4 leading-relaxed">
            {formatHumanErrorMessage(
              error,
              "We encountered an issue loading your client projects. Please try again.",
            )}
          </p>
          <button
            onClick={() => refetch()}
            className="text-xs bg-red-100 hover:bg-red-200 text-red-800 px-4 py-2 rounded-xl font-semibold transition"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="contents md:flex md:h-full md:w-auto md:flex-col md:rounded-2xl shrink-0">
        <Sidebar
          navItems={navItems}
          activeSection={activeSection}
          setActiveSection={setActiveSection}
          setSupportOpen={setSupportOpen}
          currentRole="client"
          mobileOpen={isMobileSidebarOpen}
          onMobileClose={() => setIsMobileSidebarOpen(false)}
        />
      </div>

      <div className="flex-1 flex flex-col gap-2 overflow-hidden min-w-0 min-h-0">
        {/* Mobile menu bar */}
        <div className="sticky top-2 z-30 flex items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-xs md:hidden shrink-0">
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            <Menu className="h-4 w-4" />
            Menu
          </button>
          <span className="text-sm font-semibold text-[#073933] capitalize">
            {activeSection.replace("-", " ")}
          </span>
        </div>

        {/* Global Dashboard Header */}
        <Header
          userName={user?.name || me?.name || "Client"}
          activeSection={activeSection}
          onRefresh={() => refetch()}
        />

        <div className="flex-1 min-h-0 min-w-0 flex flex-col overflow-hidden">
          {activeSection === "projects" && <ProjectsSection />}
        </div>
      </div>
      {supportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-3 backdrop-blur-sm">
          {/* Modal */}
          <div className="relative w-full max-w-[420px] bg-white rounded-2xl p-6 shadow-xl">
            {/* Close Button */}
            <button
              onClick={() => setSupportOpen(false)}
              className="absolute top-4 end-4 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200"
            >
              ✕
            </button>

            {/* Title */}
            <h2 className="text-xl font-semibold text-center text-[#073933] mb-4">
              Need some Help?
            </h2>

            {/* Image */}
            <div className="w-full h-40 rounded-xl bg-gray-100 flex items-center justify-center mb-4 overflow-hidden">
              <img
                src={supportImg.src}
                alt="support"
                className="object-contain h-full"
              />
            </div>

            {/* Description */}
            <p className="text-sm text-gray-600 text-center mb-5">
              Describe your question and our specialists will answer you within
              24 hours.
            </p>

            {/* Subject */}
            <div className="mb-4">
              <label className="text-sm text-gray-500 mb-1 block">
                Request Subject
              </label>
              <select className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#6c63ff]">
                <option>Technical difficulties</option>
                <option>Billing issue</option>
                <option>General inquiry</option>
              </select>
            </div>

            {/* Description */}
            <div className="mb-6">
              <label className="text-sm text-gray-500 mb-1 block">
                Description
              </label>
              <textarea
                placeholder="Add some description of the request"
                className="w-full border rounded-lg px-3 py-2 text-sm h-24 outline-none focus:ring-2 focus:ring-[#6c63ff]"
              />
            </div>

            {/* Button */}
            <button className="w-full bg-[#073933] text-white py-3 rounded-xl font-medium hover:bg-[#0a4a42] transition">
              Send Request
            </button>
          </div>
        </div>
      )}
    </>
  );
}
