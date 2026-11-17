import { 
  Plus, Search, Globe, ChevronDown, MoreHorizontal, 
  RefreshCw, Settings2, ArrowUpRight, Shield 
} from "lucide-react";

export default function WebsitesPage() {
  const websites = [
    {
      id: 1,
      name: "Obrive.com",
      type: "Corporate · Global",
      logoText: "O",
      connection: "API + webhook",
      stats: { live: 22, draft: 7, scheduled: 3 },
      syncTime: "09:58 UTC",
    },
    {
      id: 2,
      name: "Obrive.in",
      type: "Corporate · India",
      logoText: "O",
      connection: "API + webhook",
      stats: { live: 16, draft: 5, scheduled: 2 },
      syncTime: "09:57 UTC",
    },
    {
      id: 3,
      name: "OBPARK.in",
      type: "Smart parking · India",
      logoText: "P",
      connection: "API + webhook",
      stats: { live: 11, draft: 2, scheduled: 2 },
      syncTime: "09:56 UTC",
    },
    {
      id: 4,
      name: "JEF Techno",
      type: "Industrial technology",
      logoText: "J",
      connection: "Private CMS connector",
      stats: { live: 8, draft: 3, scheduled: 2 },
      syncTime: "09:55 UTC",
    },
    {
      id: 5,
      name: "JEF UAE",
      type: "Industrial technology · UAE",
      logoText: "J",
      connection: "Private CMS connector",
      stats: { live: 4, draft: 2, scheduled: 1 },
      syncTime: "09:52 UTC",
    },
  ];

  return (
    <>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="microgramma">Websites</h1>
          <p>Five connected destinations. One coordinated publishing workspace.</p>
        </div>
        <div className="welcome-actions">
          <button className="btn btn-mint">
            <Plus size={16} /> Add Website
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="websites-toolbar">
        <div className="web-search">
          <Search size={16} />
          <input type="text" placeholder="Search destinations..." />
        </div>
        
        <div className="web-select">
          All connections <ChevronDown size={14} />
        </div>

        <div className="summary-text">
          5 destinations · 48 unique articles · 61 live records
        </div>
      </div>

      {/* Grid */}
      <div className="websites-grid">
        
        {websites.map((site) => (
          <div key={site.id} className="website-card">
            
            {/* Header */}
            <div className="web-card-header">
              <div className="web-logo">{site.logoText}</div>
              <div className="web-title-group">
                <h3 className="microgramma">{site.name}</h3>
                <p className="michroma">{site.type}</p>
              </div>
              <MoreHorizontal size={20} className="web-options" />
            </div>

            {/* Connection Status */}
            <div className="web-connection-row">
              <div className="connected-badge">Connected</div>
              <div className="connection-type">{site.connection}</div>
            </div>

            {/* Stats */}
            <div className="web-stats">
              <div className="web-stat-item">
                <h4 className="michroma">{site.stats.live}</h4>
                <p>Live</p>
              </div>
              <div className="web-stat-item">
                <h4 className="michroma">{site.stats.draft}</h4>
                <p>Draft assignments</p>
              </div>
              <div className="web-stat-item">
                <h4 className="michroma">{site.stats.scheduled}</h4>
                <p>Scheduled</p>
              </div>
            </div>

            {/* Sync Status */}
            <div className="web-sync">
              <RefreshCw size={14} /> Last synced today, {site.syncTime} · Healthy
            </div>

            {/* Actions */}
            <div className="web-actions">
              <button className="manage-btn">
                <Settings2 size={14} /> Manage destination
              </button>
              <a href="#" className="view-live-link michroma">
                View live <ArrowUpRight size={14} />
              </a>
            </div>

          </div>
        ))}

        {/* Add New Website Card */}
        <div className="add-website-card">
          <div className="add-web-icon">
            <Globe size={24} />
          </div>
          <h3 className="microgramma">Ready for your next destination.</h3>
          <p>Connect another website, map its taxonomy and choose who can publish. Your library grows with you.</p>
          <button className="btn btn-outline">
            <Plus size={16} /> Add Website
          </button>
        </div>

      </div>

      {/* Info Banner */}
      <div className="info-banner">
        <Shield size={18} />
        Destination counts include overlapping assignments. They do not add up to the 48 unique editorial articles. Connection credentials are managed securely, never displayed here.
      </div>
    </>
  );
}