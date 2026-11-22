import React from 'react';
import { portfolioConfig } from '../data/config';

const Skills = () => {
  const { skills } = portfolioConfig;

  return (
    <section id="skills">
      <div className="container">
        <div className="s-header-row" style={{ marginBottom: '36px' }}>
          <h2 className="doodle-title fi" style={{ marginBottom: 0 }}>
            <span className="doodle-num">02</span> Skills
          </h2>
        </div>
        <div className="skills-g fi d2" id="skills-grid">
          {skills.map((group, i) => (
            <div key={i} className="skill-c">
              <div className="skill-h">{group.category}</div>
              <ul>
                {group.items.map((skillObj, idx) => (
                  <li key={idx}>{skillObj.item || skillObj}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;
