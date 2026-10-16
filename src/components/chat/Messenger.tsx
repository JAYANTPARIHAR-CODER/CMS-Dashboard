"use client";
import { format } from "date-fns";
import {
  ArrowDown,
  AtSign,
  Check,
  CheckCheck,
  ChevronDown,
  FileText,
  Image as ImageIcon,
  Info,
  Link2,
  MessageCircle,
  MessageSquare,
  MoreHorizontal,
  Paperclip,
  Plus,
  Search,
  Send,
  Shield,
  Smile,
  Sparkles,
  Trash2,
  User,
  UserMinus,
  UserPlus,
  Users,
  X,
  XCircle,
} from "lucide-react";
import type React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDashboardData } from "@/app/(dashboard)/dashboard/useDashboardData";
import ConfirmationAlert from "@/components/ConfirmationAlert";
import Translate from "@/components/shared/Translate";
import { useSocket } from "@/context/SocketContext";
import { apiFetch } from "@/lib/api";
import { showToast } from "@/lib/toast";

interface Message {
  id: string;
  content: string;
  created_at: string;
  sender_id: number | null;
  sender_name: string;
  sender_avatar?: string | null;
  type?: "text" | "system";
}

interface Participant {
  id: number;
  name: string;
  status: string;
  job_title: string;
  avatar_url?: string | null;
  is_admin?: boolean;
}

interface Conversation {
  id: number;
  type: "direct" | "group";
  name: string | null;
  created_by: number;
  created_at?: string;
  participants: Participant[];
  last_message: {
    content: string;
    created_at: string;
    type?: "text" | "system";
  } | null;
  unread_count: number;
}

export default function Messenger() {
  const { me, loading: dashboardLoading } = useDashboardData("employee");
  const { socket, onlineUsers, isConnected } = useSocket();
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    apiFetch("/auth/me")
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) setCurrentUser(res.data);
      })
      .catch(() => {});
  }, []);

  const currentUserId = useMemo(() => {
    if (currentUser?.id) return Number(currentUser.id);
    if (me?.id) return Number(me.id);
    if (typeof window !== "undefined") {
      try {
        const u = JSON.parse(localStorage.getItem("user") || "{}");
        if (u?.id) return Number(u.id);
      } catch (e) {}
    }
    return null;
  }, [currentUser?.id, me?.id]);

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] =
    useState<Conversation | null>(null);
  const activeConversationRef = useRef<Conversation | null>(null);
  useEffect(() => {
    activeConversationRef.current = activeConversation;
  }, [activeConversation]);

  const [conversationSearch, setConversationSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "direct" | "group">("all");
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Record<number, string>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const notificationSound = useRef<HTMLAudioElement | null>(null);

  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [showUserSearch, setShowUserSearch] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [alert, setAlert] = useState<{
    isOpen: boolean;
    title: string;
    description?: string;
    type: "success" | "error" | "info" | "warning";
    onConfirm?: () => void;
    confirmLabel?: string;
  }>({
    isOpen: false,
    title: "",
    type: "info",
  });

  const [_memberToRemove, _setMemberToRemove] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const fetchConversations = useCallback(async () => {
    try {
      const response = await apiFetch("/chat/conversations");
      if (response.ok) {
        const res = await response.json();
        const convList = Array.isArray(res.data) ? res.data : [];
        setConversations(convList);
        setActiveConversation((prev) => {
          if (prev) {
            return convList.find((c: any) => Number(c.id) === Number(prev.id)) || prev;
          }
          return convList.length > 0 ? convList[0] : null;
        });
      } else {
        setConversations([]);
      }
    } catch (error) {
      console.error("Failed to fetch conversations", error);
      setConversations([]);
    }
  }, []);

  const fetchAllUsers = useCallback(async () => {
    try {
      const response = await apiFetch("/auth/users");
      if (response.ok) {
        const res = await response.json();
        setAllUsers(Array.isArray(res.data) ? res.data : []);
      } else {
        setAllUsers([]);
      }
    } catch (error) {
      console.error("Failed to fetch users", error);
      setAllUsers([]);
    }
  }, []);

  const loadInitialData = useCallback(async () => {
    setIsLoading(true);
    await Promise.all([fetchConversations(), fetchAllUsers()]);
    setIsLoading(false);
  }, [fetchConversations, fetchAllUsers]);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }, []);

  const fetchMessages = useCallback(
    async (convId: number) => {
      try {
        const response = await apiFetch(
          `/chat/conversations/${convId}/messages`,
        );
        if (response.ok) {
          const res = await response.json();
          setMessages(Array.isArray(res.data) ? res.data : []);
          scrollToBottom();
        } else {
          setMessages([]);
        }
      } catch (error) {
        console.error("Failed to fetch messages", error);
        setMessages([]);
      }
    },
    [scrollToBottom],
  );

  const markAsRead = useCallback(async (convId: number) => {
    try {
      await apiFetch(`/chat/conversations/${convId}/read`, { method: "POST" });
      setConversations((prev) =>
        (prev || []).map((c) =>
          c.id === convId ? { ...c, unread_count: 0 } : c,
        ),
      );
    } catch (error) {
      console.error("Failed to mark as read", error);
    }
  }, []);

  useEffect(() => {
    notificationSound.current = new Audio(
      "https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3",
    );
    loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    if (activeConversation?.id) {
      const convId = Number(activeConversation.id);
      fetchMessages(convId);
      socket?.emit("join_conversation", convId);
      markAsRead(convId);
    }
    return () => {
      if (activeConversation?.id) {
        socket?.emit("leave_conversation", Number(activeConversation.id));
      }
    };
  }, [activeConversation?.id, socket, fetchMessages, markAsRead]);

  // Re-join conversation room when socket reconnects
  useEffect(() => {
    if (!socket) return;
    const handleConnect = () => {
      if (activeConversation?.id) {
        socket.emit("join_conversation", Number(activeConversation.id));
      }
    };
    socket.on("connect", handleConnect);
    return () => {
      socket.off("connect", handleConnect);
    };
  }, [socket, activeConversation?.id]);

  useEffect(() => {
    if (!socket) return;

    socket.on(
      "message_received",
      (message: Message & { conversation_id: number }) => {
        const currentActiveId = activeConversationRef.current?.id;
        if (
          Number(currentActiveId) === Number(message.conversation_id)
        ) {
          setMessages((prev) => [
            ...prev,
            {
              ...message,
              id: message.id || `msg-${Date.now()}-${Math.random()}`,
            },
          ]);
          scrollToBottom();
        } else {
          notificationSound.current?.play().catch(() => {});
        }

        setConversations((prev) =>
          (prev || []).map((c) =>
            Number(c.id) === Number(message.conversation_id)
              ? {
                  ...c,
                  last_message: {
                    content: message.content,
                    created_at: message.created_at,
                  },
                  unread_count:
                    Number(activeConversationRef.current?.id) ===
                    Number(message.conversation_id)
                      ? 0
                      : c.unread_count + 1,
                }
              : c,
          ),
        );
      },
    );

    socket.on("typing_started", ({ userId, userName, conversationId }) => {
      if (Number(activeConversationRef.current?.id) === Number(conversationId)) {
        setTypingUsers((prev) => ({ ...prev, [userId]: userName }));
      }
    });

    socket.on("typing_stopped", ({ userId, conversationId }) => {
      if (Number(activeConversationRef.current?.id) === Number(conversationId)) {
        setTypingUsers((prev) => {
          const next = { ...prev };
          delete next[userId];
          return next;
        });
      }
    });

    socket.on("removed_from_group", ({ conversationId }) => {
      setConversations((prev) =>
        (prev || []).filter((c) => Number(c.id) !== Number(conversationId)),
      );
      if (Number(activeConversationRef.current?.id) === Number(conversationId)) {
        setActiveConversation(null);
        setAlert({
          isOpen: true,
          title: "Removed from Group",
          description: "You have been removed from this group by the admin.",
          type: "info",
        });
      }
    });

    return () => {
      socket.off("message_received");
      socket.off("typing_started");
      socket.off("typing_stopped");
      socket.off("removed_from_group");
    };
  }, [socket, scrollToBottom]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConversation?.id) return;

    if (!socket || (!socket.connected && !isConnected)) {
      showToast.warning("Connecting to chat server, please retry in a moment.");
      return;
    }

    const convId = Number(activeConversation.id);
    if (Number.isNaN(convId)) {
      console.error("Invalid conversation ID:", activeConversation.id);
      return;
    }

    socket.emit("send_message", {
      conversationId: convId,
      content: newMessage.trim(),
    });

    setNewMessage("");
    stopTyping();
  };

  const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessage(e.target.value);

    if (!isTyping && activeConversation && socket) {
      setIsTyping(true);
      socket.emit("typing_start", activeConversation.id);
    }

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(stopTyping, 3000);
  };

  const stopTyping = () => {
    if (isTyping && activeConversation && socket) {
      setIsTyping(false);
      socket.emit("typing_stop", activeConversation.id);
    }
  };

  const handleStartDirectMessage = async (userId: number) => {
    try {
      const response = await apiFetch("/chat/conversations", {
        method: "POST",
        body: JSON.stringify({
          type: "direct",
          participantIds: [userId],
        }),
      });
      if (response.ok) {
        const res = await response.json();
        // Check if conversation already exists in our list
        const exists = conversations.find(
          (c) => Number(c.id) === Number(res.data.id),
        );
        if (!exists) {
          setConversations((prev) => [res.data, ...(prev || [])]);
        }
        setActiveConversation(res.data);
        setShowUserSearch(false);
        setSearchQuery("");
      }
    } catch (error) {
      console.error("Failed to start direct message", error);
    }
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim() || selectedUsers.length === 0) return;
    try {
      const response = await apiFetch("/chat/conversations", {
        method: "POST",
        body: JSON.stringify({
          type: "group",
          name: groupName,
          participantIds: selectedUsers,
        }),
      });
      if (response.ok) {
        const res = await response.json();
        setConversations((prev) => [res.data, ...(prev || [])]);
        setShowCreateGroup(false);
        setGroupName("");
        setSelectedUsers([]);
        setActiveConversation(res.data);
        setAlert({
          isOpen: true,
          title: "Group created successfully!",
          type: "success",
        });
      }
    } catch (error) {
      console.error("Failed to create group", error);
    }
  };

  const handleAddMembers = async () => {
    if (!activeConversation || selectedUsers.length === 0) return;
    try {
      await apiFetch(
        `/chat/conversations/${activeConversation.id}/participants`,
        {
          method: "POST",
          body: JSON.stringify({ participantIds: selectedUsers }),
        },
      );
      fetchConversations();
      setShowAddMember(false);
      setSelectedUsers([]);
    } catch (error) {
      console.error("Failed to add members", error);
    }
  };

  const handleRemoveMember = (userId: number, userName: string) => {
    setAlert({
      isOpen: true,
      title: "Remove Member",
      description: `Are you sure you want to remove ${userName} from this group?`,
      type: "warning",
      confirmLabel: "Remove",
      onConfirm: () => confirmRemoveMember(userId, userName),
    });
  };

  const confirmRemoveMember = async (userId: number, userName: string) => {
    if (!activeConversation) return;
    try {
      await apiFetch(
        `/chat/conversations/${activeConversation.id}/participants/${userId}`,
        {
          method: "DELETE",
        },
      );

      // Update local state for active conversation participants immediately
      setActiveConversation((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          participants: prev.participants.filter(
            (p) => Number(p.id) !== Number(userId),
          ),
        };
      });

      fetchConversations();

      setAlert({
        isOpen: true,
        title: "Member Removed",
        description: `${userName} has been removed from the group.`,
        type: "success",
      });

      if (userId === me?.id) setActiveConversation(null);
    } catch (error) {
      console.error("Failed to remove member", error);
      setAlert({
        isOpen: true,
        title: "Error",
        description: "Failed to remove member. Please try again.",
        type: "error",
      });
    }
  };

  const handleDeleteConversation = (type: "self" | "permanent") => {
    if (!activeConversation) return;

    const isGroup = activeConversation.type === "group";
    const title =
      type === "permanent"
        ? "Delete Group Permanently"
        : isGroup
          ? "Leave Group"
          : "Delete Chat";
    const description =
      type === "permanent"
        ? "Are you sure? This will delete the group and all messages for EVERYONE."
        : `Are you sure you want to ${isGroup ? "leave" : "delete"} this ${isGroup ? "group" : "chat"}? This will clear your chat history.`;

    setAlert({
      isOpen: true,
      title,
      description,
      type: type === "permanent" ? "error" : "warning",
      confirmLabel: type === "permanent" ? "Delete for All" : "Delete for Me",
      onConfirm: () => confirmDeleteConversation(type),
    });
  };

  const confirmDeleteConversation = async (type: "self" | "permanent") => {
    if (!activeConversation) return;
    try {
      await apiFetch(
        `/chat/conversations/${activeConversation.id}?type=${type}`,
        {
          method: "DELETE",
        },
      );

      setConversations((prev) =>
        (prev || []).filter(
          (c) => Number(c.id) !== Number(activeConversation.id),
        ),
      );
      setActiveConversation(null);
      setShowDetails(false);

      setAlert({
        isOpen: true,
        title: "Success",
        description: `Conversation ${type === "permanent" ? "deleted for everyone" : "removed from your end"}.`,
        type: "success",
      });
    } catch (error) {
      console.error("Failed to delete conversation", error);
      setAlert({
        isOpen: true,
        title: "Error",
        description: "Failed to delete conversation. Please try again.",
        type: "error",
      });
    }
  };

  const filteredUsers = (allUsers || []).filter(
    (u) =>
      Number(u.id) !== Number(currentUserId) &&
      (u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  const toggleUserSelection = (userId: number) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    );
  };

  const groups = (conversations || []).filter((c) => c.type === "group");
  const directMessages = (conversations || []).filter(
    (c) => c.type === "direct",
  );

  const filteredGroups = useMemo(() => {
    if (!conversationSearch.trim()) return groups;
    const q = conversationSearch.toLowerCase();
    return groups.filter((c) => c.name?.toLowerCase().includes(q));
  }, [groups, conversationSearch]);

  const filteredDirectMessages = useMemo(() => {
    if (!conversationSearch.trim()) return directMessages;
    const q = conversationSearch.toLowerCase();
    return directMessages.filter((c) => {
      const other = (c.participants || []).find(
        (p) => Number(p.id) !== Number(currentUserId),
      );
      return (
        other?.name.toLowerCase().includes(q) ||
        other?.job_title?.toLowerCase().includes(q)
      );
    });
  }, [directMessages, conversationSearch, currentUserId]);

  if (dashboardLoading || isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="h-14 w-14 rounded-full border-4 border-slate-100 border-t-[#073933] animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <MessageSquare className="h-6 w-6 text-[#073933]" />
            </div>
          </div>
          <p className="text-slate-500 font-medium text-xs">
            <Translate text="Loading Messenger..." />
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full bg-[#F8FAFC] overflow-hidden rounded-2xl border border-gray-100 shadow-sm relative">
      {!isConnected && (
        <div className="absolute top-2 start-1/2 -translate-x-1/2 z-[110] bg-[#eef7ff] text-[#073933] px-3.5 py-1 rounded-full text-xs font-bold border border-blue-200 shadow-sm">
          <Translate text="Connecting to real-time server..." />
        </div>
      )}
      {/* Sidebar - Conversations */}
      <div className="w-80 flex flex-col border-e border-slate-100 bg-white">
        <div className="p-4 flex items-center justify-between border-b border-slate-100">
          <div>
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">
              <Translate text="Messages" />
            </h2>
            <p className="text-[11px] text-slate-400 font-medium">
              {conversations.length} conversation{conversations.length === 1 ? "" : "s"}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowUserSearch(true)}
              className="p-2 hover:bg-[#eef7ff] hover:text-[#073933] text-slate-600 bg-slate-50 border border-slate-200/80 rounded-xl transition-all shadow-2xs"
              title="Start direct message"
            >
              <Search size={15} />
            </button>
            <button
              onClick={() => setShowCreateGroup(true)}
              className="p-2 bg-[#073933] hover:bg-[#0b534b] text-white rounded-xl transition-all shadow-xs flex items-center gap-1 text-xs font-semibold"
              title="Create new group"
            >
              <Plus size={15} />
              <span className="hidden sm:inline text-[11px]">New</span>
            </button>
          </div>
        </div>

        {/* Quick Search within Conversations */}
        <div className="px-3 pt-2.5 pb-2">
          <div className="relative">
            <Search
              size={14}
              className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={conversationSearch}
              onChange={(e) => setConversationSearch(e.target.value)}
              placeholder="Search conversations..."
              className="w-full bg-slate-50 border border-slate-200/80 rounded-xl ps-9 pe-3 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 outline-none focus:border-[#073933] focus:bg-white focus:ring-2 focus:ring-[#073933]/10 transition-all"
            />
            {conversationSearch && (
              <button
                onClick={() => setConversationSearch("")}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X size={12} />
              </button>
            )}
          </div>
        </div>

        {/* Conversation Type Filter Tabs */}
        <div className="px-3 pb-2.5 border-b border-slate-100 flex items-center gap-1">
          <button
            onClick={() => setActiveTab("all")}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all text-center ${
              activeTab === "all"
                ? "bg-[#073933] text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            All
          </button>
          <button
            onClick={() => setActiveTab("direct")}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all text-center flex items-center justify-center gap-1 ${
              activeTab === "direct"
                ? "bg-[#073933] text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Direct
            {directMessages.length > 0 && (
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-semibold ${
                activeTab === "direct" ? "bg-white/20 text-white" : "bg-slate-200/80 text-slate-600"
              }`}>
                {directMessages.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("group")}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all text-center flex items-center justify-center gap-1 ${
              activeTab === "group"
                ? "bg-[#073933] text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Groups
            {groups.length > 0 && (
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-semibold ${
                activeTab === "group" ? "bg-white/20 text-white" : "bg-slate-200/80 text-slate-600"
              }`}>
                {groups.length}
              </span>
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {/* Groups Section */}
          {(activeTab === "all" || activeTab === "group") && filteredGroups.length > 0 && (
            <div className="mb-3">
              {activeTab === "all" && (
                <div className="flex items-center justify-between px-2.5 py-1 mb-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Users size={12} className="text-[#073933]" />
                    Groups ({filteredGroups.length})
                  </span>
                </div>
              )}
              <div className="space-y-1">
                {filteredGroups.map((conv) => (
                  <ConversationItem
                    key={conv.id}
                    conversation={conv}
                    isActive={activeConversation?.id === conv.id}
                    onClick={() => setActiveConversation(conv)}
                    isOnline={false}
                    currentUserId={currentUserId ?? undefined}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Direct Messages Section */}
          {(activeTab === "all" || activeTab === "direct") && filteredDirectMessages.length > 0 && (
            <div>
              {activeTab === "all" && (
                <div className="flex items-center justify-between px-2.5 py-1 mb-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <User size={12} className="text-[#073933]" />
                    Direct Messages ({filteredDirectMessages.length})
                  </span>
                </div>
              )}
              <div className="space-y-1">
                {filteredDirectMessages.map((conv) => {
                  const participants = conv.participants || [];
                  const otherUser = participants.find(
                    (p) => Number(p.id) !== Number(currentUserId),
                  );
                  return (
                    <ConversationItem
                      key={conv.id}
                      conversation={conv}
                      isActive={activeConversation?.id === conv.id}
                      onClick={() => setActiveConversation(conv)}
                      isOnline={
                        otherUser
                          ? onlineUsers.includes(Number(otherUser.id))
                          : false
                      }
                      currentUserId={currentUserId ?? undefined}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Empty Search / Empty Conversations */}
          {((activeTab === "all" && filteredGroups.length === 0 && filteredDirectMessages.length === 0) ||
            (activeTab === "group" && filteredGroups.length === 0) ||
            (activeTab === "direct" && filteredDirectMessages.length === 0)) && (
            <div className="py-12 px-4 text-center">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-2 text-slate-400">
                <MessageSquare size={18} />
              </div>
              <p className="text-xs font-semibold text-slate-700">
                {conversationSearch ? "No conversations found" : "No chats in this category"}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {conversationSearch
                  ? `Nothing matches "${conversationSearch}"`
                  : "Start a new conversation to get connected"}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-white">
        {activeConversation ? (
          (() => {
            const isGroup = activeConversation.type === "group";
            const participants = activeConversation.participants || [];
            const otherParticipant = participants.find(
              (p) => Number(p.id) !== Number(currentUserId),
            );
            const displayName = isGroup
              ? activeConversation.name || "Group Chat"
              : otherParticipant?.name || "Direct Message";
            const displayJob = isGroup
              ? `${participants.length} members`
              : otherParticipant?.job_title || "Team Member";
            const displayAvatar = isGroup ? null : otherParticipant?.avatar_url;

            return (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
                  <div className="flex items-center gap-3">
                    <div className="relative shrink-0">
                      <ChatAvatar
                        src={displayAvatar}
                        name={displayName}
                        isGroup={isGroup}
                        size="md"
                      />
                      {!isGroup &&
                        otherParticipant &&
                        onlineUsers.includes(Number(otherParticipant.id)) && (
                          <div
                            className="absolute bottom-0 end-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full shadow-2xs"
                            title="Online"
                          />
                        )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-sm text-slate-900 leading-tight">
                          {displayName}
                        </h3>
                        {isGroup && (
                          <span className="bg-[#eef7ff] text-[#073933] text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-200/50">
                            Group
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 font-medium flex items-center gap-1.5">
                        {displayJob}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isGroup &&
                      Number(activeConversation.created_by) ===
                        Number(currentUserId) && (
                        <button
                          onClick={() => setShowAddMember(true)}
                          className="p-2.5 hover:bg-[#eef7ff] bg-slate-50 border border-slate-200 rounded-xl text-[#073933] transition-colors"
                          title="Add members"
                        >
                          <UserPlus size={16} />
                        </button>
                      )}
                    <button className="p-2.5 hover:bg-slate-100 bg-slate-50 border border-slate-200 rounded-xl text-slate-600 transition-colors">
                      <Search size={16} />
                    </button>

                    <button
                      onClick={() => setShowDetails(!showDetails)}
                      className={`p-2.5 hover:bg-slate-100 rounded-xl transition-colors ${
                        showDetails
                          ? "bg-[#eef7ff] text-[#073933]"
                          : "text-slate-600"
                      }`}
                    >
                      <MoreHorizontal size={16} />
                    </button>
                  </div>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  <div className="flex justify-center mb-6">
                    <span className="text-xs text-slate-500 bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
                      Today, {format(new Date(), "MMMM d")}
                    </span>
                  </div>

                  {messages.map((msg, index) => {
                    const isMe = Boolean(
                      currentUserId &&
                        Number(msg.sender_id) === Number(currentUserId),
                    );
                    const senderParticipant = participants.find(
                      (p) => Number(p.id) === Number(msg.sender_id),
                    );
                    return (
                      <MessageBubble
                        key={msg.id || `msg-${index}-${msg.created_at}`}
                        message={msg}
                        isMe={isMe}
                        showAvatar={
                          index === 0 ||
                          Number(messages[index - 1].sender_id) !==
                            Number(msg.sender_id)
                        }
                        currentUserAvatar={
                          currentUser?.avatar_url || me?.avatar_url
                        }
                        senderAvatar={senderParticipant?.avatar_url}
                      />
                    );
                  })}

                  {/* Typing Indicator */}
                  {Object.keys(typingUsers).length > 0 && (
                    <div className="flex items-center gap-2 text-xs text-slate-400 animate-pulse mt-4">
                      <div className="flex gap-1">
                        <div className="w-1.5 h-1.5 bg-[#073933] rounded-full animate-bounce"></div>
                        <div className="w-1.5 h-1.5 bg-[#073933] rounded-full animate-bounce [animation-delay:0.2s]"></div>
                        <div className="w-1.5 h-1.5 bg-[#073933] rounded-full animate-bounce [animation-delay:0.4s]"></div>
                      </div>
                      <span>
                        {Object.values(typingUsers).join(", ")} typing...
                      </span>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 border-t border-slate-100 bg-white">
                  <form
                    onSubmit={handleSendMessage}
                    className="flex items-center gap-2.5 bg-slate-50/90 rounded-2xl p-2 border border-slate-200/90 focus-within:bg-white focus-within:border-[#073933] focus-within:ring-2 focus-within:ring-[#073933]/12 transition-all shadow-2xs"
                  >
                    <div className="flex items-center gap-0.5 px-1">
                      <button
                        type="button"
                        className="p-2 text-slate-400 hover:text-[#073933] hover:bg-[#eef7ff] rounded-xl transition-colors"
                        title="Attach file"
                      >
                        <Paperclip size={17} />
                      </button>
                      <button
                        type="button"
                        className="p-2 text-slate-400 hover:text-[#073933] hover:bg-[#eef7ff] rounded-xl transition-colors hidden sm:block"
                        title="Insert link"
                      >
                        <Link2 size={17} />
                      </button>
                      <button
                        type="button"
                        className="p-2 text-slate-400 hover:text-[#073933] hover:bg-[#eef7ff] rounded-xl transition-colors hidden sm:block"
                        title="Mention colleague"
                      >
                        <AtSign size={17} />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={newMessage}
                      onChange={handleTyping}
                      placeholder={`Message ${displayName}...`}
                      className="flex-1 bg-transparent border-none outline-none text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 font-medium py-1"
                    />
                    <div className="flex items-center gap-1.5 pe-1">
                      <button
                        type="button"
                        className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-xl transition-colors"
                        title="Insert emoji"
                      >
                        <Smile size={17} />
                      </button>
                      <button
                        type="submit"
                        className="p-2.5 bg-[#073933] hover:bg-[#0b534b] text-white rounded-xl transition-all shadow-xs active:scale-95 disabled:opacity-30 disabled:scale-100 flex items-center justify-center shrink-0"
                        disabled={!newMessage.trim()}
                        title="Send message"
                      >
                        <Send size={15} />
                      </button>
                    </div>
                  </form>
                </div>
              </>
            );
          })()
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center bg-slate-50/40">
            <div className="w-16 h-16 bg-[#eef7ff] text-[#073933] rounded-2xl flex items-center justify-center mb-4 border border-blue-100 shadow-2xs">
              <MessageSquare size={30} />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              <Translate text="Welcome to Obrive Messenger" />
            </h3>
            <p className="max-w-xs text-xs text-slate-500 leading-relaxed mb-4">
              Select a conversation from the sidebar or start a new chat with your team.
            </p>
            <button
              onClick={() => setShowUserSearch(true)}
              className="py-2 px-4 bg-[#073933] hover:bg-[#0b534b] text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5"
            >
              <Plus size={14} />
              Start New Message
            </button>
          </div>
        )}
      </div>

      {/* Details Sidebar */}
      {showDetails && activeConversation && (() => {
        const isGroup = activeConversation.type === "group";
        const participants = activeConversation.participants || [];
        const otherParticipant = participants.find(
          (p) => Number(p.id) !== Number(currentUserId),
        );
        const displayName = isGroup
          ? activeConversation.name || "Group Chat"
          : otherParticipant?.name || "Direct Message";
        const displayJob = isGroup
          ? `${participants.length} members`
          : otherParticipant?.job_title || "Team Member";
        const displayAvatar = isGroup ? null : otherParticipant?.avatar_url;

        return (
          <div className="w-80 border-s border-slate-200/80 bg-white flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900">
                  <Translate text="Details" />
                </h3>
                <p className="text-[11px] text-slate-400 font-medium">
                  {isGroup ? "Group Information" : "Participant Information"}
                </p>
              </div>
              <button
                onClick={() => setShowDetails(false)}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="p-6 flex flex-col items-center border-b border-slate-100 text-center bg-slate-50/50">
                <div className="mb-3.5 relative">
                  <ChatAvatar
                    src={displayAvatar}
                    name={displayName}
                    isGroup={isGroup}
                    size="xl"
                  />
                  {!isGroup && otherParticipant && onlineUsers.includes(Number(otherParticipant.id)) && (
                    <div
                      className="absolute bottom-1 end-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full shadow-2xs"
                      title="Online"
                    />
                  )}
                </div>
                <div className="flex items-center gap-1.5 mb-0.5">
                  <h4 className="text-base font-bold text-slate-900">
                    {displayName}
                  </h4>
                  {isGroup && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#eef7ff] text-[#073933] border border-blue-200/60">
                      Group
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  {displayJob}
                </p>

                <div className="flex items-center gap-2 mt-4 w-full">
                  <button className="flex-1 py-2 px-3 bg-white hover:bg-slate-50 rounded-xl border border-slate-200/80 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-2xs">
                    <Search size={14} />
                    Search
                  </button>
                  {isGroup &&
                    Number(activeConversation.created_by) ===
                      Number(currentUserId) && (
                      <button
                        onClick={() => setShowAddMember(true)}
                        className="flex-1 py-2 px-3 bg-[#073933] hover:bg-[#0b534b] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs"
                      >
                        <UserPlus size={14} />
                        Add Member
                      </button>
                    )}
                </div>
              </div>

              <div className="p-3 space-y-1">
                <DetailSection icon={<Info size={16} className="text-[#073933]" />} title="About & Info">
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-600 space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Created</span>
                      <span className="font-semibold text-slate-700">
                        {activeConversation.created_at
                          ? format(new Date(activeConversation.created_at), "MMM d, yyyy")
                          : "Recently"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Type</span>
                      <span className="font-semibold text-[#073933] uppercase text-[10px]">
                        {activeConversation.type}
                      </span>
                    </div>
                  </div>
                </DetailSection>

                <DetailSection
                  icon={<Users size={16} className="text-[#073933]" />}
                  title="Participants"
                  count={activeConversation.participants.length}
                  isOpen={true}
                  action={
                    isGroup &&
                    Number(activeConversation.created_by) ===
                      Number(currentUserId) ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowAddMember(true);
                        }}
                        className="p-1 hover:bg-[#eef7ff] text-[#073933] rounded-md transition-colors"
                        title="Add members"
                      >
                        <Plus size={14} />
                      </button>
                    ) : undefined
                  }
                >
                  <div className="space-y-1.5 mt-2">
                    {activeConversation.participants.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-xl group transition-colors border border-transparent hover:border-slate-100"
                      >
                        <div className="flex items-center gap-2.5 overflow-hidden">
                          <ChatAvatar
                            src={p.avatar_url}
                            name={p.name}
                            isGroup={false}
                            size="sm"
                          />
                          <div className="overflow-hidden">
                            <div className="flex items-center gap-1.5">
                              <p className="text-xs font-bold text-slate-800 truncate">
                                {p.name}
                              </p>
                              {p.is_admin && (
                                <span className="text-[9px] font-black bg-[#eef7ff] text-[#073933] px-1.5 py-0.2 rounded uppercase tracking-wider border border-blue-100">
                                  Admin
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-400 truncate">
                              {p.job_title || "Team Member"}
                            </p>
                          </div>
                        </div>
                        {Number(activeConversation.created_by) ===
                          Number(currentUserId) &&
                          Number(p.id) !== Number(currentUserId) && (
                            <button
                              onClick={() => handleRemoveMember(p.id, p.name)}
                              className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                              title="Remove member"
                            >
                              <UserMinus size={14} />
                            </button>
                          )}
                      </div>
                    ))}
                  </div>
                </DetailSection>

                <DetailSection icon={<ImageIcon size={16} className="text-[#073933]" />} title="Shared Media" />
                <DetailSection icon={<FileText size={16} className="text-[#073933]" />} title="Documents & Files" />
                <DetailSection icon={<Link2 size={16} className="text-[#073933]" />} title="Links" />
              </div>

              <div className="p-4 mt-auto border-t border-slate-100 flex flex-col gap-2">
                <button
                  onClick={() => handleDeleteConversation("self")}
                  className="w-full py-2.5 px-3.5 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl transition-colors text-start flex items-center gap-2.5"
                >
                  <XCircle size={16} />
                  {activeConversation.type === "group"
                    ? "Leave Conversation"
                    : "Hide Conversation"}
                </button>

              {activeConversation.type === "group" &&
                Number(activeConversation.created_by) ===
                  Number(currentUserId) && (
                  <button
                    onClick={() => handleDeleteConversation("permanent")}
                    className="w-full py-2.5 px-4 text-sm font-bold text-red-600 hover:bg-red-50 rounded-xl transition-colors text-start flex items-center gap-3"
                  >
                    <Trash2 size={18} />
                    <Translate text="Delete Group for Everyone" />
                  </button>
                )}
            </div>
          </div>
        </div>
        );
      })()}

      {/* Modals */}
      {(showCreateGroup || showAddMember || showUserSearch) && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900">
                {showCreateGroup
                  ? "Create New Group"
                  : showAddMember
                    ? "Add Members"
                    : "Start New Chat"}
              </h3>
              <button
                onClick={() => {
                  setShowCreateGroup(false);
                  setShowAddMember(false);
                  setShowUserSearch(false);
                  setSelectedUsers([]);
                  setSearchQuery("");
                }}
                className="p-1.5 hover:bg-gray-100 rounded-full text-gray-400"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {showCreateGroup && (
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2">
                    <Translate text="Group Name" />
                  </label>
                  <input
                    type="text"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="Enter group name..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#073933]/15 focus:border-[#073933] transition-all"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">
                  {showUserSearch ? "Search Employee" : "Select Members"}
                </label>
                <div className="relative mb-3">
                  <Search
                    className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400"
                    size={16}
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search users..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl ps-10 pe-4 py-2 text-sm outline-none focus:ring-2 focus:ring-[#073933]/15 focus:border-[#073933] transition-all"
                  />
                </div>
                <div className="max-h-60 overflow-y-auto space-y-1 pe-1 custom-scrollbar">
                  {filteredUsers.map((u) => (
                    <button
                      key={u.id}
                      onClick={() =>
                        showUserSearch
                          ? handleStartDirectMessage(u.id)
                          : toggleUserSelection(u.id)
                      }
                      className={`w-full flex items-center gap-3 p-2.5 rounded-xl transition-all ${
                        selectedUsers.includes(u.id)
                          ? "bg-[#eef7ff] border border-blue-100"
                          : "hover:bg-slate-50 border border-transparent"
                      }`}
                    >
                      <ChatAvatar
                        src={u.avatar_url}
                        name={u.name}
                        isGroup={false}
                        size="sm"
                      />
                      <div className="flex-1 text-start min-w-0">
                        <p className="text-sm font-bold text-gray-800 truncate">
                          {u.name}
                        </p>
                        <p className="text-xs text-gray-400 truncate">
                          {u.job_title || u.role}
                        </p>
                      </div>
                      {!showUserSearch && selectedUsers.includes(u.id) && (
                        <div className="bg-[#073933] text-white rounded-full p-1">
                          <Check size={12} />
                        </div>
                      )}
                      {showUserSearch && (
                        <div className="text-[#073933] p-1">
                          <Send size={16} />
                        </div>
                      )}
                    </button>
                  ))}
                  {filteredUsers.length === 0 && (
                    <div className="py-8 text-center text-gray-400 text-xs">
                      No employees found matching "{searchQuery}"
                    </div>
                  )}
                </div>
              </div>
            </div>
            {!showUserSearch && (
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-3">
                <button
                  onClick={() => {
                    setShowCreateGroup(false);
                    setShowAddMember(false);
                    setSelectedUsers([]);
                  }}
                  className="flex-1 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  <Translate text="Cancel" />
                </button>
                <button
                  onClick={
                    showCreateGroup ? handleCreateGroup : handleAddMembers
                  }
                  disabled={
                    (showCreateGroup && !groupName.trim()) ||
                    selectedUsers.length === 0
                  }
                  className="flex-1 py-2.5 bg-[#073933] hover:bg-[#0b534b] disabled:opacity-40 text-white text-xs font-bold rounded-xl shadow-xs transition-all"
                >
                  {showCreateGroup ? "Create Group" : "Add Selected"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmationAlert
        isOpen={alert.isOpen}
        title={alert.title}
        description={alert.description}
        type={alert.type}
        confirmLabel={alert.confirmLabel}
        onConfirm={alert.onConfirm}
        onCancel={() => setAlert((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}

function DetailSection({
  icon,
  title,
  count,
  children,
  isOpen: initialOpen = false,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  count?: number;
  children?: React.ReactNode;
  isOpen?: boolean;
  action?: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(initialOpen);

  return (
    <div className="overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors group"
      >
        <div className="flex items-center gap-3 text-gray-600">
          <div className="p-2 bg-gray-50 group-hover:bg-white rounded-lg transition-colors">
            {icon}
          </div>
          <span className="text-sm font-bold text-gray-700">{title}</span>
          {count !== undefined && (
            <span className="text-[10px] font-bold bg-gray-100 text-gray-400 px-1.5 py-0.5 rounded-full">
              {count}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {action}
          <ChevronDown
            size={16}
            className={`text-gray-400 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
          />
        </div>
      </button>

      {isOpen && children && (
        <div className="px-3 pb-3 animate-in fade-in slide-in-from-top-2 duration-200">
          {children}
        </div>
      )}
    </div>
  );
}

function ChatAvatar({
  src,
  name,
  isGroup = false,
  size = "md",
  className = "",
}: {
  src?: string | null;
  name?: string | null;
  isGroup?: boolean;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const sizeClasses = {
    xs: "w-6 h-6 text-[10px]",
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-11 h-11 text-sm",
    xl: "w-20 h-20 text-2xl",
  };

  const iconSizes = {
    xs: 12,
    sm: 16,
    md: 18,
    lg: 20,
    xl: 34,
  };

  const safeName = name?.trim() || "User";

  // If group, use group icon
  if (isGroup) {
    return (
      <div
        className={`${sizeClasses[size]} rounded-full bg-[#eef7ff] border border-blue-200/60 flex items-center justify-center text-[#073933] shrink-0 select-none shadow-2xs ${className}`}
        title={safeName}
      >
        <Users size={iconSizes[size]} className="stroke-[2.2]" />
      </div>
    );
  }

  // If dp is uploaded and hasn't failed to load
  const hasUploadedDp = Boolean(
    src && typeof src === "string" && src.trim().length > 0 && !imgError,
  );

  if (hasUploadedDp) {
    return (
      <div
        className={`${sizeClasses[size]} rounded-full bg-slate-100 border border-slate-200/80 flex items-center justify-center overflow-hidden shrink-0 select-none shadow-2xs ${className}`}
      >
        <img
          src={src!}
          alt={safeName}
          className="w-full h-full object-cover"
          onError={() => setImgError(true)}
        />
      </div>
    );
  }

  // Default fallback
  const defaultFallbackUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    safeName,
  )}&background=073933&color=ffffff&bold=true`;

  return (
    <div
      className={`${sizeClasses[size]} rounded-full bg-[#073933] border border-[#073933]/15 flex items-center justify-center overflow-hidden shrink-0 select-none shadow-2xs ${className}`}
      title={safeName}
    >
      <img
        src={defaultFallbackUrl}
        alt={safeName}
        className="w-full h-full object-cover"
        loading="lazy"
      />
    </div>
  );
}

function ConversationItem({
  conversation,
  isActive,
  onClick,
  isOnline,
  currentUserId,
}: {
  conversation: Conversation;
  isActive: boolean;
  onClick: () => void;
  isOnline: boolean;
  currentUserId?: number;
}) {
  const isGroup = conversation.type === "group";
  const participants = conversation.participants || [];
  const otherParticipant = participants.find(
    (p) => Number(p.id) !== Number(currentUserId),
  );
  const displayName = isGroup
    ? conversation.name || "Group Chat"
    : otherParticipant?.name || "Direct Message";
  const displayAvatar = isGroup ? null : otherParticipant?.avatar_url;

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 p-3 rounded-2xl transition-all relative text-start group ${
        isActive
          ? "bg-[#eef7ff] border border-blue-200/90 shadow-2xs"
          : "hover:bg-slate-50 border border-transparent"
      }`}
    >
      {/* Active Left Indicator Bar */}
      {isActive && (
        <span className="absolute start-0 top-3 bottom-3 w-1 bg-[#073933] rounded-e-full" />
      )}

      <div className="relative shrink-0">
        <ChatAvatar
          src={displayAvatar}
          name={displayName}
          isGroup={isGroup}
          size="lg"
        />
        {isOnline && !isGroup && (
          <div
            className="absolute bottom-0 end-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full shadow-2xs"
            title="Online"
          />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-baseline gap-2 mb-1">
          <h4
            className={`text-[13px] font-bold truncate transition-colors ${
              isActive
                ? "text-[#073933]"
                : "text-slate-900 group-hover:text-[#073933]"
            }`}
          >
            {displayName}
          </h4>
          <span
            className={`text-[10px] font-medium whitespace-nowrap shrink-0 ${
              isActive ? "text-[#073933]/70 font-semibold" : "text-slate-400"
            }`}
          >
            {conversation.last_message
              ? format(new Date(conversation.last_message.created_at), "HH:mm")
              : ""}
          </span>
        </div>

        <div className="flex justify-between items-center gap-2">
          <p
            className={`text-xs truncate flex-1 ${
              conversation.unread_count > 0
                ? "font-bold text-slate-900"
                : "text-slate-500"
            }`}
          >
            {conversation.last_message ? (
              conversation.last_message.type === "system" ? (
                <span className="italic text-slate-400">
                  {conversation.last_message.content}
                </span>
              ) : (
                conversation.last_message.content
              )
            ) : (
              <span className="text-slate-400 italic">No messages yet</span>
            )}
          </p>
          {conversation.unread_count > 0 && (
            <span className="bg-[#073933] text-white text-[10px] font-bold px-2 py-0.5 rounded-full min-w-[20px] text-center shadow-xs shrink-0">
              {conversation.unread_count}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

function MessageBubble({
  message,
  isMe,
  showAvatar,
  currentUserAvatar,
  senderAvatar,
}: {
  message: Message;
  isMe: boolean;
  showAvatar: boolean;
  currentUserAvatar?: string | null;
  senderAvatar?: string | null;
}) {
  if (message.type === "system") {
    return (
      <div className="flex justify-center my-4">
        <span className="text-[11px] font-semibold text-slate-500 bg-slate-100/90 px-3.5 py-1 rounded-full border border-slate-200/60 uppercase tracking-wider shadow-2xs">
          {message.content}
        </span>
      </div>
    );
  }

  const effectiveAvatar = isMe
    ? currentUserAvatar
    : message.sender_avatar || senderAvatar;

  return (
    <div
      className={`flex gap-2.5 items-end ${
        isMe ? "flex-row-reverse" : "flex-row"
      } group`}
    >
      <div
        className={`shrink-0 transition-opacity duration-200 ${
          !showAvatar ? "opacity-0 invisible" : "opacity-100"
        }`}
      >
        <ChatAvatar
          src={effectiveAvatar}
          name={isMe ? "You" : message.sender_name}
          isGroup={false}
          size="sm"
        />
      </div>

      <div
        className={`flex flex-col max-w-[78%] sm:max-w-[72%] ${
          isMe ? "items-end" : "items-start"
        }`}
      >
        {showAvatar && (
          <div
            className={`flex items-baseline gap-2 mb-1 px-1.5 ${
              isMe ? "flex-row-reverse" : "flex-row"
            }`}
          >
            <span className="text-xs font-bold text-slate-700">
              {isMe ? "You" : message.sender_name}
            </span>
            <span className="text-[10px] text-slate-400 font-medium">
              {message.created_at
                ? format(new Date(message.created_at), "HH:mm a")
                : ""}
            </span>
          </div>
        )}

        <div
          className={`px-4 py-2.5 text-[13.5px] leading-relaxed break-words shadow-2xs relative ${
            isMe
              ? "bg-[#073933] text-white rounded-2xl rounded-br-xs shadow-xs"
              : "bg-white text-slate-800 rounded-2xl rounded-bl-xs border border-slate-200/80"
          }`}
        >
          <p>{message.content}</p>
          <div
            className={`flex items-center gap-1 mt-1 justify-end text-[10px] ${
              isMe ? "text-emerald-100/70" : "text-slate-400"
            }`}
          >
            <span>
              {message.created_at
                ? format(new Date(message.created_at), "HH:mm")
                : ""}
            </span>
            {isMe && <CheckCheck size={13} className="text-emerald-200" />}
          </div>
        </div>
      </div>
    </div>
  );
}
