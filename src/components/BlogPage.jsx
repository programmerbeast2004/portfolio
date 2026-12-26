import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Search, Clock, Calendar } from 'lucide-react';
import { portfolioConfig } from '../data/config';
import './BlogPage.css';

function parseArticleContent(content = '') {
  const blocks = content.split('\n\n').map((b) => b.trim()).filter(Boolean);
  const headings = [];
  const parsed = blocks.map((block, idx) => {
    if (block.startsWith('## ')) {
      const text = block.replace(/^##\s+/, '').trim();
      const id = `sec-${idx}`;
      headings.push({ id, text });
      return { type: 'h2', id, text };
    }
    if (block.startsWith('### ')) {
      const text = block.replace(/^###\s+/, '').trim();
      const id = `sec-${idx}`;
      headings.push({ id, text });
      return { type: 'h3', id, text };
    }
    return { type: 'p', text: block };
  });
  return { headings, parsed };
}

function renderInlineFormatting(text) {
  const parts = text.split(/(\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <code key={i} className="bp-inline-code">{part.slice(1, -1)}</code>;
    }
    return part;
  });
}

/* ── 1. MAIN BLOG INDEX PAGE (/blog) ──────────────────────────────── */
function BlogIndex({ blogs }) {
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState('All');

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  const allTags = useMemo(() => {
    const set = new Set();
    blogs.forEach((b) => (b.tags || []).forEach((t) => set.add(t)));
    return ['All', ...Array.from(set)];
  }, [blogs]);

  const filteredBlogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return blogs.filter((b) => {
      const matchesTag = activeTag === 'All' || (b.tags || []).includes(activeTag);
      const matchesQuery =
        !q ||
        b.title.toLowerCase().includes(q) ||
        (b.excerpt || '').toLowerCase().includes(q) ||
        (b.tags || []).some((t) => t.toLowerCase().includes(q));
      return matchesTag && matchesQuery;
    });
  }, [blogs, query, activeTag]);

  return (
    <main className="bp-shell" aria-label="Blog Index">
      <div className="container bp-container">
        <div className="bp-topbar">
          <Link to="/" className="back-l" style={{ margin: 0 }}>
            <ArrowLeft size={15} /> Back to Portfolio
          </Link>
        </div>

        <header className="bp-index-header">
          <h1 className="doodle-title" style={{ marginBottom: '10px' }}>
            <span className="doodle-num">Blog</span> Writing &amp; Notes
          </h1>
          <p className="bp-index-sub">
            Essays on software architecture, AI engineering, MLOps, and lessons from building in public.
          </p>

          <div className="bp-controls-row">
            <div className="bp-search-box">
              <Search size={14} className="bp-search-icon" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles or topics..."
                aria-label="Search blog articles"
                className="bp-search-input"
              />
            </div>

            <div className="bp-filter-tags" role="tablist" aria-label="Filter articles by tag">
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  role="tab"
                  aria-selected={activeTag === tag}
                  className={`bp-filter-pill ${activeTag === tag ? 'is-active' : ''}`}
                  onClick={() => setActiveTag(tag)}
                >
                  {tag === 'All' ? 'All' : `#${tag}`}
                </button>
              ))}
            </div>
          </div>
        </header>

        <div className="bp-cards-grid">
          {filteredBlogs.map((b, idx) => (
            <Link to={`/blog/${b.id}`} key={b.id} className="bp-card">
              <div className="bp-card-meta">
                <span className="bp-card-num">{String(idx + 1).padStart(2, '0')}</span>
                <span className="bp-card-date">
                  <Calendar size={12} aria-hidden="true" /> {b.date}
                </span>
                <span className="bp-card-rt">
                  <Clock size={12} aria-hidden="true" /> {b.read_time}
                </span>
              </div>

              <h2 className="bp-card-title">{b.title}</h2>
              <p className="bp-card-excerpt">{b.excerpt}</p>

              <div className="bp-card-footer">
                <div className="bp-card-tags">
                  {(b.tags || []).map((t, i) => (
                    <span key={i} className="bp-tag-chip">#{t}</span>
                  ))}
                </div>
                <span className="bp-card-read">
                  Read <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          ))}

          {filteredBlogs.length === 0 && (
            <div className="bp-empty-state">
              <p>No articles match &ldquo;{query}&rdquo;.</p>
              <button
                type="button"
                className="bp-filter-pill is-active"
                onClick={() => {
                  setQuery('');
                  setActiveTag('All');
                }}
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

/* ── 2. INDIVIDUAL ARTICLE READER (/blog/:id) ────────────────────── */
function BlogReader({ blogs, postId }) {
  const navigate = useNavigate();

  const activeIndex = blogs.findIndex((b) => String(b.id) === String(postId));
  const activePost = activeIndex >= 0 ? blogs[activeIndex] : blogs[0];

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [activePost?.id]);

  const { headings, parsed } = useMemo(
    () => parseArticleContent(activePost?.content || activePost?.excerpt || ''),
    [activePost]
  );

  if (!activePost) {
    return (
      <main className="bp-shell">
        <div className="container bp-container">
          <Link to="/blog" className="back-l"><ArrowLeft size={15} /> All Articles</Link>
          <p>Article not found.</p>
        </div>
      </main>
    );
  }

  const prevPost = activeIndex > 0 ? blogs[activeIndex - 1] : null;
  const nextPost = activeIndex < blogs.length - 1 ? blogs[activeIndex + 1] : null;
  const otherPosts = blogs.filter((b) => b.id !== activePost.id);

  return (
    <main className="bp-shell" aria-label={activePost.title}>
      <div className="container bp-container">
        <div className="bp-topbar">
          <Link to="/blog" className="back-l" style={{ margin: 0 }}>
            <ArrowLeft size={15} /> All Articles
          </Link>

          <div className="bp-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/blog">Blog</Link>
            <span aria-hidden="true">/</span>
            <span>{activePost.tags?.[0] || 'Article'}</span>
          </div>
        </div>

        <div className="bp-reader-grid">
          <article className="bp-article">
            <header className="bp-article-header">
              <div className="bp-article-meta">
                <span><Calendar size={13} aria-hidden="true" /> {activePost.date}</span>
                <span><Clock size={13} aria-hidden="true" /> {activePost.read_time} read</span>
                <span>by {portfolioConfig.personal.name}</span>
              </div>

              <h1 className="bp-article-title">{activePost.title}</h1>

              {(activePost.tags || []).length > 0 && (
                <div className="bp-card-tags">
                  {activePost.tags.map((tag, i) => (
                    <span key={i} className="bp-tag-chip">#{tag}</span>
                  ))}
                </div>
              )}
            </header>

            {activePost.image_url && (
              <div className="bp-hero-image-wrap">
                <img src={activePost.image_url} alt={activePost.title} className="bp-hero-image" />
              </div>
            )}

            <div className="bp-prose">
              {parsed.map((block, idx) => {
                if (block.type === 'h2') {
                  return <h2 key={idx} id={block.id}>{block.text}</h2>;
                }
                if (block.type === 'h3') {
                  return <h3 key={idx} id={block.id}>{block.text}</h3>;
                }
                return <p key={idx}>{renderInlineFormatting(block.text)}</p>;
              })}
            </div>

            <footer className="bp-post-nav">
              {prevPost ? (
                <button
                  type="button"
                  className="bp-post-nav-btn"
                  onClick={() => navigate(`/blog/${prevPost.id}`)}
                >
                  <span className="bp-nav-dir"><ArrowLeft size={13} /> Previous</span>
                  <span className="bp-nav-name">{prevPost.title}</span>
                </button>
              ) : <div />}

              {nextPost && (
                <button
                  type="button"
                  className="bp-post-nav-btn is-next"
                  onClick={() => navigate(`/blog/${nextPost.id}`)}
                >
                  <span className="bp-nav-dir">Next <ArrowRight size={13} /></span>
                  <span className="bp-nav-name">{nextPost.title}</span>
                </button>
              )}
            </footer>
          </article>

          <aside className="bp-reader-aside">
            {headings.length > 0 && (
              <div className="bp-aside-card">
                <div className="bp-aside-title">On This Page</div>
                <ul className="bp-toc-list">
                  {headings.map((h) => (
                    <li key={h.id}>
                      <a
                        href={`#${h.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          const el = document.getElementById(h.id);
                          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {otherPosts.length > 0 && (
              <div className="bp-aside-card">
                <div className="bp-aside-title">More Articles</div>
                <div className="bp-more-list">
                  {otherPosts.map((p) => (
                    <Link key={p.id} to={`/blog/${p.id}`} className="bp-more-item">
                      <span className="bp-more-title">{p.title}</span>
                      <span className="bp-more-date">{p.date} · {p.read_time}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}

const BlogPage = () => {
  const { id } = useParams();
  const blogs = portfolioConfig.blogs || [];

  if (id) {
    return <BlogReader blogs={blogs} postId={id} />;
  }
  return <BlogIndex blogs={blogs} />;
};

export default BlogPage;
