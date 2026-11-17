"use client";

import { useState } from "react";
import { 
  Plus, Search, Tag, FolderOpen, ChevronDown, SlidersHorizontal,
  Edit, Trash2, X, Check
} from "lucide-react";

const initialCategories = [
  { id: 1, name: "Mixed Reality", slug: "mixed-reality", count: 12, status: "Active" },
  { id: 2, name: "Artificial Intelligence", slug: "artificial-intelligence", count: 8, status: "Active" },
  { id: 3, name: "Spatial Computing", slug: "spatial-computing", count: 5, status: "Active" },
  { id: 4, name: "AR/VR Design", slug: "ar-vr-design", count: 3, status: "Inactive" },
];

const initialTags = [
  { id: 1, name: "Trending", slug: "trending", count: 24, status: "Active" },
  { id: 2, name: "Future Tech", slug: "future-tech", count: 18, status: "Active" },
  { id: 3, name: "Case Study", slug: "case-study", count: 11, status: "Active" },
  { id: 4, name: "Tutorial", slug: "tutorial", count: 9, status: "Active" },
];

export default function CategoriesTagsPage() {
  const [activeTab, setActiveTab] = useState<"categories" | "tags">("categories");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newItemName, setNewItemName] = useState("");
  const [newItemSlug, setNewItemSlug] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setIsModalOpen(false);
    setNewItemName("");
    setNewItemSlug("");
  };

  const currentData = activeTab === "categories" ? initialCategories : initialTags;
  const filteredData = currentData.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Categories & Tags</h1>
          <p>Organize your content to help readers find what they need.</p>
        </div>
        <div className="welcome-actions">
          <button onClick={() => setIsModalOpen(true)} className="btn btn-mint">
            <Plus size={16} /> Add {activeTab === "categories" ? "Category" : "Tag"}
          </button>
        </div>
      </div>

      {/* Main Table Panel */}
      <div className="panel">
        
        {/* Top Tabs Toolbar */}
        <div className="table-toolbar">
          <div className="table-tabs">
            <button 
              onClick={() => setActiveTab("categories")}
              className={activeTab === "categories" ? "active" : ""}
            >
              Categories <span style={{color: '#87938e', marginLeft: '4px'}}>{initialCategories.length}</span>
            </button>
            <button 
              onClick={() => setActiveTab("tags")}
              className={activeTab === "tags" ? "active" : ""}
            >
              Tags <span style={{color: '#87938e', marginLeft: '4px'}}>{initialTags.length}</span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="filter-bar">
          <div className="filter-search">
            <Search size={14} />
            <input 
              type="text" 
              placeholder={`Search ${activeTab}...`} 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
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
                <th>NAME</th>
                <th>SLUG</th>
                <th>COUNT</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-gray-500">
                    No {activeTab} found.
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="article-info">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#e0f2ec] text-[#0f4d40]">
                          {activeTab === 'categories' ? <FolderOpen size={14} /> : <Tag size={14} />}
                        </div>
                        <div>
                          <div className="article-title microgramma" style={{fontSize: '11px'}}>{item.name}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="cell-primary mcafeesans-mono">{item.slug}</div>
                    </td>
                    <td>
                      <div className="cell-secondary">{item.count} articles</div>
                    </td>
                    <td>
                      <span className={`status ${item.status === "Active" ? "status-published" : "status-draft"} michroma`}>
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button><Edit size={16} /></button>
                        <button><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="pagination">
          <div className="pagination-info">
            Showing {filteredData.length} of {currentData.length} {activeTab}
          </div>
        </div>

      </div>

      {/* CREATE MODAL */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div 
            className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center p-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">
                Add New {activeTab === "categories" ? "Category" : "Tag"}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder={`e.g., ${activeTab === 'categories' ? 'Mixed Reality' : 'Trending'}`}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6ce3c8]"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
                <input
                  type="text"
                  required
                  value={newItemSlug}
                  onChange={(e) => setNewItemSlug(e.target.value)}
                  placeholder="e.g., mixed-reality"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#6ce3c8]"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-[#073933] hover:bg-[#0a4a42] text-white font-medium py-2.5 rounded-lg transition-colors"
                >
                  <Check size={18} />
                  Save {activeTab === "categories" ? "Category" : "Tag"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}