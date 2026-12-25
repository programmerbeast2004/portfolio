import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Check, Bot, FileText, Code2, ExternalLink } from 'lucide-react';
import { portfolioConfig } from '../data/config';
import { buildAgentJson, buildLlmsFullTxt } from '../utils/agentExport';

const AgentPage = () => {
  const [viewMode, setViewMode] = useState('overview'); // 'overview' | 'markdown' | 'json'
  const [copied, setCopied] = useState(false);

  const agentData = useMemo(() => buildAgentJson(portfolioConfig), []);
  const markdownText = useMemo(() => buildLlmsFullTxt(portfolioConfig), []);
  const jsonText = useMemo(() => JSON.stringify(agentData, null, 2), [agentData]);

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <main
      id="agent-page"
      className="page sub-p active"
      aria-label="Machine-Readable Agent View"
      style={{ paddingTop: '96px', paddingBottom: '72px' }}
    >
      <div className="container" style={{ maxWidth: '960px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '24px'
          }}
        >
          <Link to="/" className="back-l" style={{ margin: 0 }}>
            ← Back to Portfolio
          </Link>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <a href="/llms.txt" target="_blank" rel="noreferrer" className="btn-s" style={{ padding: '6px 12px', fontSize: '12px' }}>
              /llms.txt <ExternalLink size={12} style={{ marginLeft: '5px', display: 'inline' }} />
            </a>
            <a href="/llms-full.txt" target="_blank" rel="noreferrer" className="btn-s" style={{ padding: '6px 12px', fontSize: '12px' }}>
              /llms-full.txt <ExternalLink size={12} style={{ marginLeft: '5px', display: 'inline' }} />
            </a>
            <a href="/agent.json" target="_blank" rel="noreferrer" className="btn-s" style={{ padding: '6px 12px', fontSize: '12px' }}>
              /agent.json <ExternalLink size={12} style={{ marginLeft: '5px', display: 'inline' }} />
            </a>
          </div>
        </div>

        <header style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <Bot size={22} />
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '12px', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--text3)' }}>
              Agent Mode · Machine-Readable Profile
            </span>
          </div>
          <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 'clamp(28px, 4vw, 42px)', margin: '0 0 8px 0' }}>
            {agentData.person.name}
          </h1>
          <p style={{ color: 'var(--text2)', margin: 0, fontSize: '15px' }}>
            {agentData.person.title} · {agentData.person.location} ·{' '}
            <strong>{agentData.person.available_for_work ? 'Available for work' : 'Unavailable'}</strong>
          </p>
        </header>

        {/* Mode Switcher */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '24px', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setViewMode('overview')}
              className={viewMode === 'overview' ? 'btn-p' : 'btn-s'}
              style={{ padding: '8px 14px', fontSize: '12px' }}
            >
              Structured View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('markdown')}
              className={viewMode === 'markdown' ? 'btn-p' : 'btn-s'}
              style={{ padding: '8px 14px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <FileText size={14} /> Markdown (llms-full.txt)
            </button>
            <button
              type="button"
              onClick={() => setViewMode('json')}
              className={viewMode === 'json' ? 'btn-p' : 'btn-s'}
              style={{ padding: '8px 14px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <Code2 size={14} /> JSON (agent.json)
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleCopy(viewMode === 'json' ? jsonText : markdownText)}
            className="btn-s"
            style={{ padding: '8px 14px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied!' : viewMode === 'json' ? 'Copy JSON' : 'Copy Markdown'}
          </button>
        </div>

        {viewMode === 'overview' && (
          <article style={{ display: 'flex', flexDirection: 'column', gap: '28px', lineHeight: 1.65 }}>
            <section>
              <h2>Identity & Contact</h2>
              <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px 20px', fontFamily: "'DM Mono', monospace", fontSize: '13px' }}>
                <div><dt style={{ color: 'var(--text3)' }}>Email</dt><dd style={{ margin: 0 }}><a href={`mailto:${agentData.person.email}`}>{agentData.person.email}</a></dd></div>
                <div><dt style={{ color: 'var(--text3)' }}>GitHub</dt><dd style={{ margin: 0 }}><a href={agentData.person.socials.github} target="_blank" rel="noreferrer">{agentData.person.socials.github}</a></dd></div>
                <div><dt style={{ color: 'var(--text3)' }}>LinkedIn</dt><dd style={{ margin: 0 }}><a href={agentData.person.socials.linkedin} target="_blank" rel="noreferrer">{agentData.person.socials.linkedin}</a></dd></div>
                <div><dt style={{ color: 'var(--text3)' }}>Resume</dt><dd style={{ margin: 0 }}><a href={agentData.person.resume_url} target="_blank" rel="noreferrer">View Resume</a></dd></div>
              </dl>
            </section>

            <section>
              <h2>Skills</h2>
              <ul>
                {agentData.skills.map((g, i) => (
                  <li key={i}><strong>{g.category}:</strong> {g.items.join(', ')}</li>
                ))}
              </ul>
            </section>

            <section>
              <h2>Experience</h2>
              {agentData.experience.map((e, i) => (
                <div key={i} style={{ marginBottom: '14px' }}>
                  <strong>{e.role}</strong> — {e.company} ({e.duration})
                  <p style={{ margin: '4px 0 0 0', color: 'var(--text2)' }}>{e.description}</p>
                </div>
              ))}
            </section>

            <section>
              <h2>Projects ({agentData.projects.length})</h2>
              {agentData.projects.map((p) => (
                <div key={p.id} style={{ marginBottom: '18px', paddingBottom: '14px', borderBottom: '1px solid var(--border)' }}>
                  <h3 style={{ margin: '0 0 4px 0' }}>{p.title} {p.featured ? '★' : ''}</h3>
                  <p style={{ margin: '0 0 6px 0', color: 'var(--text2)' }}>{p.details || p.summary}</p>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '12px', color: 'var(--text3)' }}>
                    Tech: {p.tech_stack.join(', ')}
                    {p.live_url && <> · <a href={p.live_url} target="_blank" rel="noreferrer">Live</a></>}
                    {p.github_url && <> · <a href={p.github_url} target="_blank" rel="noreferrer">GitHub</a></>}
                  </div>
                </div>
              ))}
            </section>

            <section>
              <h2>Services</h2>
              <ul>
                {agentData.services.map((s, i) => (
                  <li key={i}><strong>{s.title}:</strong> {s.description}</li>
                ))}
              </ul>
            </section>

            <section>
              <h2>Blog Posts ({agentData.blog_posts.length})</h2>
              <ul>
                {agentData.blog_posts.map((b) => (
                  <li key={b.id}>
                    <Link to={`/blog/${b.id}`}><strong>{b.title}</strong></Link> ({b.date} · {b.read_time}) — {b.excerpt}
                  </li>
                ))}
              </ul>
            </section>
          </article>
        )}

        {viewMode !== 'overview' && (
          <pre
            style={{
              background: 'var(--bg2)',
              border: '1px solid var(--border)',
              borderRadius: '10px',
              padding: '20px',
              overflowX: 'auto',
              fontFamily: "'DM Mono', monospace",
              fontSize: '12.5px',
              lineHeight: 1.6,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word'
            }}
          >
            {viewMode === 'json' ? jsonText : markdownText}
          </pre>
        )}
      </div>
    </main>
  );
};

export default AgentPage;
