import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import SkeletonLoading from "@/components/SkelitonLoading";
import { useSocket } from "@/context/SocketContext";
import toast from "react-hot-toast";
import { useDashboardData } from "../../useDashboardData";
import CreateUserDialog from "../components/CreateUserDialog";
import EmployeesList from "../components/EmployeesList";
import NearestEvents from "../components/NearestEvents";

const Dashboard = ({
  setActiveSection,
}: {
  setActiveSection: (key: string) => void;
}) => {
  const [isCreateUserOpen, setIsCreateUserOpen] = useState(false);
  const { events, activities, user, workloadMembers, loading, refetch } =
    useDashboardData("supervisor");
  const { socket, onlineUsers } = useSocket();

  useEffect(() => {
    if (!socket) return;

    const handleEmployeeLoginLocation = (data: {
      employeeId: number;
      employeeName: string;
      employeeEmail: string;
      role?: string;
      latitude?: number | null;
      longitude?: number | null;
      accuracy?: number | null;
      time?: string;
    }) => {
      refetch();
      const hasCoords = data.latitude != null && data.longitude != null;
      const mapUrl = hasCoords
        ? `https://www.google.com/maps?q=${data.latitude},${data.longitude}`
        : null;

      toast(
        (t) => (
          <div className="flex flex-col gap-1 text-sm text-gray-800">
            <span className="font-semibold text-gray-900">
              📍 Employee Logged In
            </span>
            <span className="text-xs text-gray-700">
              {data.employeeName || "Employee"} ({data.employeeEmail})
            </span>
            {hasCoords ? (
              <a
                href={mapUrl!}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-emerald-700 underline hover:text-emerald-800 text-xs mt-0.5"
                onClick={() => toast.dismiss(t.id)}
              >
                View login location on Google Maps
              </a>
            ) : (
              <span className="text-[11px] text-gray-400">
                Location coordinates unavailable
              </span>
            )}
          </div>
        ),
        { duration: 8000 },
      );
    };

    socket.on("employee_login_location", handleEmployeeLoginLocation);

    return () => {
      socket.off("employee_login_location", handleEmployeeLoginLocation);
    };
  }, [socket, refetch]);

  // Filter workloadMembers to show only online ones
  const onlinePersons = (workloadMembers || [])
    .filter((member) => onlineUsers.includes(Number(member.id)))
    .slice(0, 10); // Show top 10 online

  if (loading) {
    return <SkeletonLoading />;
  }
  return (
    <motion.div
      className="flex-1 min-h-0 w-full flex flex-col overflow-hidden bg-[#F4F9FD]"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex-1 flex flex-row gap-4 overflow-hidden min-h-0">
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden">
          <div className="flex items-center justify-between rounded-2xl bg-white p-3.5 border border-slate-100 shadow-2xs">
            <div>
              <h2 className="text-sm font-bold text-[#073933]">Team Directory</h2>
              <p className="text-xs text-slate-500">Manage employee accounts and role assignments</p>
            </div>
            <button
              type="button"
              onClick={() => setIsCreateUserOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#073933] hover:bg-[#0b534b] text-white px-3.5 py-2 text-xs font-bold transition shadow-2xs cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Create User
            </button>
          </div>
          <CreateUserDialog
            open={isCreateUserOpen}
            onClose={() => setIsCreateUserOpen(false)}
          />
          <div className="flex-1 overflow-y-auto flex flex-col gap-3 pe-0 xl:pr-2">
            <EmployeesList setActiveSection={setActiveSection} />
          </div>
        </div>

        {/* RIGHT PANEL: Fixed Width, Full Height Split matching Employee Dashboard */}
        <div className="w-80 flex flex-col gap-4 h-full min-h-0 shrink-0">
          {/* Top Half: Nearest Events */}
          <div className="flex-1 min-h-0 bg-white rounded-xl flex flex-col shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-50 flex items-center justify-between">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-500">
                Upcoming Events
              </h3>
              <span className="text-[9px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded font-bold">
                {events?.length || 0}
              </span>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              <NearestEvents
                events={events}
                setActiveSection={setActiveSection}
                onEventCreated={() => refetch()}
              />
            </div>
          </div>

          {/* Bottom Half: Online Persons */}
          <div className="flex-1 min-h-0 bg-white rounded-xl flex flex-col shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-50 flex items-center justify-between">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-500">
                Online Persons
              </h3>
              <div className="flex items-center gap-1.5">
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[9px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-bold">
                  {onlinePersons.length} Live
                </span>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              <div className="flex h-full flex-col">
                <div className="flex-1 space-y-3">
                  {onlinePersons.length > 0 ? (
                    onlinePersons.map((person, idx) => (
                      <div
                        key={person.id || idx}
                        className="flex items-center gap-3"
                      >
                        <div className="relative">
                          <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600 overflow-hidden">
                            {person.pfp || person.avatar_url ? (
                              <img
                                src={person.pfp || person.avatar_url}
                                alt={person.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              person.name
                                .split(" ")
                                .map((n: string) => n[0])
                                .join("")
                            )}
                          </div>
                          <div className="absolute -bottom-0.5 -end-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-green-500"></div>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-bold text-gray-900">
                            {person.name}
                          </p>
                          <p className="truncate text-[11px] text-gray-500">
                            {person.job_title ||
                              person.department ||
                              "Team Member"}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full py-4 text-center">
                      <p className="text-xs text-gray-500">No employees online</p>
                      <p className="text-[11px] text-gray-500 mt-1 italic">
                        Live status from Socket.io
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
