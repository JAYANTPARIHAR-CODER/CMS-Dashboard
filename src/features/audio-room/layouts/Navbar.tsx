"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, FileText, PenLine, Image as ImageIcon, 
  Tags, Calendar, Clock, CheckCircle, Globe, Users, Settings, HelpCircle, ArrowRight, Bot 
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "All Blogs", href: "/dashboard/blogs", icon: FileText, badge: "48" },
    { name: "Create Blog", href: "/dashboard/create-blog", icon: PenLine },
    { name: "Media Library", href: "/dashboard/media", icon: ImageIcon },
    { name: "Categories & Tags", href: "/dashboard/categories", icon: Tags },
    { name: "Content Calendar", href: "/dashboard/calendar", icon: Calendar },
    { name: "Scheduled Posts", href: "/dashboard/scheduled-posts", icon: Clock, badge: "6" },
    { name: "Published Posts", href: "/dashboard/publishing-history", icon: CheckCircle, badge: "32" },
    { name: "Websites", href: "/dashboard/websites", icon: Globe, badge: "5" },
    { name: "Team & Roles", href: "/dashboard/users", icon: Users },
    { name: "Settings", href: "/dashboard/settings", icon: Settings },
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">
          <img src="/icons/Logo surface.jpg" alt="Logo" className="brand-logo" />
        </div>
        <div className="brand-copy">
          <strong>Obrive</strong>
          <small>CENTRAL CMS</small>
        </div>
      </div>

      <div className="sidebar-section-label">WORKSPACE</div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          // This logic ensures sub-pages like /create-blog/preview still highlight the main tab
          const isActive = pathname.startsWith(item.href) && item.href !== "/dashboard"; 
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`sidebar-link ${isActive ? "active" : ""}`}
            >
              <item.icon size={18} />
              <span>{item.name}</span>
              {item.badge && <small>{item.badge}</small>}
              {isActive && <div className="active-dot"></div>}
            </Link>
          );
        })}
      </nav>

      {/* NEW OBLINK LINK ADDED HERE */}
      <div className="px-4 mb-4">
        <Link
          href="/dashboard/oblink"
          className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-[#074139] bg-[#CAEDE666] font-bold transition-all duration-200 hover:bg-[#b5e5db]"
        >
          <Bot size={18} />
          <span>Go to OBLINK AI</span>
        </Link>
      </div>

      <div className="sidebar-bottom">
        <div className="connected-card">
          <div className="connected-status">
            <span></span> Connected to Obrive.com
          </div>
          <Link href="#">
            View live website <ArrowRight size={14} />
          </Link>
        </div>
        
        <Link href="/dashboard/settings" className="sidebar-footer-link">
          <Settings size={16} /> Settings
        </Link>
        <Link href="#" className="sidebar-footer-link">
          <HelpCircle size={16} /> Help & resources
        </Link>
        
        <div className="sidebar-version">
          CENTRAL CMS / v1.0
        </div>
      </div>
    </aside>
  );
} 