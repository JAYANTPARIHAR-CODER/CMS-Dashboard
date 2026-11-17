import { 
  Plus, ChevronLeft, ChevronRight, ChevronDown, Globe, 
  Calendar as CalendarIcon, ArrowRight, CheckCircle2, Edit
} from "lucide-react";
import Link from "next/link";

export default function ContentCalendarPage() {
  return (
    <>
      {/* Page Header */}
      <div className="calendar-page-header">
        <div>
          <h1 className="microgramma">Content Calendar</h1>
          <p>Plan the story. Keep every destination in rhythm.</p>
        </div>
        <div className="welcome-actions">
          <Link href="/dashboard/create-blog" className="btn btn-mint">
            <Plus size={16} /> Create blog
          </Link>
        </div>
      </div>

      {/* Toolbar */}
      <div className="calendar-toolbar">
        <div className="filter-group">
          <div className="media-select">
            <Globe size={14} /> All websites <ChevronDown size={14} />
          </div>
          <div className="media-select">
            All editorial states <ChevronDown size={14} />
          </div>
        </div>
        
        <div className="legend-group">
          <div className="legend-item michroma"><div className="legend-dot published"></div> Published</div>
          <div className="legend-item michroma"><div className="legend-dot scheduled"></div> Scheduled</div>
          <div className="legend-item michroma"><div className="legend-dot draft"></div> Draft review</div>
          <span style={{ color: '#a0aaa5' }}>All times <span className="mcafeesans-mono">UTC</span></span>
        </div>
      </div>

      <div className="calendar-layout">
        
        {/* Left Column (Calendar) */}
        <div>
          <div className="calendar-container">
            
            {/* Calendar Nav */}
            <div className="calendar-top-nav">
              <div className="month-selector">
                <ChevronLeft size={18} />
                November 2026
                <ChevronRight size={18} />
              </div>
              <div className="calendar-view-btns">
                <button className="page-btn">Today</button>
                <button className="page-btn">Month <ChevronDown size={12} /></button>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="calendar-grid">
              {/* Headers */}
              <div className="calendar-day-header">MON</div>
              <div className="calendar-day-header">TUE</div>
              <div className="calendar-day-header">WED</div>
              <div className="calendar-day-header">THU</div>
              <div className="calendar-day-header">FRI</div>
              <div className="calendar-day-header">SAT</div>
              <div className="calendar-day-header">SUN</div>

              {/* Row 1 */}
              <div className="calendar-cell empty"><span className="cell-date">26</span></div>
              <div className="calendar-cell empty"><span className="cell-date">27</span></div>
              <div className="calendar-cell empty"><span className="cell-date">28</span></div>
              <div className="calendar-cell empty"><span className="cell-date">29</span></div>
              <div className="calendar-cell empty"><span className="cell-date">30</span></div>
              <div className="calendar-cell empty"><span className="cell-date">31</span></div>
              <div className="calendar-cell">
                <span className="cell-date">1</span>
                <div className="cal-event published">
                  <strong>PUBLISHED</strong>
                  AR vs. VR vs. MR
                  <span>Obrive.com +1</span>
                </div>
              </div>

              {/* Row 2 */}
              <div className="calendar-cell today">
                <span className="cell-date">2</span>
                <div className="cal-event draft">
                  <strong>DRAFT REVIEW</strong>
                  Immersive experiences
                  <span>Obrive.com +1</span>
                </div>
              </div>
              <div className="calendar-cell">
                <span className="cell-date">3</span>
                <div className="cal-event scheduled">
                  <strong>SCHEDULED · 10:00</strong>
                  AR-powered parking
                  <span>Obrive.com +1</span>
                </div>
              </div>
              <div className="calendar-cell">
                <span className="cell-date">4</span>
                <div className="cal-event scheduled">
                  <strong>SCHEDULED · 10:00</strong>
                  Beyond the Screen
                  <span>Obrive.com +1</span>
                </div>
              </div>
              <div className="calendar-cell">
                <span className="cell-date">5</span>
                <div className="cal-event scheduled">
                  <strong>SCHEDULED · 10:00</strong>
                  Better VR training
                  <span>Obrive.com +1</span>
                </div>
              </div>
              <div className="calendar-cell"><span className="cell-date">6</span></div>
              <div className="calendar-cell"><span className="cell-date">7</span></div>
              <div className="calendar-cell"><span className="cell-date">8</span></div>

              {/* Row 3 */}
              <div className="calendar-cell">
                <span className="cell-date">9</span>
                <div className="cal-event draft">
                  <strong>DRAFT REVIEW</strong>
                  Enterprise XR
                  <span>JEF Techno +1</span>
                </div>
              </div>
              <div className="calendar-cell">
                <span className="cell-date">10</span>
                <div className="cal-event scheduled">
                  <strong>SCHEDULED · 10:00</strong>
                  Digital Twins
                  <span>JEF Techno +1</span>
                </div>
              </div>
              <div className="calendar-cell"><span className="cell-date">11</span></div>
              <div className="calendar-cell">
                <span className="cell-date">12</span>
                <div className="cal-event scheduled">
                  <strong>SCHEDULED · 10:00</strong>
                  Spatial Retail
                  <span>Obrive.com</span>
                </div>
              </div>
              <div className="calendar-cell"><span className="cell-date">13</span></div>
              <div className="calendar-cell"><span className="cell-date">14</span></div>
              <div className="calendar-cell"><span className="cell-date">15</span></div>

              {/* Row 4 */}
              <div className="calendar-cell"><span className="cell-date">16</span></div>
              <div className="calendar-cell">
                <span className="cell-date">17</span>
                <div className="cal-event scheduled">
                  <strong>SCHEDULED · 10:00</strong>
                  Connected Parking
                  <span>OBPARK.in</span>
                </div>
              </div>
              <div className="calendar-cell"><span className="cell-date">18</span></div>
              <div className="calendar-cell"><span className="cell-date">19</span></div>
              <div className="calendar-cell"><span className="cell-date">20</span></div>
              <div className="calendar-cell"><span className="cell-date">21</span></div>
              <div className="calendar-cell"><span className="cell-date">22</span></div>

              {/* Row 5 */}
              <div className="calendar-cell"><span className="cell-date">23</span></div>
              <div className="calendar-cell"><span className="cell-date">24</span></div>
              <div className="calendar-cell"><span className="cell-date">25</span></div>
              <div className="calendar-cell"><span className="cell-date">26</span></div>
              <div className="calendar-cell"><span className="cell-date">27</span></div>
              <div className="calendar-cell"><span className="cell-date">28</span></div>
              <div className="calendar-cell"><span className="cell-date">29</span></div>

              {/* Row 6 */}
              <div className="calendar-cell"><span className="cell-date">30</span></div>
              <div className="calendar-cell empty"><span className="cell-date">1</span></div>
              <div className="calendar-cell empty"><span className="cell-date">2</span></div>
              <div className="calendar-cell empty"><span className="cell-date">3</span></div>
              <div className="calendar-cell empty"><span className="cell-date">4</span></div>
              <div className="calendar-cell empty"><span className="cell-date">5</span></div>
              <div className="calendar-cell empty"><span className="cell-date">6</span></div>

            </div>
          </div>

          {/* Bottom Banner */}
          <div className="calendar-banner">
            <CalendarIcon size={16} /> 
            6 scheduled articles are confirmed. Draft review dates are editorial milestones, not publication times.
          </div>
        </div>

        {/* Right Column (Sidebar Panels) */}
        <div>
          {/* Up Next Panel */}
          <div className="side-panel">
            <h2 className="microgramma">Up next</h2>
            <p className="subtitle">Confirmed publishing queue · UTC</p>

            <div className="upnext-item">
              <div className="upnext-header">
                <span className="upnext-date mcafeesans-mono">NOV 03 · 10:00 UTC</span>
                <span className="status status-scheduled" style={{padding: '2px 8px', fontSize: '9px'}}>Scheduled</span>
              </div>
              <div className="upnext-title microgramma">How AR-Powered Car Parking Systems are Solving Urban Mobility.</div>
              <div className="upnext-meta">Obrive.com · OBPARK.in</div>
              <div className="upnext-status"><CheckCircle2 size={12} /> Approved · Ready to publish</div>
            </div>

            <div className="upnext-item">
              <div className="upnext-header">
                <span className="upnext-date mcafeesans-mono">NOV 04 · 10:00 UTC</span>
                <span className="status status-scheduled" style={{padding: '2px 8px', fontSize: '9px'}}>Scheduled</span>
              </div>
              <div className="upnext-title">Beyond the Screen: A New Era of Spatial Design</div>
              <div className="upnext-meta">Obrive.com · Obrive.in</div>
              <div className="upnext-status"><CheckCircle2 size={12} /> Approved · Ready to publish</div>
            </div>

            <div className="upnext-item">
              <div className="upnext-header">
                <span className="upnext-date mcafeesans-mono">NOV 05 · 10:00 UTC</span>
                <span className="status status-scheduled" style={{padding: '2px 8px', fontSize: '9px'}}>Scheduled</span>
              </div>
              <div className="upnext-title">Building Better Training with Virtual Reality</div>
              <div className="upnext-meta">Obrive.in · JEF Techno</div>
              <div className="upnext-status"><CheckCircle2 size={12} /> Approved · Ready to publish</div>
            </div>

            <button className="btn btn-outline" style={{ width: '100%', marginTop: '16px' }}>
              <ArrowRight size={14} /> View all 6 scheduled posts
            </button>
          </div>

          {/* Editorial Focus Panel */}
          <div className="side-panel">
            <h2 className="microgramma">Editorial focus</h2>
            <div className="focus-badge michroma">Draft review</div>
            <div className="focus-title">Designing Immersive Experiences That Matter</div>
            <div className="focus-desc">
              Alex Morgan · Nov 02 review milestone. No publication time assigned.
            </div>
            <button className="btn btn-outline">
              <Edit size={14} /> Open editor
            </button>
          </div>
        </div>

      </div>
    </>
  );
}