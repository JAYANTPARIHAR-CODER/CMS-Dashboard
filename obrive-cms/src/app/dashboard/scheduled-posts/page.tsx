import { 
  Calendar, Search, Globe, ChevronDown, CheckCircle2, 
  CalendarClock, Eye, Info 
} from "lucide-react";
import Link from "next/link";

export default function ScheduledPostsPage() {
  const posts = [
    {
      id: 1,
      title: "How AR-Powered Car Parking Systems are Solving Urban Mobility.",
      category: "Augmented Reality",
      img: "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?q=80&w=200&auto=format&fit=crop",
      destinations: ["Obrive.com", "OBPARK.in"],
      date: "Nov 03, 2026",
      time: "10:00 UTC",
      author: "Maya Chen",
    },
    {
      id: 2,
      title: "Beyond the Screen: A New Era of Spatial Design",
      category: "Spatial Computing",
      img: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?q=80&w=200&auto=format&fit=crop",
      destinations: ["Obrive.com", "Obrive.in"],
      date: "Nov 04, 2026",
      time: "10:00 UTC",
      author: "Alex Morgan",
    },
    {
      id: 3,
      title: "Building Better Training with Virtual Reality",
      category: "Virtual Reality",
      img: "https://images.unsplash.com/photo-1593508512255-86ab42a8e620?q=80&w=200&auto=format&fit=crop",
      destinations: ["Obrive.in", "JEF Techno"],
      date: "Nov 05, 2026",
      time: "10:00 UTC",
      author: "Maya Chen",
    },
    {
      id: 4,
      title: "Digital Twins for a More Resilient Industry",
      category: "Industry Insights",
      img: "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=200&auto=format&fit=crop",
      destinations: ["JEF Techno", "JEF UAE"],
      date: "Nov 10, 2026",
      time: "10:00 UTC",
      author: "Ravi Patel",
    },
    {
      id: 5,
      title: "Spatial Retail: From Browsing to Belonging",
      category: "Spatial Computing",
      img: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?q=80&w=200&auto=format&fit=crop",
      destinations: ["Obrive.com"],
      date: "Nov 12, 2026",
      time: "10:00 UTC",
      author: "Leena Shah",
    },
    {
      id: 6,
      title: "The Connected Parking Experience",
      category: "Smart Mobility",
      img: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?q=80&w=200&auto=format&fit=crop",
      destinations: ["OBPARK.in"],
      date: "Nov 17, 2026",
      time: "10:00 UTC",
      author: "Maya Chen",
    },
  ];

  return (
    <>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="microgramma">Scheduled Posts</h1>
          <p>Approved stories, ready for their moment.</p>
        </div>
        <div className="welcome-actions">
          <Link href="/dashboard/calendar" className="btn btn-outline">
            <Calendar size={16} /> View calendar
          </Link>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="summary-banner">
        <div className="summary-left">
          <div className="summary-icon">
            <CalendarClock size={24} />
          </div>
          <div className="summary-text">
            <strong>6 articles · 10 destination deliveries</strong>
            <span>Next: tomorrow, Nov 03 at 10:00 UTC</span>
          </div>
        </div>
        <div className="summary-right">
          <CheckCircle2 size={16} /> All selected destinations ready
        </div>
      </div>

      {/* Toolbar */}
      <div className="sched-toolbar">
        <div className="sched-search">
          <Search size={16} />
          <input type="text" placeholder="Search scheduled articles..." />
        </div>
        
        <div className="sched-select">
          <div style={{display: 'flex', alignItems: 'center', gap: '6px'}}>
            <Globe size={14} /> All websites
          </div>
          <ChevronDown size={14} />
        </div>
        
        <div className="sched-select">
          All authors <ChevronDown size={14} />
        </div>
        
        <div className="sched-select">
          November 2026 <ChevronDown size={14} />
        </div>

        <div className="timezone-text">
          Timezone: <span className="michroma">UTC (UTC+00:00)</span>
        </div>
      </div>

      {/* Main Table */}
      <div className="panel" style={{ padding: 0 }}>
        <table className="sched-table">
          <thead>
            <tr>
              <th>ARTICLE</th>
              <th>DESTINATIONS</th>
              <th>PUBLISH DATE ↑</th>
              <th>AUTHOR</th>
              <th>READINESS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td>
                  <div className="sched-article-cell">
                    <img src={post.img} alt={post.title} className="sched-article-img" />
                    <div className="sched-article-info">
                      <h4 className="microgramma">{post.title}</h4>
                      <p>{post.category}</p>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="dest-list">
                    {post.destinations.map((dest, i) => (
                      <div key={i} className="dest-item">
                        <Globe size={12} /> {dest}
                      </div>
                    ))}
                  </div>
                </td>
                <td>
                  <div className="pub-date">{post.date}</div>
                  <div className="pub-time">{post.time}</div>
                  <div className="pub-status">{/* keeping as is for now */}</div>
                </td>
                <td>
                  <span className="sched-author">{post.author}</span>
                </td>
                <td>
                  <div className="readiness-badge">Ready</div>
                  <div className="readiness-text">Editorial approved</div>
                </td>
                <td>
                  <div className="action-stack">
                    <button className="action-btn">
                      <CalendarClock size={14} /> Reschedule
                    </button>
                    <button className="action-btn preview">
                      <Eye size={14} /> Preview
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Table Footer */}
        <div className="table-footer" style={{ padding: '16px 24px', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', color: '#87938e', fontSize: '12px' }}>
          <span>Showing all 6 scheduled articles</span>
          <span>Last preflight check · Today, 09:58 UTC</span>
        </div>
      </div>

      {/* Info Banner */}
      <div className="info-banner">
        <Info size={18} />
        Scheduling is per destination. A reschedule updates all queued destinations for that article; live content is unaffected.
      </div>
    </>
  );
}