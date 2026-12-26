import React from 'react';
import { portfolioConfig, sortExperience } from '../data/config';
import './Experience.css';

const Experience = () => {
  const experience = sortExperience(portfolioConfig.experience || []);

  if (!experience.length) return null;

  return (
    <section id="experience" className="exp-section" aria-labelledby="experience-heading">
      <div className="container">
        <div className="s-header-row" style={{ marginBottom: '18px' }}>
          <h2 id="experience-heading" className="doodle-title fi" style={{ marginBottom: 0 }}>
            <span className="doodle-num">03</span> Experience
          </h2>
        </div>

        <div className="exp-ledger fi d1">
          {experience.map((exp, idx) => {
            const isOngoing = (exp.duration || '').toLowerCase().includes('present');
            return (
              <div key={exp.id || idx} className="exp-row">
                <div className="exp-row-left">
                  <div className="exp-row-head">
                    <h3 className="exp-company">{exp.company}</h3>
                    {isOngoing && <span className="exp-now-tag">Present</span>}
                  </div>
                  <div className="exp-role">{exp.role}</div>
                  <div className="exp-duration">{exp.duration}</div>
                </div>

                <div className="exp-row-right">
                  <p className="exp-desc">{exp.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Experience;
