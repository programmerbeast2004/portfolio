import { useState } from 'react';
import { portfolioConfig } from '../data/config';
import './Skills.css';

const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons';

const SKILL_META = {
  'React.js': { icon: `${DEVICON}/react/react-original.svg`, color: '#61DAFB' },
  'Next.js': { icon: `${DEVICON}/nextjs/nextjs-original.svg`, color: '#a1a1aa', invertDark: true },
  'TypeScript': { icon: `${DEVICON}/typescript/typescript-original.svg`, color: '#3178C6' },
  'Tailwind CSS': { icon: `${DEVICON}/tailwindcss/tailwindcss-original.svg`, color: '#06B6D4' },
  'Redux': { icon: `${DEVICON}/redux/redux-original.svg`, color: '#764ABC' },

  'Node.js': { icon: `${DEVICON}/nodejs/nodejs-original.svg`, color: '#339933' },
  'Express.js': { icon: `${DEVICON}/express/express-original.svg`, color: '#a1a1aa', invertDark: true },
  'REST APIs': { color: '#10B981', custom: 'rest' },
  'GraphQL': { icon: `${DEVICON}/graphql/graphql-plain.svg`, color: '#E10098' },
  'Socket.io': { icon: `${DEVICON}/socketio/socketio-original.svg`, color: '#a1a1aa', invertDark: true },

  'Python & Scikit-learn': { icon: `${DEVICON}/python/python-original.svg`, color: '#3776AB' },
  'PyTorch & TensorFlow': { icon: `${DEVICON}/pytorch/pytorch-original.svg`, color: '#EE4C2C' },
  'Agentic AI & LangChain': { color: '#22C55E', custom: 'agent' },
  'RAG Architectures': { color: '#8B5CF6', custom: 'rag' },
  'LLM Fine-Tuning': { color: '#F59E0B', custom: 'llm' },

  'PostgreSQL': { icon: `${DEVICON}/postgresql/postgresql-original.svg`, color: '#4169E1' },
  'MongoDB': { icon: `${DEVICON}/mongodb/mongodb-original.svg`, color: '#47A248' },
  'Supabase & Firebase': { icon: `${DEVICON}/supabase/supabase-original.svg`, color: '#3ECF8E' },
  'Vector DBs (Pinecone)': { color: '#06B6D4', custom: 'vector' },
  'Redis': { icon: `${DEVICON}/redis/redis-original.svg`, color: '#DC382D' },

  'Docker': { icon: `${DEVICON}/docker/docker-original.svg`, color: '#2496ED' },
  'AWS EC2': { icon: `${DEVICON}/amazonwebservices/amazonwebservices-plain-wordmark.svg`, color: '#FF9900', invertDark: true },
  'Git & CI/CD': { icon: `${DEVICON}/git/git-original.svg`, color: '#F05032' },
  'n8n Automation': { color: '#EA4B71', custom: 'n8n' },
  'Linux': { icon: `${DEVICON}/linux/linux-original.svg`, color: '#FCC624' }
};

const SHORT_CATEGORY = {
  'Frontend': 'Frontend',
  'Backend': 'Backend',
  'AI / ML Engineering': 'AI / ML',
  'Database & BaaS': 'Database',
  'DevOps & Automation': 'DevOps'
};

function CustomSkillGlyph({ type, color, label }) {
  if (type === 'rest') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" className="sk-logo-img" aria-hidden="true">
        <path d="M8 7l-5 5 5 5" />
        <path d="M16 7l5 5-5 5" />
        <line x1="13" y1="5" x2="11" y2="19" />
      </svg>
    );
  }
  if (type === 'agent') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" className="sk-logo-img" aria-hidden="true">
        <circle cx="12" cy="5" r="2.5" />
        <circle cx="5" cy="18" r="2.5" />
        <circle cx="19" cy="18" r="2.5" />
        <path d="M10.8 7.2L6.2 15.8M13.2 7.2l4.6 8.6M7.5 18h9" />
      </svg>
    );
  }
  if (type === 'rag') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" className="sk-logo-img" aria-hidden="true">
        <ellipse cx="12" cy="6" rx="7" ry="3" />
        <path d="M5 6v6c0 1.66 3.13 3 7 3s7-1.34 7-3V6" />
        <path d="M5 12v6c0 1.66 3.13 3 7 3s7-1.34 7-3v-6" />
      </svg>
    );
  }
  if (type === 'llm') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" className="sk-logo-img" aria-hidden="true">
        <path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2z" />
      </svg>
    );
  }
  if (type === 'vector') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" className="sk-logo-img" aria-hidden="true">
        <polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2" />
        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
        <line x1="12" y1="22.08" x2="12" y2="12" />
      </svg>
    );
  }
  if (type === 'n8n') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" className="sk-logo-img" aria-hidden="true">
        <rect x="3" y="9" width="5" height="6" rx="1.5" />
        <rect x="16" y="4" width="5" height="5" rx="1.5" />
        <rect x="16" y="15" width="5" height="5" rx="1.5" />
        <path d="M8 12h4l4-5.5M12 12l4 5.5" />
      </svg>
    );
  }

  return (
    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '10px', fontWeight: 700, color }}>
      {(label || '?').slice(0, 2).toUpperCase()}
    </span>
  );
}

const Skills = () => {
  const { skills } = portfolioConfig;
  const [failedIcons, setFailedIcons] = useState({});

  return (
    <section id="skills" aria-labelledby="skills-heading">
      <div className="container">
        <div className="s-header-row" style={{ marginBottom: '16px' }}>
          <h2 id="skills-heading" className="doodle-title" style={{ marginBottom: 0 }}>
            <span className="doodle-num">02</span> Skills
          </h2>
        </div>

        <div className="sk-ledger fi d1">
          {(skills || []).map((group) => {
            const catLabel = SHORT_CATEGORY[group.category] || group.category;
            return (
              <div key={group.id || group.category} className="sk-ledger-row">
                <div className="sk-ledger-cat" title={group.category}>
                  {catLabel}
                </div>

                <div className="sk-ledger-items" role="list" aria-label={group.category}>
                  {(group.items || []).map((skillObj) => {
                    const name = skillObj.item || skillObj;
                    const meta = SKILL_META[name] || { color: 'var(--text)' };
                    const showImg = meta.icon && !failedIcons[name];

                    return (
                      <div
                        key={skillObj.id || name}
                        role="listitem"
                        className="sk-chip"
                        style={{ '--sk-color': meta.color }}
                      >
                        <span className="sk-chip-icon" aria-hidden="true">
                          {showImg ? (
                            <img
                              src={meta.icon}
                              alt=""
                              loading="lazy"
                              className={`sk-logo-img ${meta.invertDark ? 'sk-logo-invert' : ''}`}
                              onError={() =>
                                setFailedIcons((prev) => ({ ...prev, [name]: true }))
                              }
                            />
                          ) : (
                            <CustomSkillGlyph
                              type={meta.custom}
                              color={meta.color}
                              label={name}
                            />
                          )}
                        </span>
                        <span className="sk-chip-name">{name}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Skills;
