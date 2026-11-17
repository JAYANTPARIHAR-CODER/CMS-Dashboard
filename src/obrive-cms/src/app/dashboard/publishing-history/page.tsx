import { 
  Download, Plus, Search, Globe, ChevronDown, CheckCircle2, 
  ArrowUpRight, Edit, Trash2, ChevronLeft, ChevronRight, Globe2 
} from "lucide-react";
import Link from "next/link";

export default function PublishedPostsPage() {
  const posts = [
    {
      id: 1,
      title: "Augmented Reality vs. Virtual Reality vs. Mixed Reality: Key Differences.",
      meta: "Extended Reality · Editorial approved",
      img: "https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?q=80&w=200&auto=format&fit=crop",
      destinations: ["Obrive.com", "Obrive.in"],
      author: "Alex Morgan",
      date: "Nov 01, 2026",
      time: "09:00 UTC",
    },
    {
      id: 2,
      title: "How Spatial Computing is Redefining Business Operation.",
      meta: "Spatial Computing · Editorial approved",
      img: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?q=80&w=200&auto=format&fit=crop",
      destinations: ["Obrive.com", "JEF Techno"],
      author: "Maya Chen",
      date: "Oct 29, 2026",
      time: "10:00 UTC",
    },
    {
      id: 3,
      title: "The Intelligent Factory: Connecting People and Machines",
      meta: "Industry Insights · Editorial approved",
      img: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=200&auto=format&fit=crop",
      destinations: ["JEF Techno", "JEF UAE"],
      author: "Ravi Patel",
      date: "Oct 26, 2026",
      time: "10:00 UTC",
    },
    {
      id: 4,
      title: "Human-Centered Design in an Augmented World",
      meta: "Mixed Reality · Editorial approved",
      img: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=200&auto=format&fit=crop",
      destinations: ["Obrive.com", "Obrive.in"],
      author: "Leena Shah",
      date: "Oct 23, 2026",
      time: "10:00 UTC",
    },
    {
      id: 5,
      title: "Smarter Cities Start with Smarter Parking",
      meta: "Smart Mobility · Editorial approved",
      img: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?q=80&w=200&auto=format&fit=crop",
      destinations: ["OBPARK.in", "Obrive.in"],
      author: "Maya Chen",
      date: "Oct 21, 2026",
      time: "10:00 UTC",
    },
    {
      id: 6,
      title: "Bringing Extended Reality into the Enterprise",
      meta: "Extended Reality · Editorial approved",
      img: "https://images.unsplash.com/photo-1593508512255-86ab42a8e620?q=80&w=200&auto=format&fit=crop",
      destinations: ["Obrive.com", "JEF Techno"],
      author: "Alex Morgan",
      date: "Oct 19, 2026",
      time: "10:00 UTC",
    },
    {
      id: 7,
      title: "A New Perspective on Industrial Safety",
      meta: "Industry Insights · Editorial approved",
      img: "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=200&auto=format&fit=crop",
      destinations: ["JEF Techno", "JEF UAE"],
      author: "Ravi Patel",
      date: "Oct 16, 2026",
      time: "10:00 UTC",
    },
  ];

  return (
    <>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="microgramma">Published Posts</h1>
          <p>Live content, with clarity at every destination.</p>
        </div>
        <div className="welcome-actions">
          <button className="btn btn-outline">
            <Download size={16} /> Export live inventory
          </button>
          <Link href="/dashboard/create-blog" className="btn btn-mint">
            <Plus size={16} /> Create blog
          </Link>
        </div>
      </div>

      {/* Toolbar */}
      <div className="pub-toolbar">
        <div className="pub-search">
          <Search size={16} />
          <input type="text" placeholder="Search published articles..." />
        </div>
        
        <div className="pub-select">
          <div style={{display: 'flex', alignItems: 'center', gap: '6px'}}>
            <Globe size={14} /> All websites
          </div>
          <ChevronDown size={14} />
        </div>
        
        <div className="pub-select">
          All authors <ChevronDown size={14} />
        </div>
        
        <div className="pub-select">
          All categories <ChevronDown size={14} />
        </div>

        <div className="published-pill">
          32 published articles
        </div>
      </div>

      {/* Main Table */}
      <div className="panel" style={{ padding: 0 }}>
        <table className="pub-table">
          <thead>
            <tr>
              <th><input type="checkbox" className="custom-checkbox" /></th>
              <th>ARTICLE</th>
              <th>LIVE DESTINATIONS ↗</th>
              <th>AUTHOR</th>
              <th>PUBLISHED ↓</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td>
                  <input type="checkbox" className="custom-checkbox" />
                </td>
                <td>
                  <div className="pub-article-cell">
                    <img src={post.img} alt={post.title} className="pub-article-img" />
                    <div className="pub-article-info">
                      <h4 className="microgramma">{post.title}</h4>
                      <p className="michroma">{post.meta}</p>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="live-dest-list">
                    {post.destinations.map((dest, i) => (
                      <div key={i} className="live-dest-item">
                        <CheckCircle2 size={14} /> {dest}
                        <span className="live-badge">Live <ArrowUpRight size={10} /></span>
                      </div>
                    ))}
                  </div>
                </td>
                <td>
                  <span className="sched-author">{post.author}</span>
                </td>
                <td>
                  <div className="pub-date-cell">{post.date}</div>
                  <div className="pub-time-cell">{post.time}</div>
                </td>
                <td>
                  <div className="pub-actions-stack">
                    <button className="action-link edit michroma">
                      <Edit size={14} /> Edit article
                    </button>
                    <button className="action-link unpublish michroma">
                      <Trash2 size={14} /> Unpublish
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Table Footer */}
        <div className="table-footer" style={{ padding: '16px 24px', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', color: '#87938e', fontSize: '12px' }}>
          <span>Showing 1–7 of 32 articles</span>
          
          <div className="page-controls">
            <button className="page-btn" disabled><ChevronLeft size={14} /> Previous</button>
            <button className="page-btn active">1</button>
            <button className="page-btn">2</button>
            <button className="page-btn">3</button>
            <span style={{color: '#87938e', fontSize: '11px', margin: '0 4px'}}>...</span>
            <button className="page-btn">5</button>
            <button className="page-btn">Next <ChevronRight size={14} /></button>
          </div>
        </div>
      </div>

      {/* Info Banner */}
      <div className="info-banner">
        <Globe2 size={18} />
        32 unique published articles power 61 live destination records. Opening a live destination uses that website; editorial updates stay in draft until republished.
      </div>
    </>
  );
}