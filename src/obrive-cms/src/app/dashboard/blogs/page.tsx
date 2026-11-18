"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Download, Plus, Search, Globe, ChevronDown, SlidersHorizontal,
  Edit, Eye, MoreHorizontal, ChevronLeft, ChevronRight
} from "lucide-react";

// Define the type for our articles based on the UI structure
interface Article {
  id: string | number;
  title: string;
  category: string;
  websites: string;
  webStatus: string;
  status: string;
  statusDesc: string;
  statusClass: string;
  author: string;
  date: string;
  time: string;
  selected?: boolean;
}

export default function AllBlogsPage() {
  const router = useRouter();
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch data from backend when the page loads
  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        // Replace this URL if your backend route is different
        const res = await fetch("http://localhost:5000/api/cms/blogs", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include", // Crucial for sending session cookies
        });

        if (!res.ok) throw new Error("Failed to fetch blogs");
        
        const data = await res.json();
        
        // If the backend returns { blogs: [...] }, we map it. 
        // You may need to adjust the mapping below to match your database schema exactly.
        const mappedArticles = (data.blogs || data).map((blog: any) => ({
          id: blog.id,
          title: blog.title,
          category: blog.category || "Uncategorized",
          websites: blog.websites ? `${blog.websites[0]} +${blog.websites.length - 1}` : "No website",
          webStatus: blog.status === "published" ? "Live on both sites" : "Not live · 2 destinations",
          status: blog.status === "published" ? "Published" : blog.status === "scheduled" ? "Scheduled" : "Draft",
          statusDesc: blog.status === "published" ? "Editorial approved" : "Editorial draft",
          statusClass: blog.status === "published" ? "status-published" : blog.status === "scheduled" ? "status-scheduled" : "status-draft",
          author: blog.author?.name || "Admin User",
          date: new Date(blog.updatedAt || Date.now()).toLocaleDateString("en-US", { month: "short", day: "2-digit" }),
          time: new Date(blog.updatedAt || Date.now()).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) + " UTC",
        }));

        setArticles(mappedArticles);
      } catch (error) {
        console.error("Error fetching blogs:", error);
        // Fallback to empty array if error (or you can show an error toast here)
        setArticles([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  // Handle Export Button Click
  const handleExport = () => {
    if (articles.length === 0) return;
    
    // Create CSV logic
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Title,Category,Status,Author\n"
      + articles.map(e => `"${e.title}","${e.category}","${e.status}","${e.author}"`).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "blogs_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>All Blogs</h1>
          <p>One editorial library. Every story, every website, in one place.</p>
        </div>
        <div className="welcome-actions">
          <button className="btn btn-outline" onClick={handleExport}>
            <Download size={16} /> Export
          </button>
          {/* Added onClick to route to the create page */}
          <button className="btn btn-mint" onClick={() => router.push("/dashboard/create-blog")}>
            <Plus size={16} /> Create blog
          </button>
        </div>
      </div>

      {/* Main Table Panel */}
      <div className="panel">
        {/* Top Tabs Toolbar */}
        <div className="table-toolbar">
          <div className="table-tabs">
            <button className="active">All articles <span style={{color: '#87938e', marginLeft: '4px'}}>{articles.length}</span></button>
            <button>Published <span style={{color: '#87938e', marginLeft: '4px'}}>{articles.filter(a => a.status === 'Published').length}</span></button>
            <button>Drafts <span style={{color: '#87938e', marginLeft: '4px'}}>{articles.filter(a => a.status === 'Draft').length}</span></button>
            <button>Scheduled <span style={{color: '#87938e', marginLeft: '4px'}}>{articles.filter(a => a.status === 'Scheduled').length}</span></button>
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
              {isLoading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "20px" }}>
                    Loading articles...
                  </td>
                </tr>
              ) : articles.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "20px" }}>
                    No articles found.
                  </td>
                </tr>
              ) : (
                articles.map((article) => (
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
                          <div className="article-title microgramma" style={{fontSize: '11px'}}>{article.title}</div>
                          <div className="article-meta michroma">{article.category}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="cell-primary">{article.websites}</div>
                      <div className="cell-secondary">{article.webStatus}</div>
                    </td>
                    <td>
                      <span className={`status ${article.statusClass} michroma`}>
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
                        <button onClick={() => router.push(`/dashboard/create-blog?id=${article.id}`)}><Edit size={16} /></button>
                        <button><Eye size={16} /></button>
                        <button><MoreHorizontal size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="pagination">
          <div className="pagination-info">
            Showing 1-{articles.length} of {articles.length} articles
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
        <span>{articles.length} unique articles · Destination assignments may overlap across websites.</span>
        <span>Last synced today, {new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })} UTC</span>
      </div>
    </>
  );
}