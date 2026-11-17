import { 
  FolderPlus, Upload, Search, ChevronDown, Globe, 
  Grid, List, MoreHorizontal, Link as LinkIcon, 
  RefreshCw, Check, ChevronLeft, ChevronRight 
} from "lucide-react";

export default function MediaLibraryPage() {
  const assets = [
    { id: 1, name: "immersive-experiences.webp", meta: "428 KB · 2400 x 1600", usage: 2, selected: true, img: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=600&auto=format&fit=crop" },
    { id: 2, name: "ar-parking-system.webp", meta: "612 KB · 1920 x 1280", usage: 1, img: "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?q=80&w=600&auto=format&fit=crop" },
    { id: 3, name: "extended-reality-headset.webp", meta: "384 KB · 2400 x 1600", usage: 3, img: "https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?q=80&w=600&auto=format&fit=crop" },
    { id: 4, name: "spatial-design-studio.webp", meta: "542 KB · 2400 x 1600", usage: 2, img: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?q=80&w=600&auto=format&fit=crop" },
    { id: 5, name: "connected-factory.webp", meta: "718 KB · 2400 x 1600", usage: 2, img: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=600&auto=format&fit=crop" },
    { id: 6, name: "smart-parking-garage.webp", meta: "690 KB · 2400 x 1600", usage: 2, img: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?q=80&w=600&auto=format&fit=crop" },
    { id: 7, name: "industrial-digital-twin.webp", meta: "480 KB · 2400 x 1600", usage: 1, img: "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=600&auto=format&fit=crop" },
    { id: 8, name: "virtual-training-cover.webp", meta: "396 KB · 1920 x 1280", usage: 1, img: "https://images.unsplash.com/photo-1593508512255-86ab42a8e620?q=80&w=600&auto=format&fit=crop" },
    { id: 9, name: "industrial-safety.webp", meta: "520 KB · 2400 x 1600", usage: 1, img: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=600&auto=format&fit=crop" },
  ];

  return (
    <>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="microgramma">Media Library</h1>
          <p>A shared home for the visuals behind your stories.</p>
        </div>
        <div className="welcome-actions">
          <button className="btn btn-outline">
            <FolderPlus size={16} /> New folder
          </button>
          <button className="btn btn-mint">
            <Upload size={16} /> Upload media
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="media-toolbar">
        <div className="media-search">
          <Search size={16} />
          <input type="text" placeholder="Search files by name or alt text..." />
        </div>
        
        <div className="media-select">
          Images <ChevronDown size={14} />
        </div>
        
        <div className="media-select">
          <Globe size={14} /> All websites <ChevronDown size={14} />
        </div>

        <div className="storage-meter">
          <div className="storage-text">2.4 GB / 10 GB</div>
          <div className="storage-progress"><span></span></div>
          <div className="storage-subtext">24% storage used</div>
        </div>
      </div>

      <div className="media-layout">
        
        {/* Left Column (Grid) */}
        <div>
          <div className="media-grid-header">
            <div>
              <strong>All media</strong> / 126 assets
            </div>
            <div className="view-toggles">
              <span style={{display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', fontSize: '11px'}}>
                Newest first <ChevronDown size={12} />
              </span>
              <Grid size={16} className="active" />
              <List size={16} />
            </div>
          </div>

          <div className="media-grid">
            {assets.map((asset) => (
              <div key={asset.id} className={`media-card ${asset.selected ? 'selected' : ''}`}>
                <div className="media-thumb-wrap">
                  <img src={asset.img} alt={asset.name} />
                  <div className="media-checkbox">
                    {asset.selected && <Check size={12} />}
                  </div>
                </div>
                <div className="media-info">
                  <div className="media-name">{asset.name}</div>
                  <div className="media-meta">{asset.meta}</div>
                  <div className="media-usage">
                    {asset.usage} articles
                    <MoreHorizontal size={16} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="media-pagination">
            <span>Showing 9 of 126 assets · 1 selected</span>
            <div className="page-controls">
              <button className="page-btn" disabled>Previous</button>
              <button className="page-btn">Next <ChevronRight size={14} /></button>
            </div>
          </div>
        </div>

        {/* Right Column (Asset Details) */}
        <div className="asset-details">
          <h2 className="microgramma">Asset details</h2>
          
          <img 
            src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop" 
            alt="Immersive experiences" 
            className="asset-preview" 
          />
          
          <div className="asset-title">immersive-experiences.webp</div>
          <div className="asset-info">
            WEBP · 428 KB · 2400 x 1600 px<br />
            Uploaded Nov 02, 2026 by Alex Morgan
          </div>

          <label className="michroma asset-label">Alt text</label>
          <textarea 
            className="asset-alt-input" 
            rows={3}
            defaultValue="An illuminated loop symbolizing connected experiences"
          />

          <div className="asset-actions">
            <button className="btn btn-outline"><RefreshCw size={14} /> Replace</button>
            <button className="btn btn-outline"><LinkIcon size={14} /> Copy URL</button>
          </div>

          <div className="used-in-header">Used in 2 articles</div>
          
          <div className="used-in-list">
            <div className="used-in-item">
              <h4 className="microgramma">Designing Immersive Experiences That Matter</h4>
              <p>Draft · <span>Obrive.com, Obrive.in</span></p>
            </div>
            <div className="used-in-item">
              <h4 className="microgramma">Human-Centered Design in an Augmented World</h4>
              <p>Published · <span>Obrive.com, Obrive.in</span></p>
            </div>
          </div>

          <p className="asset-warning">
            Shared asset. Replacing this file updates its use across all assigned websites.
          </p>

          <button className="btn btn-mint btn-block">
            Save asset details
          </button>
        </div>

      </div>
    </>
  );
}