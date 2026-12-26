import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { portfolioConfig, sortExperience } from '../data/config';
import { triggerSymbioteThemeTransition } from '../utils/symbioteTransition';
import './Terminal.css';

const COMMANDS = [
  'help', 'whoami', 'about', 'skills', 'experience', 'exp',
  'projects', 'services', 'blog', 'contact', 'social',
  'open', 'theme', 'agent', 'copy', 'ls', 'pwd', 'date', 'echo', 'clear', 'exit'
];

const ASCII_BANNER = [
  '  ██████╗ ██████╗  ██████╗  ██████╗ ██████╗ ██╗   ██╗',
  '  ██╔══██╗██╔══██╗██╔═══██╗██╔═══██╗██╔══██╗██║   ██║',
  '  ███████║██████╔╝██║   ██║██║   ██║██████╔╝██║   ██║',
  '  ██╔══██║██╔═══╝ ██║   ██║██║   ██║██╔══██╗╚██╗ ██╔╝',
  '  ██║  ██║██║     ╚██████╔╝╚██████╔╝██║  ██║ ╚████╔╝ ',
  '  ╚═╝  ╚═╝╚═╝      ╚═════╝  ╚═════╝ ╚═╝  ╚═╝  ╚═══╝  '
];

const Terminal = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [entries, setEntries] = useState([]);
  const [history, setHistory] = useState([]);
  const [histIdx, setHistIdx] = useState(-1);
  const bodyRef = useRef(null);
  const inputRef = useRef(null);
  const idCounter = useRef(0);

  const nextId = () => {
    idCounter.current += 1;
    return idCounter.current;
  };

  const makeBootEntries = () => [
    { id: nextId(), type: 'ascii', lines: ASCII_BANNER },
    {
      id: nextId(),
      type: 'sys',
      text: `[SYS] ${portfolioConfig.personal.name} // ${portfolioConfig.personal.title}`
    },
    {
      id: nextId(),
      type: 'dim',
      text: '[OK]  modules ready: whoami, skills, exp, projects, blog, agent, theme'
    },
    {
      id: nextId(),
      type: 'hint',
      text: "Type 'help' for commands · Tab autocomplete · ↑↓ history · Esc close"
    },
    { id: nextId(), type: 'blank' }
  ];

  useEffect(() => {
    window.openCLI = () => {
      setOpen(true);
      setEntries((prev) => (prev.length === 0 ? makeBootEntries() : prev));
      setTimeout(() => inputRef.current?.focus(), 60);
    };
    window.closeCLI = () => setOpen(false);
    window.handleOverlayClick = (e) => {
      if (e?.target?.id === 'cli-overlay') setOpen(false);
    };

    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => {
          const next = !prev;
          if (next) {
            setEntries((cur) => (cur.length === 0 ? makeBootEntries() : cur));
            setTimeout(() => inputRef.current?.focus(), 60);
          }
          return next;
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [entries, open]);

  const navigateToSection = (sectionId) => {
    setOpen(false);
    navigate('/');
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  };

  const runCommand = async (rawCmd) => {
    const trimmed = rawCmd.trim();
    const promptEntry = { id: nextId(), type: 'prompt', text: trimmed };

    if (!trimmed) {
      setEntries((prev) => [...prev, promptEntry]);
      return;
    }

    setHistory((prev) => [trimmed, ...prev]);
    setHistIdx(-1);

    const [baseRaw, ...args] = trimmed.split(/\s+/);
    const base = baseRaw.toLowerCase();
    const argStr = args.join(' ').toLowerCase();
    const p = portfolioConfig.personal;

    if (base === 'clear') {
      setEntries([]);
      return;
    }

    const out = [];

    switch (base) {
      case 'help':
        out.push({ id: nextId(), type: 'section', title: 'AVAILABLE COMMANDS' });
        [
          ['whoami / about', 'Identity, status & bio'],
          ['skills [filter]', 'Tech stack (e.g. skills ai)'],
          ['projects [n]', 'List projects or inspect #n'],
          ['exp / experience', 'Work history'],
          ['services', 'Engineering services'],
          ['blog [read n]', 'List articles or read #n'],
          ['contact / social', 'Email, socials & resume'],
          ['open <target>', 'github|linkedin|twitter|resume|blog|agent|section'],
          ['theme [dark|light]', 'Toggle site theme'],
          ['copy email', 'Copy email to clipboard'],
          ['agent', 'LLM / scraper endpoints'],
          ['clear / exit', 'Clear or close terminal']
        ].forEach(([k, v]) => out.push({ id: nextId(), type: 'row', k, v }));
        break;

      case 'whoami':
      case 'about':
        out.push({ id: nextId(), type: 'section', title: `${p.name} — ${p.location}` });
        out.push({ id: nextId(), type: 'accent', text: p.title });
        out.push({
          id: nextId(),
          type: p.available ? 'ok' : 'err',
          text: `status: ${p.available ? 'ONLINE · Available for opportunities' : 'BUSY'}`
        });
        (portfolioConfig.about || []).forEach((line) => {
          out.push({ id: nextId(), type: 'text', text: line });
        });
        break;

      case 'skills': {
        const groups = (portfolioConfig.skills || []).filter(
          (g) =>
            !argStr ||
            g.category.toLowerCase().includes(argStr) ||
            (g.items || []).some((i) => (i.item || i).toLowerCase().includes(argStr))
        );
        if (!groups.length) {
          out.push({ id: nextId(), type: 'err', text: `grep: no skills matching '${argStr}'` });
        } else {
          out.push({
            id: nextId(),
            type: 'section',
            title: argStr ? `SKILLS MATCHING '${argStr.toUpperCase()}'` : 'TECH STACK'
          });
          groups.forEach((g) => {
            out.push({
              id: nextId(),
              type: 'row',
              k: g.category,
              v: (g.items || []).map((i) => i.item || i).join(' · ')
            });
          });
        }
        break;
      }

      case 'exp':
      case 'experience':
        out.push({ id: nextId(), type: 'section', title: 'WORK EXPERIENCE' });
        sortExperience(portfolioConfig.experience || []).forEach((e, i) => {
          out.push({
            id: nextId(),
            type: 'itemHead',
            idx: `[0${i + 1}]`,
            title: `${e.role} @ ${e.company}`,
            meta: e.duration
          });
          out.push({ id: nextId(), type: 'indent', text: e.description });
        });
        break;

      case 'services':
        out.push({ id: nextId(), type: 'section', title: 'SERVICES' });
        (portfolioConfig.services || []).forEach((s, i) => {
          out.push({
            id: nextId(),
            type: 'itemHead',
            idx: `[0${i + 1}]`,
            title: s.title
          });
          out.push({ id: nextId(), type: 'indent', text: s.description });
        });
        break;

      case 'projects': {
        const projs = portfolioConfig.projects || [];
        if (args[0] && /^\d+$/.test(args[0])) {
          const idx = parseInt(args[0], 10) - 1;
          const proj = projs[idx];
          if (!proj) {
            out.push({ id: nextId(), type: 'err', text: `project #${args[0]} not found (1-${projs.length})` });
          } else {
            out.push({ id: nextId(), type: 'section', title: `[p${idx + 1}] ${proj.title}` });
            out.push({ id: nextId(), type: 'text', text: proj.long_description || proj.description });
            out.push({ id: nextId(), type: 'accent', text: `stack: ${(proj.tech || []).join(' · ')}` });
            out.push({
              id: nextId(),
              type: 'actionLinks',
              live: proj.live_url,
              repo: proj.github_url
            });
          }
        } else {
          out.push({ id: nextId(), type: 'section', title: "PROJECTS (run 'projects <n>' for details)" });
          projs.forEach((proj, i) => {
            out.push({
              id: nextId(),
              type: 'projLine',
              idx: `[${i + 1}]`,
              title: proj.title,
              featured: proj.featured,
              tech: (proj.tech || []).slice(0, 4).join(' · '),
              live: proj.live_url,
              repo: proj.github_url
            });
          });
        }
        break;
      }

      case 'blog': {
        const blogs = portfolioConfig.blogs || [];
        if (args[0]?.toLowerCase() === 'read' && args[1]) {
          const idx = parseInt(args[1], 10) - 1;
          const b = blogs[idx];
          if (!b) {
            out.push({ id: nextId(), type: 'err', text: `blog #${args[1]} not found (1-${blogs.length})` });
          } else {
            out.push({ id: nextId(), type: 'section', title: b.title });
            out.push({ id: nextId(), type: 'dim', text: `${b.date} · ${b.read_time} read · ${(b.tags || []).join(', ')}` });
            (b.content || b.excerpt).split('\n\n').forEach((para) => {
              if (para.startsWith('## ')) {
                out.push({ id: nextId(), type: 'accent', text: `## ${para.slice(3)}` });
              } else {
                out.push({ id: nextId(), type: 'text', text: para });
              }
            });
            out.push({ id: nextId(), type: 'routeLink', label: 'open in blog reader ->', to: `/blog/${b.id}` });
          }
        } else {
          out.push({ id: nextId(), type: 'section', title: "BLOGS (run 'blog read <n>' or click)" });
          blogs.forEach((b, i) => {
            out.push({
              id: nextId(),
              type: 'blogLine',
              idx: `[${i + 1}]`,
              title: b.title,
              meta: `${b.date} · ${b.read_time}`,
              to: `/blog/${b.id}`
            });
          });
        }
        break;
      }

      case 'contact':
      case 'social':
        out.push({ id: nextId(), type: 'section', title: 'CONTACT & SOCIALS' });
        [
          ['email', p.email, `mailto:${p.email}`, false],
          ['github', p.github_url, p.github_url, true],
          ['linkedin', p.linkedin_url, p.linkedin_url, true],
          ['twitter/x', p.twitter_url, p.twitter_url, true],
          ['leetcode', p.socials?.leetcode, p.socials?.leetcode, true],
          ['codeforces', p.socials?.codeforces, p.socials?.codeforces, true],
          ['resume', 'Open PDF', p.resume_url, true]
        ]
          .filter(([, , href]) => href)
          .forEach(([k, text, href, ext]) => {
            out.push({ id: nextId(), type: 'linkRow', k, text, href, ext });
          });
        break;

      case 'agent':
        out.push({ id: nextId(), type: 'section', title: 'MACHINE-READABLE ENDPOINTS' });
        out.push({ id: nextId(), type: 'linkRow', k: 'llms.txt', text: '/llms.txt', href: '/llms.txt', ext: true });
        out.push({ id: nextId(), type: 'linkRow', k: 'llms-full.txt', text: '/llms-full.txt', href: '/llms-full.txt', ext: true });
        out.push({ id: nextId(), type: 'linkRow', k: 'agent.json', text: '/agent.json', href: '/agent.json', ext: true });
        out.push({ id: nextId(), type: 'linkRow', k: 'well-known', text: '/.well-known/agent.json', href: '/.well-known/agent.json', ext: true });
        out.push({ id: nextId(), type: 'routeLink', label: 'open /agent html view ->', to: '/agent' });
        break;

      case 'theme': {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        const target = ['dark', 'light'].includes(args[0]?.toLowerCase())
          ? args[0].toLowerCase()
          : (current === 'dark' ? 'light' : 'dark');
        triggerSymbioteThemeTransition({
          nextTheme: target,
          applyTheme: (t) => {
            document.documentElement.setAttribute('data-theme', t);
            try {
              localStorage.setItem('portfolio-theme', t);
            } catch {
              // ignore storage error
            }
          }
        });
        out.push({ id: nextId(), type: 'ok', text: `theme -> ${target}` });
        break;
      }

      case 'copy':
        if (args[0]?.toLowerCase() === 'email') {
          try {
            await navigator.clipboard.writeText(p.email);
            out.push({ id: nextId(), type: 'ok', text: `copied ${p.email}` });
          } catch {
            out.push({ id: nextId(), type: 'text', text: p.email });
          }
        } else {
          out.push({ id: nextId(), type: 'err', text: 'usage: copy email' });
        }
        break;

      case 'open': {
        const target = args[0]?.toLowerCase();
        const externalMap = {
          github: p.github_url,
          linkedin: p.linkedin_url,
          twitter: p.twitter_url,
          x: p.twitter_url,
          resume: p.resume_url,
          leetcode: p.socials?.leetcode,
          codeforces: p.socials?.codeforces
        };
        const sectionTargets = ['about', 'skills', 'experience', 'projects', 'services', 'contact'];

        if (!target) {
          out.push({ id: nextId(), type: 'err', text: 'usage: open <github|linkedin|twitter|resume|blog|agent|about|skills|projects|contact>' });
        } else if (target === 'blog' || target === 'agent') {
          out.push({ id: nextId(), type: 'ok', text: `routing to /${target}...` });
          setTimeout(() => {
            setOpen(false);
            navigate(`/${target}`);
          }, 180);
        } else if (sectionTargets.includes(target)) {
          out.push({ id: nextId(), type: 'ok', text: `jumping to #${target}...` });
          setTimeout(() => navigateToSection(target), 180);
        } else if (externalMap[target]) {
          out.push({ id: nextId(), type: 'ok', text: `opening ${target}...` });
          window.open(externalMap[target], '_blank', 'noreferrer');
        } else {
          out.push({ id: nextId(), type: 'err', text: `unknown target: ${target}` });
        }
        break;
      }

      case 'ls':
        out.push({
          id: nextId(),
          type: 'text',
          text: 'drwxr-xr-x  about/  skills/  experience/  projects/  services/  blog/  contact/  agent/'
        });
        break;

      case 'pwd':
        out.push({ id: nextId(), type: 'text', text: '/home/apoorv/portfolio' });
        break;

      case 'date':
        out.push({ id: nextId(), type: 'text', text: new Date().toString() });
        break;

      case 'echo':
        out.push({ id: nextId(), type: 'text', text: args.join(' ') });
        break;

      case 'exit':
      case 'quit':
        setOpen(false);
        return;

      default:
        out.push({
          id: nextId(),
          type: 'err',
          text: `zsh: command not found: ${baseRaw} (type 'help')`
        });
    }

    out.push({ id: nextId(), type: 'blank' });
    setEntries((prev) => [...prev, promptEntry, ...out]);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const cmd = input;
      setInput('');
      runCommand(cmd);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (histIdx < history.length - 1) {
        const next = histIdx + 1;
        setHistIdx(next);
        setInput(history[next]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx > 0) {
        const next = histIdx - 1;
        setHistIdx(next);
        setInput(history[next]);
      } else {
        setHistIdx(-1);
        setInput('');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const matches = COMMANDS.filter((c) => c.startsWith(input.toLowerCase().trim()));
      if (matches.length === 1) {
        setInput(matches[0] + ' ');
      } else if (matches.length > 1) {
        setEntries((prev) => [
          ...prev,
          { id: nextId(), type: 'accent', text: matches.join('   ') }
        ]);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <>
      <div
        id="cli-trigger"
        title="Open Developer Terminal (Ctrl+K)"
        onClick={() => window.openCLI && window.openCLI()}
      >
        <div className="cli-trigger-dot"></div>
        <div className="cli-trigger-text">
          <div className="cli-prompt-blink"></div>
        </div>
      </div>

      <div
        id="cli-overlay"
        className={open ? 'open' : ''}
        onClick={(e) => {
          if (e.target.id === 'cli-overlay') setOpen(false);
        }}
        aria-hidden={!open}
      >
        <div
          id="terminal"
          className="term-hacker"
          role="dialog"
          aria-modal="true"
          aria-label="Developer Terminal"
        >
          {/* Classic Hacker Titlebar */}
          <div className="term-bar">
            <div className="term-dots">
              <span className="term-dot r" onClick={() => setOpen(false)} title="Close (Esc)" />
              <span className="term-dot y" />
              <span className="term-dot g" />
            </div>
            <div className="term-title">apoorv@portfolio — zsh — 80x24</div>
            <button
              type="button"
              className="term-close-btn"
              onClick={() => setOpen(false)}
              aria-label="Close terminal"
            >
              ×
            </button>
          </div>

          {/* Pure Monospace Console Output */}
          <div
            className="term-body"
            ref={bodyRef}
            onClick={() => inputRef.current?.focus()}
          >
            {entries.map((entry) => {
              if (entry.type === 'blank') {
                return <div key={entry.id} className="t-blank" />;
              }
              if (entry.type === 'ascii') {
                return (
                  <pre key={entry.id} className="t-ascii">
                    {entry.lines.join('\n')}
                  </pre>
                );
              }
              if (entry.type === 'prompt') {
                return (
                  <div key={entry.id} className="t-line">
                    <span className="t-green">apoorv@portfolio</span>
                    <span className="t-dim">:~$ </span>
                    <span className="t-white">{entry.text}</span>
                  </div>
                );
              }
              if (entry.type === 'sys') {
                return <div key={entry.id} className="t-line t-amber">{entry.text}</div>;
              }
              if (entry.type === 'dim') {
                return <div key={entry.id} className="t-line t-dim">{entry.text}</div>;
              }
              if (entry.type === 'hint') {
                return <div key={entry.id} className="t-line t-white">{entry.text}</div>;
              }
              if (entry.type === 'ok') {
                return <div key={entry.id} className="t-line t-green">{entry.text}</div>;
              }
              if (entry.type === 'err') {
                return <div key={entry.id} className="t-line t-red">{entry.text}</div>;
              }
              if (entry.type === 'accent') {
                return <div key={entry.id} className="t-line t-cyan">{entry.text}</div>;
              }
              if (entry.type === 'text') {
                return <div key={entry.id} className="t-line t-white t-wrap">{entry.text}</div>;
              }
              if (entry.type === 'indent') {
                return <div key={entry.id} className="t-line t-dim t-indent t-wrap">{entry.text}</div>;
              }
              if (entry.type === 'section') {
                return (
                  <div key={entry.id} className="t-section">
                    <span className="t-amber">:: {entry.title}</span>
                    <span className="t-rule" />
                  </div>
                );
              }
              if (entry.type === 'row') {
                return (
                  <div key={entry.id} className="t-row">
                    <span className="t-cyan t-row-k">{entry.k}</span>
                    <span className="t-white t-row-v">{entry.v}</span>
                  </div>
                );
              }
              if (entry.type === 'itemHead') {
                return (
                  <div key={entry.id} className="t-line">
                    <span className="t-green">{entry.idx}</span>{' '}
                    <span className="t-white t-bold">{entry.title}</span>
                    {entry.meta && <span className="t-dim"> ({entry.meta})</span>}
                  </div>
                );
              }
              if (entry.type === 'projLine') {
                return (
                  <div key={entry.id} className="t-proj">
                    <div>
                      <span className="t-green">{entry.idx}</span>{' '}
                      <span className="t-white t-bold">{entry.title}</span>
                      {entry.featured && <span className="t-amber"> ★</span>}
                      {'  '}
                      {entry.live && (
                        <a href={entry.live} target="_blank" rel="noreferrer" className="t-link">[live ↗]</a>
                      )}{' '}
                      {entry.repo && (
                        <a href={entry.repo} target="_blank" rel="noreferrer" className="t-link">[repo ↗]</a>
                      )}
                    </div>
                    <div className="t-dim t-indent">{entry.tech}</div>
                  </div>
                );
              }
              if (entry.type === 'actionLinks') {
                return (
                  <div key={entry.id} className="t-line">
                    {entry.live && (
                      <a href={entry.live} target="_blank" rel="noreferrer" className="t-link">[open live ↗]</a>
                    )}{' '}
                    {entry.repo && (
                      <a href={entry.repo} target="_blank" rel="noreferrer" className="t-link">[open github ↗]</a>
                    )}
                  </div>
                );
              }
              if (entry.type === 'blogLine') {
                return (
                  <div key={entry.id} className="t-line">
                    <span className="t-green">{entry.idx}</span>{' '}
                    <button
                      type="button"
                      className="t-link-btn"
                      onClick={() => {
                        setOpen(false);
                        navigate(entry.to);
                      }}
                    >
                      {entry.title} ↗
                    </button>
                    <span className="t-dim"> — {entry.meta}</span>
                  </div>
                );
              }
              if (entry.type === 'linkRow') {
                return (
                  <div key={entry.id} className="t-row">
                    <span className="t-cyan t-row-k">{entry.k}</span>
                    <a
                      href={entry.href}
                      target={entry.ext ? '_blank' : undefined}
                      rel={entry.ext ? 'noreferrer' : undefined}
                      className="t-link t-row-v"
                    >
                      {entry.text}
                    </a>
                  </div>
                );
              }
              if (entry.type === 'routeLink') {
                return (
                  <div key={entry.id} className="t-line">
                    <button
                      type="button"
                      className="t-link-btn"
                      onClick={() => {
                        setOpen(false);
                        navigate(entry.to);
                      }}
                    >
                      {entry.label}
                    </button>
                  </div>
                );
              }
              return null;
            })}
          </div>

          {/* Prompt Input Line */}
          <div className="term-input-row">
            <span className="term-prompt">
              <span className="t-green">apoorv</span>@portfolio:~$
            </span>
            <input
              ref={inputRef}
              id="term-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="type 'help' (Tab to autocomplete)..."
              autoComplete="off"
              spellCheck="false"
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default Terminal;
