import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { portfolioConfig } from '../data/config';
import { buildAgentJson, buildLlmsFullTxt } from '../utils/agentExport';
import './AgentPage.css';

const AgentPage = () => {
  const [viewMode, setViewMode] = useState('overview'); // 'overview' | 'markdown' | 'json'
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  const agentData = useMemo(() => buildAgentJson(portfolioConfig), []);
  const markdownText = useMemo(() => buildLlmsFullTxt(portfolioConfig), []);
  const jsonText = useMemo(() => JSON.stringify(agentData, null, 2), [agentData]);

  const jsonLd = useMemo(() => {
    const p = agentData.person;
    return JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      dateModified: agentData.generated_at,
      mainEntity: {
        '@type': 'Person',
        name: p.name,
        jobTitle: p.title,
        description: (p.bio || []).join(' '),
        email: `mailto:${p.email}`,
        url: agentData.site_url,
        image: p.photo_url,
        sameAs: Object.values(p.socials || {}).filter(Boolean),
        knowsAbout: agentData.skills.flatMap((g) => g.items)
      }
    });
  }, [agentData]);

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <main id="agent-page" className="ag-shell" aria-label="Machine-Readable Agent Data" data-agent-ready="true">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

      <div className="ag-wrap">
        <div className="ag-bar">
          <Link to="/" className="ag-back">← Portfolio</Link>
          <div className="ag-links">
            <a href="/llms.txt" target="_blank" rel="noreferrer">/llms.txt</a>
            <a href="/llms-full.txt" target="_blank" rel="noreferrer">/llms-full.txt</a>
            <a href="/agent.json" target="_blank" rel="noreferrer">/agent.json</a>
            <a href="/.well-known/agent.json" target="_blank" rel="noreferrer">/.well-known/agent.json</a>
          </div>
        </div>

        <header className="ag-head">
          <h1>{agentData.person.name}</h1>
          <p>{agentData.person.title} · {agentData.person.location} · {agentData.person.available_for_work ? 'Available' : 'Unavailable'}</p>
        </header>

        <div className="ag-controls">
          <button type="button" onClick={() => setViewMode('overview')} className={viewMode === 'overview' ? 'is-on' : ''}>HTML</button>
          <button type="button" onClick={() => setViewMode('markdown')} className={viewMode === 'markdown' ? 'is-on' : ''}>Markdown</button>
          <button type="button" onClick={() => setViewMode('json')} className={viewMode === 'json' ? 'is-on' : ''}>JSON</button>
          <button type="button" onClick={() => handleCopy(viewMode === 'json' ? jsonText : markdownText)}>
            {copied ? 'Copied' : viewMode === 'json' ? 'Copy JSON' : 'Copy Markdown'}
          </button>
        </div>

        {viewMode === 'overview' ? (
          <article className="ag-doc">
            <section>
              <h2>Contact &amp; Links</h2>
              <dl className="ag-dl">
                <dt>Email</dt><dd><a href={`mailto:${agentData.person.email}`}>{agentData.person.email}</a></dd>
                <dt>Website</dt><dd>{agentData.site_url}</dd>
                <dt>GitHub</dt><dd>{agentData.person.socials.github}</dd>
                <dt>LinkedIn</dt><dd>{agentData.person.socials.linkedin}</dd>
                <dt>X / Twitter</dt><dd>{agentData.person.socials.twitter}</dd>
                <dt>LeetCode</dt><dd>{agentData.person.socials.leetcode}</dd>
                <dt>Codeforces</dt><dd>{agentData.person.socials.codeforces}</dd>
                <dt>Resume</dt><dd>{agentData.person.resume_url}</dd>
              </dl>
            </section>

            <section>
              <h2>About</h2>
              {(agentData.person.bio || []).map((p, i) => <p key={i}>{p}</p>)}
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
              <ul>
                {agentData.experience.map((e, i) => (
                  <li key={i}><strong>{e.role}</strong> — {e.company} ({e.duration}): {e.description}</li>
                ))}
              </ul>
            </section>

            <section>
              <h2>Projects</h2>
              <ul>
                {agentData.projects.map((p) => (
                  <li key={p.id}>
                    <strong>{p.title}</strong> ({p.tech_stack.join(', ')}): {p.details || p.summary}
                    {p.live_url ? ` | Live: ${p.live_url}` : ''}
                    {p.github_url ? ` | Repo: ${p.github_url}` : ''}
                  </li>
                ))}
              </ul>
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
              <h2>Blog Posts</h2>
              <ul>
                {agentData.blog_posts.map((b) => (
                  <li key={b.id}>
                    <strong>{b.title}</strong> ({b.date}, {b.read_time}): {b.content || b.excerpt}
                  </li>
                ))}
              </ul>
            </section>
          </article>
        ) : (
          <pre className="ag-pre">{viewMode === 'json' ? jsonText : markdownText}</pre>
        )}
      </div>
    </main>
  );
};

export default AgentPage;
