import React from 'react';
import { portfolioConfig } from '../data/config';

const Experience = () => {
  const { experience } = portfolioConfig;

  return (
    <section id="experience" style={{ paddingBottom: '22px', paddingTop: '22px' }}>
      <div className="container">
        <div className="s-header-row" style={{ marginBottom: '18px' }}>
          <h2 className="doodle-title fi" style={{ marginBottom: 0 }}>
            <span className="doodle-num">03</span> Experience
          </h2>
        </div>

        <div
          id="exp-list"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: '1px',
            backgroundColor: 'var(--border)',
            padding: 0,
            width: '100%'
          }}
        >
          {experience && experience.map((exp, idx) => (
            <div key={idx} className="exp-item" style={{ 
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              padding: '20px 22px',
              minWidth: 0,
              background: 'var(--bg)',
              transition: 'background 0.3s ease',
              cursor: 'pointer'
            }} onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg2)'} onMouseLeave={(e) => e.currentTarget.style.background = 'var(--bg)'}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '4px 10px' }}>
                <h3 className="exp-company" style={{ fontSize: '20px', fontFamily: '"DM Serif Display", serif', margin: 0, color: 'var(--text)', lineHeight: '1.2' }}>
                  {exp.company}
                </h3>
                <div className="exp-date" style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--text3)' }}>
                  {exp.duration || exp.date || exp.period}
                </div>
              </div>
              <div className="exp-role" style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text)' }}>
                {exp.role}
              </div>
              <p className="exp-desc" style={{ fontSize: '13.5px', lineHeight: '1.55', color: 'var(--text2)', margin: 0, overflowWrap: 'break-word' }}>
                {exp.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Experience;
