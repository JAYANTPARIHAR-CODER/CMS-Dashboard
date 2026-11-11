import { 
  ArrowLeft, ChevronDown, Monitor, Tablet, Smartphone, 
  X, CheckCircle2, Check, Globe 
} from "lucide-react";
import Link from "next/link";

export default function PreviewPublishPage() {
  return (
    <>
      {/* Top Header */}
      <div className="editor-page-header">
        <div>
          <h1>Preview & publish</h1>
          <p>A final look at your story, before it reaches the world.</p>
        </div>
        <div className="welcome-actions">
          <Link href="/dashboard/create-blog" className="btn btn-outline">
            <ArrowLeft size={16} /> Back to editor
          </Link>
        </div>
      </div>

      <div className="preview-layout">
        
        {/* Left Column (Article Preview) */}
        <div className="preview-main">
          
          <div className="preview-toolbar">
            <div className="site-selector">
              <Globe size={14} /> Obrive.com <ChevronDown size={14} />
            </div>
            
            <div className="device-toggles">
              <Monitor size={16} className="active" />
              <Tablet size={16} />
              <Smartphone size={16} />
            </div>

            <span className="badge-draft">Draft preview</span>
          </div>

          <div className="preview-article">
            <div className="preview-meta">
              Mixed Reality <span>/</span> 2 min read
            </div>
            
            <h1 className="preview-title">
              Designing Immersive Experiences That Matter
            </h1>
            
            <p className="preview-excerpt">
              The best immersive experiences begin with people, not hardware. Explore how purposeful design turns emerging technology into meaningful everyday outcomes.
            </p>
            
            <div className="preview-author">
              <strong>Alex Morgan</strong> · Publication date shown after publishing
            </div>

            {/* Replace with actual image in production */}
            <div className="preview-image" style={{
              backgroundImage: "url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop')",
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}></div>

            <div className="preview-body">
              <p>Immersive technology is moving beyond spectacle. Across workplaces, cities and learning environments, the question is no longer what we can build — it is what people genuinely need.</p>
              
              <h2>Design for purpose, not just presence</h2>
              
              <p>A meaningful mixed reality experience connects the digital and physical with intention. It gives people the right information at the right moment, without taking them away from the task in front of them.</p>
              
              <p>Start with a real human problem. Design around the environment. Make every interaction feel natural. These principles help teams move from impressive demonstrations to experiences that earn a place in everyday life.</p>
              
              <blockquote>"The most powerful technology is the kind that helps us feel more human."</blockquote>
            </div>
          </div>
        </div>

        {/* Right Column (Publish Review Panel) */}
        <div className="publish-panel">
          <div className="publish-header">
            <h2>Publish review</h2>
            <X size={18} className="cursor-pointer text-gray-400" />
          </div>

          <div className="review-status">
            <CheckCircle2 size={20} />
            <div>
              <h4>Editorial review complete</h4>
              <p>Approved by Maya Chen · Today</p>
            </div>
          </div>

          <div className="section-title-row">
            Publishing destinations <span>2 selected</span>
          </div>

          <div className="dest-list">
            {/* Selected Items */}
            <div className="dest-item selected">
              <div className="dest-left">
                <CheckCircle2 size={16} className="text-[#168c75]" fill="#168c75" color="white" />
                <div>
                  <h4>Obrive.com</h4>
                  <p>Ready · Not live</p>
                </div>
              </div>
              <CheckCircle2 size={16} className="text-[#168c75]" />
            </div>
            
            <div className="dest-item selected">
              <div className="dest-left">
                <CheckCircle2 size={16} className="text-[#168c75]" fill="#168c75" color="white" />
                <div>
                  <h4>Obrive.in</h4>
                  <p>Ready · Not live</p>
                </div>
              </div>
              <CheckCircle2 size={16} className="text-[#168c75]" />
            </div>

            {/* Unselected Items */}
            <div className="dest-item">
              <div className="dest-left">
                <div className="w-4 h-4 rounded border border-gray-300"></div>
                <div>
                  <h4 className="text-gray-500">OBPARK.in</h4>
                  <p>Available · Not selected</p>
                </div>
              </div>
              <Globe size={16} className="text-gray-400" />
            </div>

            <div className="dest-item">
              <div className="dest-left">
                <div className="w-4 h-4 rounded border border-gray-300"></div>
                <div>
                  <h4 className="text-gray-500">JEF Techno</h4>
                  <p>Available · Not selected</p>
                </div>
              </div>
              <Globe size={16} className="text-gray-400" />
            </div>
            
            <div className="dest-item">
              <div className="dest-left">
                <div className="w-4 h-4 rounded border border-gray-300"></div>
                <div>
                  <h4 className="text-gray-500">JEF UAE</h4>
                  <p>Available · Not selected</p>
                </div>
              </div>
              <Globe size={16} className="text-gray-400" />
            </div>
          </div>

          <div className="section-title-row">Preflight checklist</div>
          <div className="checklist">
            <div className="checklist-item">
              <Check size={14} /> Featured image & alt text
            </div>
            <div className="checklist-item">
              <Check size={14} /> SEO title, description & unique slug
            </div>
            <div className="checklist-item">
              <Check size={14} /> Required category on selected sites
            </div>
          </div>

          <div className="section-title-row">When should this go live?</div>
          
          <div className="schedule-options">
            <div className="radio-card">
              <div className="radio-circle"></div> Publish now
            </div>
            <div className="radio-card active">
              <div className="radio-circle"></div> Schedule
            </div>
          </div>

          <div className="schedule-inputs">
            <div className="input-group">
              <label>Date</label>
              <input type="text" defaultValue="Nov 06, 2026" />
            </div>
            <div className="input-group">
              <label>Time · UTC</label>
              <input type="text" defaultValue="10:00" />
            </div>
          </div>

          <p className="helper-text">
            UTC (UTC+00:00) · Proposed time only. This draft is not yet part of the 6 scheduled posts.
          </p>

          <button className="btn btn-mint btn-block">
            <CalendarIcon /> Schedule on 2 websites
          </button>
        </div>

      </div>
    </>
  );
}

// Simple helper icon for the button
function CalendarIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
      <line x1="16" y1="2" x2="16" y2="6"></line>
      <line x1="8" y1="2" x2="8" y2="6"></line>
      <line x1="3" y1="10" x2="21" y2="10"></line>
    </svg>
  );
}