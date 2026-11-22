import React from 'react';
import { portfolioConfig } from '../data/config';

const Testimonials = () => {
  const { testimonials } = portfolioConfig;

  return (
    <section id="testimonials">
      <div className="container">
        <div className="s-header-row" style={{ marginBottom: '36px' }}>
          <h2 className="doodle-title fi" style={{ marginBottom: 0 }}>
            <span className="doodle-num">06</span> Testimonials
          </h2>
        </div>
        <div className="testi-g fi d2" id="testi-grid">
          {testimonials && testimonials.map((testi, idx) => (
            <div key={idx} className="testi-c">
              <p className="testi-q">"{testi.quote}"</p>
              <div className="testi-author">
                <strong>{testi.name}</strong> - {testi.role || testi.title}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
