import  Link from "next/link"; 
import { 
  Save, Eye, Send, Edit2, Bold, Italic, Underline, List, 
  Link as LinkIcon, Image as ImageIcon, Code, Undo, Redo, 
  ChevronDown, Globe, CheckSquare, Square 
} from "lucide-react";

export default function CreateBlogPage() {
  return (
    <>
      {/* Top Header */}
      <div className="editor-page-header">
        <div>
          <h1 className="microgramma">Edit blog</h1>
          <p>Designing Immersive Experiences That Matter · Draft</p>
        </div>
        <div className="welcome-actions">
          <button className="btn btn-outline">
            Save draft
          </button>
          <button className="btn btn-outline">
            <Eye size={16} /> Preview
          </button>
          <Link href="/dashboard/create-blog/preview" className="btn btn-mint">
  <Send size={16} /> Review & publish
</Link>
        </div>
      </div>

      <div className="editor-grid">
        
        {/* Left Column (Main Editor) */}
        <div className="editor-main">
          
          {/* Article Details */}
          <div className="editor-card">
            <h3 className="michroma">ARTICLE DETAILS <span className="badge-draft">Draft · not live</span></h3>
            
            <input 
              type="text" 
              className="input-title" 
              defaultValue="Designing Immersive Experiences That Matter" 
            />
            
            <div className="slug-row">
              <LinkIcon size={12} />
              <span>/blog/</span> designing-immersive-experiences-that-matter
              <Edit2 size={12} className="edit-icon" />
            </div>

            <label className="michroma excerpt-label">Excerpt</label>
            <textarea 
              className="textarea-excerpt" 
              rows={2}
              defaultValue="The best immersive experiences begin with people, not hardware. Explore how purposeful design turns emerging technology into meaningful everyday outcomes."
            />
          </div>

          {/* Rich Text Editor */}
          <div className="editor-card" style={{padding: 0}}>
            <div className="rich-text-toolbar">
              <button className="toolbar-select">
                Paragraph <ChevronDown size={14} />
              </button>
              <div className="toolbar-divider"></div>
              <button className="toolbar-btn"><Bold size={14} /></button>
              <button className="toolbar-btn"><Italic size={14} /></button>
              <button className="toolbar-btn"><Underline size={14} /></button>
              <div className="toolbar-divider"></div>
              <button className="toolbar-btn"><List size={14} /></button>
              <button className="toolbar-btn"><LinkIcon size={14} /></button>
              <button className="toolbar-btn"><ImageIcon size={14} /></button>
              <button className="toolbar-btn"><Code size={14} /></button>
              
              <div style={{marginLeft: 'auto', display: 'flex', gap: '4px'}}>
                <button className="toolbar-btn"><Undo size={14} /></button>
                <button className="toolbar-btn"><Redo size={14} /></button>
              </div>
            </div>
            
            <div className="rich-text-content">
              <p>Immersive technology is moving beyond spectacle. Across workplaces, cities and learning environments, the question is no longer what we can build — it is what people genuinely need.</p>
              
              <h2>Design for purpose, not just presence</h2>
              
              <p>A meaningful mixed reality experience connects the digital and physical with intention. It gives people the right information at the right moment, without taking them away from the task in front of them.</p>
              
              <p>Start with a real human problem. Design around the environment. Make every interaction feel natural. These principles help teams move from impressive demonstrations to experiences that earn a place in everyday life.</p>
              
              <blockquote>"The most powerful technology is the kind that helps us feel more human."</blockquote>
            </div>

            <div className="editor-footer">
              <span>196 words · 2 min read</span>
              <span style={{color: '#168c75'}}>✓ All changes saved at 09:36 UTC</span>
            </div>
          </div>

          {/* SEO Preview */}
          <div className="editor-card">
            <h3>Search engine preview</h3>
            
            <div className="seo-inputs">
              <div className="seo-input-group">
                <label>SEO title · 48 / 60</label>
                <input type="text" className="seo-input" defaultValue="Designing Immersive Experiences That Matter" />
              </div>
              <div className="seo-input-group">
                <label>SEO description · 139 / 160</label>
                <input type="text" className="seo-input" defaultValue="Explore purposeful mixed reality design that connects people, places and technology." />
              </div>
            </div>

            <div className="seo-preview-box">
              <div className="seo-url">Obrive.com › blog › designing-immersive-experiences-that-matter</div>
              <div className="seo-title">Designing Immersive Experiences That Matter</div>
              <div className="seo-desc">Explore purposeful mixed reality design that connects people, places and technology.</div>
            </div>
          </div>

        </div>

        {/* Right Column (Sidebar Settings) */}
        <div className="editor-sidebar">
          
          {/* Featured Image */}
          <div className="editor-card">
            <h3 className="microgramma">Featured image</h3>
            <div className="featured-img-box" style={{backgroundImage: "url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop')"}}></div>
            <div className="img-meta">immersive-experiences.webp · 2400 x 1600</div>
            
            <div className="img-actions">
              <button className="btn btn-outline"><ImageIcon size={14} /> Change image</button>
              <button className="btn btn-outline"><Save size={14} /> Upload</button>
            </div>

            <label className="excerpt-label">Alt text</label>
            <textarea 
              className="alt-text-input" 
              rows={2}
              defaultValue="An illuminated loop symbolizing connected experiences"
            />
          </div>

          {/* Organization */}
          <div className="editor-card">
            <h3 className="microgramma">Organization</h3>
            
            <div className="org-row">
              <label>Author</label>
              <div className="org-select">Alex Morgan <ChevronDown size={14} /></div>
            </div>
            
            <div className="org-row">
              <label>Category</label>
              <div className="org-select">Mixed Reality <ChevronDown size={14} /></div>
            </div>

            <div style={{marginTop: '16px'}}>
              <label className="excerpt-label">Tags</label>
              <div className="tags-wrap">
                <div className="tag-pill">• Immersive design <span>×</span></div>
                <div className="tag-pill">• Experience <span>×</span></div>
              </div>
            </div>
          </div>

          {/* Target Websites */}
          <div className="editor-card">
            <h3 className="microgramma">Target websites</h3>
            <p style={{fontSize: '11px', color: '#87938e', marginTop: '-12px', marginBottom: '16px'}}>
              Shared article · Independent publication per site
            </p>
            
            <div className="website-row">
              <div className="website-left">
                <input type="checkbox" className="custom-checkbox" defaultChecked />
                Obrive.com
              </div>
              <span className="website-status">Not live</span>
            </div>

            <div className="website-row">
              <div className="website-left">
                <input type="checkbox" className="custom-checkbox" defaultChecked />
                Obrive.in
              </div>
              <span className="website-status">Not live</span>
            </div>

            <button className="manage-dest-btn">
              <Globe size={16} /> Manage destinations
            </button>

            <div className="editorial-ready">
              <input type="checkbox" className="custom-checkbox" defaultChecked />
              Ready for editorial review
            </div>
          </div>

        </div>
      </div>
    </>
  );
}