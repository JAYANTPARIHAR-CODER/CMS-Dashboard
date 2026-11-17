import { Search, Bell, ChevronDown, LayoutPanelLeft } from "lucide-react";

export default function Header() {
  return (
    <header className="top-header">
      {/* Left Side */}
      <div className="header-breadcrumb">
        <LayoutPanelLeft className="workspace-icon" size={18} />
        <span>Demo workspace</span>
        <span className="breadcrumb-divider">/</span>
        <strong>Multi-website overview</strong>
      </div>

      {/* Right Side */}
      <div className="header-right">
        <div className="header-search">
          <Search size={16} />
          <input type="text" placeholder="Search articles, media and more..." />
          <kbd>⌘ K</kbd>
        </div>

        <button className="notification-button">
          <Bell size={20} />
          <i></i>
        </button>

        <div className="header-user">
          <div className="avatar">AM</div>
          <div>
            <strong>Alex Morgan</strong>
            <small>Administrator</small>
          </div>
          <ChevronDown className="user-chevron" size={16} />
        </div>
      </div>
    </header>
  );
}