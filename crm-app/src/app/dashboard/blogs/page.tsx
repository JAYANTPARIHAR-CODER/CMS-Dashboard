import { 
  Download, Plus, Search, Globe, ChevronDown, SlidersHorizontal, 
  Edit, Eye, MoreHorizontal, ChevronLeft, ChevronRight 
} from "lucide-react";

export default function AllBlogsPage() {
  const articles = [
    {
      id: 1,
      title: "Designing Immersive Experiences That Matter",
      category: "Mixed Reality",
      websites: "Obrive.com +1",
      webStatus: "Not live · 2 destinations",
      status: "Draft",
      statusDesc: "Editorial draft",
      statusClass: "status-draft",
      author: "Alex Morgan",
      date: "Nov 02",
      time: "09:36 UTC",
      selected: true,
    },
    {
      id: 2,
      title: "How AR-Powered Car Parking Systems are Solving Urban Mobility.",
      category: "Augmented Reality",
      websites: "Obrive.com +1",
      webStatus: "Queued · 2 destinations",
      status: "Scheduled",
      statusDesc: "Editorial approved",
      statusClass: "status-scheduled",
      author: "Maya Chen",
      date: "Nov 02",
      time: "08:30 UTC",
    },
    {
      id: 3,
      title: "Augmented Reality vs. Virtual Reality vs. Mixed Reality: Key Differences.",
      category: "Extended Reality",
      websites: "Obrive.com +1",
      webStatus: "Live on both sites",
      status: "Published",
      statusDesc: "Editorial approved",
      statusClass: "status-published",
      author: "Alex Morgan",
      date: "Nov 01",
      time: "09:00 UTC",
    },
    {
      id: 4,
      title: "How Spatial Computing is Redefining Business Operation.",
      category: "Spatial Computing",
      websites: "Obrive.com +1",
      webStatus: "Live on both sites",
      status: "Published",
      statusDesc: "Editorial approved",
      statusClass: "status-published",
      author: "Maya Chen",
      date: "Oct 29",
      time: "10:00 UTC",
    },
    {
      id: 5,
      title: "The Next Chapter of Enterprise XR",
      category: "Industry Insights",
      websites: "JEF Techno +1",
      webStatus: "Not live · 2 destinations",
      status: "Draft",
      statusDesc: "Editorial draft",
      statusClass: "status-draft",
      author: "Alex Morgan",
      date: "Oct 28",
      time: "15:20 UTC",
    },
    {
      id: 6,
      title: "Beyond the Screen: A New Era of Spatial Design",
      category: "Spatial Computing",
      websites: "Obrive.com +1",
      webStatus: "Queued · 2 destinations",
      status: "Scheduled",
      statusDesc: "Editorial approved",
      statusClass: "status-scheduled",
      author: "Alex Morgan",
      date: "Nov 02",
      time: "08:30 UTC",
    },
    {
      id: 7,
      title: "Building Better Training with Virtual Reality",
      category: "Virtual Reality",
      websites: "Obrive.in +1",
      webStatus: "Queued · 2 destinations",
      status: "Scheduled",
      statusDesc: "Editorial approved",
      statusClass: "status-scheduled",
      author: "Maya Chen",
      date: "Nov 02",
      time: "08:30 UTC",
    },
    {
      id: 8,
      title: "The Intelligent Factory: Connecting People and Machines",
      category: "Industry Insights",
      websites: "JEF Techno +1",
      webStatus: "Live on both sites",
      status: "Published",
      statusDesc: "Editorial approved",
      statusClass: "status-published",
      author: "Ravi Patel",
      date: "Oct 26",
      time: "10:00 UTC",
    }
  ];

  return (
    <>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>All Blogs</h1>
          <p>One editorial library. Every story, every website, in one place.</p>
        </div>
        <div className="welcome-actions">
          <button className="btn btn-outline">
            <Download size={16} /> Export
          </button>
          <button className="btn btn-mint">
            <Plus size={16} /> Create blog
          </button>
        </div>
      </div>

      {/* Main Table Panel */}
      <div className="panel">
        
        {/* Top Tabs Toolbar */}
        <div className="table-toolbar">
          <div className="table-tabs">
            <button className="active">All articles <span style={{color: '#87938e', marginLeft: '4px'}}>48</span></button>
            <button>Published <span style={{color: '#87938e', marginLeft: '4px'}}>32</span></button>
            <button>Drafts <span style={{color: '#87938e', marginLeft: '4px'}}>10</span></button>
            <button>Scheduled <span style={{color: '#87938e', marginLeft: '4px'}}>6</span></button>
          </div>
          <div className="table-toolbar-right">
            1 selected · Assign websites
          </div>
        </div>

        {/* Filter Bar */}
        <div className="filter-bar">
          <div className="filter-search">
            <Search size={14} />
            <input type="text" placeholder="Search articles..." />
          </div>
          
          <div className="filter-select">
            <div style={{display: 'flex', alignItems: 'center', gap: '6px'}}>
              <Globe size={14} /> All websites
            </div>
            <ChevronDown size={14} />
          </div>
          
          <div className="filter-select">
            All statuses <ChevronDown size={14} />
          </div>
          
          <div className="filter-select">
            All categories <ChevronDown size={14} />
          </div>
          
          <div className="filter-select">
            All authors <ChevronDown size={14} />
          </div>

          <button className="filter-icon-btn">
            <SlidersHorizontal size={16} />
          </button>
        </div>

        {/* Table */}
        <div className="table-responsive">
          <table className="articles-table">
            <thead>
              <tr>
                <th><input type="checkbox" className="custom-checkbox" /></th>
                <th>ARTICLE</th>
                <th>WEBSITES</th>
                <th>STATUS</th>
                <th>AUTHOR</th>
                <th>MODIFIED ↓</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {articles.map((article) => (
                <tr key={article.id}>
                  <td>
                    <input 
                      type="checkbox" 
                      className="custom-checkbox" 
                      checked={article.selected || false} 
                      readOnly
                    />
                  </td>
                  <td>
                    <div className="article-info">
                      <div className="article-thumb"></div>
                      <div>
                        <div className="article-title" style={{fontSize: '11px'}}>{article.title}</div>
                        <div className="article-meta">{article.category}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="cell-primary">{article.websites}</div>
                    <div className="cell-secondary">{article.webStatus}</div>
                  </td>
                  <td>
                    <span className={`status ${article.statusClass}`}>
                      {article.status}
                    </span>
                    <div className="cell-secondary" style={{marginTop: '6px', marginLeft: '4px'}}>
                      {article.statusDesc}
                    </div>
                  </td>
                  <td>
                    <span className="cell-primary">{article.author}</span>
                  </td>
                  <td>
                    <div className="updated-date">{article.date}</div>
                    <div className="updated-note">{article.time}</div>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button><Edit size={16} /></button>
                      <button><Eye size={16} /></button>
                      <button><MoreHorizontal size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="pagination">
          <div className="pagination-info">
            Showing 1-8 of 48 articles
          </div>
          <div className="page-controls">
            <button className="page-btn" disabled><ChevronLeft size={14} /> Previous</button>
            <button className="page-btn active">1</button>
            <button className="page-btn">2</button>
            <button className="page-btn">3</button>
            <span style={{color: '#87938e', fontSize: '11px', margin: '0 4px'}}>...</span>
            <button className="page-btn">6</button>
            <button className="page-btn">Next <ChevronRight size={14} /></button>
          </div>
        </div>

      </div>

      {/* Bottom Note */}
      <div className="footer-note">
        <span>48 unique articles · Destination assignments may overlap across websites.</span>
        <span>Last synced today, 09:58 UTC</span>
      </div>
    </>
  );
}