import { portfolioConfig } from '../data/config';

const About = () => {
  const paragraphs = portfolioConfig.about || [];

  return (
    <section id="about" style={{ paddingBottom: '32px', paddingTop: '28px' }}>
      <div className="container">
        <div className="s-header-row" style={{ marginBottom: '22px' }}>
          <h2 className="doodle-title fi" style={{ marginBottom: 0 }}>
            <span className="doodle-num">01</span> About
          </h2>
        </div>

        <div
          className="about-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: '1px',
            backgroundColor: 'var(--border)',
            width: '100%'
          }}
        >
          <div
            className="fi"
            style={{
              padding: '32px 36px',
              background: 'var(--bg)',
              transition: 'background 0.3s ease'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg2)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--bg)')}
          >
            <div
              className="about-text"
              style={{
                fontSize: '15.5px',
                lineHeight: '1.68',
                maxWidth: '100%'
              }}
            >
              {paragraphs.map((text, idx) => (
                <p
                  key={idx}
                  style={{ marginBottom: idx === paragraphs.length - 1 ? 0 : '14px' }}
                >
                  {text}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
