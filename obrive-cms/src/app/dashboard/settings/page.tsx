import { 
  Settings, Globe, ChevronDown, Link, Lock, 
  Users, Bell, Info, CheckCircle2, SlidersHorizontal, ArrowUpRight
} from "lucide-react";

export default function SettingsPage() {
  return (
    <>
      {/* Header Row */}
      <div className="settings-header-row">
        <div>
          <h1 className="microgramma">Settings</h1>
          <p>Workspace standards that keep your publishing operation aligned.</p>
        </div>
        <div className="admin-badge michroma">
          Administrator access
        </div>
      </div>

      {/* Tabs Row */}
      <div className="settings-tabs-row">
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <button className="settings-tab-btn">
            <Settings size={16} /> Global workspace settings
          </button>
          <span className="settings-tab-desc">
            Applies to all 5 websites unless a destination overrides a default.
          </span>
        </div>
        <span className="settings-updated-text">
          Last updated Nov 01 by Alex Morgan
        </span>
      </div>

      {/* Main Layout */}
      <div className="settings-layout">
        
        {/* Left Column */}
        <div className="settings-column">
          
          {/* Organization & Workspace */}
          <div className="settings-card">
            <h2 className="microgramma">Organization & workspace</h2>
            
            <div className="form-group">
              <label className="form-label">Organization name</label>
              <input type="text" className="form-input" defaultValue="Obrive Industries Private Limited" />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Workspace name</label>
                <input type="text" className="form-input" defaultValue="Demo workspace" />
              </div>
              <div className="form-group">
                <label className="form-label">Workspace identifier</label>
                <input type="text" className="form-input" defaultValue="obrive-central" />
              </div>
            </div>
            <span className="form-hint">Internal content management · 5 connected destinations</span>
          </div>

          {/* Publication Defaults */}
          <div className="settings-card">
            <h2 className="microgramma">Publication defaults</h2>
            
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Workspace timezone</label>
                <select className="form-input" defaultValue="UTC">
                  <option value="UTC">UTC (UTC+00:00)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Default publish time</label>
                <input type="text" className="form-input" defaultValue="10:00" />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Content language</label>
                <select className="form-input" defaultValue="en">
                  <option value="en">English (en)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">New article state</label>
                <select className="form-input" defaultValue="draft">
                  <option value="draft">Draft · Never auto-publish</option>
                </select>
              </div>
            </div>
            <span className="form-hint">Calendar, scheduled posts and publish review use this timezone.</span>
          </div>

          {/* Approval Workflow */}
          <div className="settings-card">
            <h2>Approval workflow</h2>
            
            <div className="toggle-row">
              <div className="toggle-label">
                <strong>Require editorial approval before publishing</strong>
                <span>An editor or administrator must approve new articles and material revisions.</span>
              </div>
              <label className="switch">
                <input type="checkbox" defaultChecked />
                <span className="slider"></span>
              </label>
            </div>

            <div className="toggle-row">
              <div className="toggle-label">
                <strong>Require a second reviewer for author submissions</strong>
                <span>Authors cannot approve or publish their own articles.</span>
              </div>
              <label className="switch">
                <input type="checkbox" defaultChecked />
                <span className="slider"></span>
              </label>
            </div>

            <div className="checklist-badges">
              <div className="checklist-badge">Featured image</div>
              <div className="checklist-badge">SEO metadata</div>
              <div className="checklist-badge">Category</div>
            </div>
          </div>

        </div>

        {/* Right Column */}
        <div className="settings-column">
          
          {/* Website-specific Defaults */}
          <div className="settings-card">
            <h2>Website-specific defaults</h2>
            <p className="subtext">Overrides apply only to the selected destination.</p>
            
            <div className="form-group">
              <select className="form-input" defaultValue="obrive">
                <option value="obrive">Obrive.com</option>
              </select>
            </div>

            <div className="toggle-row" style={{ marginTop: '16px', paddingBottom: '16px', borderBottom: '1px solid var(--color-border)' }}>
              <div className="toggle-label">
                <strong>Inherit global publication settings</strong>
              </div>
              <label className="switch">
                <input type="checkbox" defaultChecked />
                <span className="slider"></span>
              </label>
            </div>

            <div className="form-row" style={{ marginTop: '16px' }}>
              <div className="form-group">
                <label className="form-label">Fallback category</label>
                <input type="text" className="form-input" defaultValue="Mixed Reality" />
              </div>
              <div className="form-group">
                <label className="form-label">Default author</label>
                <input type="text" className="form-input" defaultValue="Alex Morgan" />
              </div>
            </div>
            <span className="form-hint">Inherited: UTC · 10:00 · Editorial approval required</span>
          </div>

          {/* Secure Integrations */}
          <div className="settings-card">
            <h2 className="microgramma">Secure integrations</h2>
            
            <div className="integration-row">
              <span className="integration-name">Website connectors</span>
              <div className="integration-right">
                <span className="status-badge active michroma" style={{ padding: '2px 8px', fontSize: '10px' }}>5 connected</span>
                <SlidersHorizontal size={16} />
              </div>
            </div>

            <div className="integration-row">
              <span className="integration-name">Media storage</span>
              <div className="integration-right">
                <span className="status-badge active michroma" style={{ padding: '2px 8px', fontSize: '10px' }}>Connected</span>
                <SlidersHorizontal size={16} />
              </div>
            </div>

            <div className="integration-row">
              <span className="integration-name">Audit logging</span>
              <div className="integration-right">
                <span className="status-badge active michroma" style={{ padding: '2px 8px', fontSize: '10px' }}>Enabled</span>
                <SlidersHorizontal size={16} />
              </div>
            </div>

            <div className="form-hint" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '16px' }}>
              <Lock size={12} /> Credentials are encrypted and never shown. Manage or rotate connections from Websites.
            </div>
          </div>

          {/* Notifications */}
          <div className="settings-card">
            <h2 className="microgramma">Notifications</h2>
            
            <div className="toggle-row">
              <div className="toggle-label">
                <strong>Approval requests</strong>
              </div>
              <label className="switch">
                <input type="checkbox" defaultChecked />
                <span className="slider"></span>
              </label>
            </div>

            <div className="toggle-row">
              <div className="toggle-label">
                <strong>Publish results & destination failures</strong>
              </div>
              <label className="switch">
                <input type="checkbox" defaultChecked />
                <span className="slider"></span>
              </label>
            </div>

            <div className="toggle-row">
              <div className="toggle-label">
                <strong>Weekly editorial digest</strong>
                <span>Workspace email + in-app delivery</span>
              </div>
              <label className="switch">
                <input type="checkbox" />
                <span className="slider"></span>
              </label>
            </div>
          </div>

        </div>
      </div>

      {/* Sticky Footer */}
      <div className="settings-footer">
        <div className="footer-info">
          <Info size={16} color="#87938e" />
          Changes affect new publications. Existing scheduled times stay unchanged.
        </div>
        <div className="footer-actions">
          <button className="btn btn-outline">Cancel</button>
          <button className="btn btn-mint">
            <CheckCircle2 size={16} /> Save changes
          </button>
        </div>
      </div>
    </>
  );
}