import { Link } from 'react-router-dom';
import { portfolioConfig } from '../data/config';
import './About.css';

const DOODLE_ICONS = {
  github: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 .5C5.73.5.75 5.48.75 11.75c0 4.9 3.18 9.06 7.6 10.53.56.1.77-.24.77-.54v-1.9c-3.09.67-3.74-1.49-3.74-1.49-.5-1.28-1.22-1.62-1.22-1.62-1-.68.07-.67.07-.67 1.1.08 1.68 1.13 1.68 1.13.98 1.67 2.57 1.19 3.2.91.1-.71.38-1.2.7-1.47-2.47-.28-5.07-1.23-5.07-5.5 0-1.22.43-2.21 1.13-2.99-.11-.28-.49-1.41.11-2.93 0 0 .92-.29 3.02 1.14.88-.24 1.82-.36 2.76-.36s1.88.12 2.76.36c2.1-1.43 3.02-1.14 3.02-1.14.6 1.52.22 2.65.11 2.93.7.78 1.13 1.77 1.13 2.99 0 4.28-2.61 5.22-5.09 5.49.39.33.73.98.73 1.98v2.94c0 .3.2.65.78.54 4.41-1.47 7.59-5.63 7.59-10.53C23.25 5.48 18.27.5 12 .5z" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.98 3.5C4.98 4.88 3.87 6 2.49 6S0 4.88 0 3.5 1.11 1 2.49 1s2.49 1.12 2.49 2.5zM.2 8h4.6v14H.2V8zm7.8 0h4.4v1.9h.06c.61-1.15 2.1-2.37 4.32-2.37 4.62 0 5.48 3.04 5.48 7v7.47h-4.6v-6.62c0-1.58-.03-3.61-2.2-3.61-2.2 0-2.53 1.72-2.53 3.5v6.73H8V8z" />
    </svg>
  ),
  twitter: (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M53.564 38.947 87.066 0h-7.941L50.033 33.816 26.801 0H0l35.136 51.137L0 91.977h7.941l30.722 -35.712 24.54 35.712H90L53.561 38.947zM42.686 51.588l-3.56 -5.093L10.8 5.977h12.194l22.86 32.699 3.56 5.093 29.714 42.503H66.935L42.686 51.591z" />
    </svg>
  ),
  mail: (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M20 80A12 12 0 0 1 8 68v-40A12 12 0 0 1 20 16h56A12 12 0 0 1 88 28v40A12 12 0 0 1 76 80zm10.5 -47.12a4 4 0 1 0 -5.001 6.24l15.001 12.004a12 12 0 0 0 15.001 0l15.001 -12a4 4 0 1 0 -5.001 -6.247l-15.001 12a4 4 0 0 1 -5.001 0z" />
    </svg>
  ),
  leetcode: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ fill: 'none' }} aria-hidden="true">
      <path d="M16 4 L6 13 L10.5 17" />
      <path d="M10.5 17 C 17 23, 22 14, 14 7" />
      <line x1="9" y1="13" x2="19" y2="13" />
    </svg>
  ),
  codeforces: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.5 7.5v12h3v-12h-3zm6-3v15h3v-15h-3zm6 5.5v9.5h3v-9.5h-3z" />
    </svg>
  ),
  resume: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 16l-5-5h3V4h4v7h3l-5 5zm-7 2h14v2H5v-2z" />
    </svg>
  ),
  coffee: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 3H4v10c0 2.21 1.79 4 4 4h6c2.21 0 4-1.79 4-4v-3h2c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 5h-2V5h2v3zM4 19h16v2H4z" />
    </svg>
  )
};

function InlineDoodleIcon({ href, label, brandColor, icon }) {
  return (
    <span className="ab-doodle-wrap">
      <a
        href={href}
        target={href?.startsWith('mailto:') ? undefined : '_blank'}
        rel={href?.startsWith('mailto:') ? undefined : 'noreferrer'}
        aria-label={label}
        className="ab-doodle-link"
        style={{ '--brand-color': brandColor }}
      >
        <span className="ab-doodle-svg">{icon}</span>
      </a>
      <span className="ab-doodle-tooltip" style={{ '--tooltip-color': brandColor }}>
        {label}
      </span>
    </span>
  );
}

const About = () => {
  const { personal, social } = portfolioConfig;
  const socials = personal.socials || social || {};

  const scrollToSection = (e, id) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="about" className="ab-main-section">
      <div className="container">
        <div className="s-header-row" style={{ marginBottom: '16px' }}>
          <h2 className="doodle-title fi" style={{ marginBottom: 0 }}>
            <span className="doodle-num">01</span> About
          </h2>
        </div>

        <div className="ab-card fi d1">
          <div className="ab-role-line">{personal.title}</div>

          <div className="about-text ab-prose">
            <p>
              I&apos;m <strong>{personal.name}</strong>, a developer exploring the delicate balance between{' '}
              <strong>human intuition</strong> and <strong>machine intelligence</strong>. I believe in transparent,
              honest engineering where complex systems serve a clear, human purpose — explore my shipped{' '}
              <a
                href="#projects"
                className="ab-action-btn ab-projects-btn"
                onClick={(e) => scrollToSection(e, 'projects')}
              >
                Projects
              </a>
              , inspect my code on{' '}
              <InlineDoodleIcon
                href={socials.github || personal.github_url}
                label="GitHub"
                brandColor="#6e5494"
                icon={DOODLE_ICONS.github}
              />
              , or read my{' '}
              <Link to="/resume" className="ab-action-btn ab-resume-btn">
                {DOODLE_ICONS.resume}
                Resume
              </Link>
              .
            </p>

            <p>
              My foundation spans <strong>AIML</strong>, <strong>Gen AI</strong>, <strong>software testing</strong>, and{' '}
              <strong>full-stack development</strong> — a <strong>human-centered</strong> polymath builder with years
              of experience in <strong>leadership</strong>, mentoring, and sharpening algorithms on{' '}
              <InlineDoodleIcon
                href={socials.leetcode}
                label="LeetCode"
                brandColor="#ffa116"
                icon={DOODLE_ICONS.leetcode}
              />{' '}
              and{' '}
              <InlineDoodleIcon
                href={socials.codeforces}
                label="Codeforces"
                brandColor="#d00000"
                icon={DOODLE_ICONS.codeforces}
              />
              , who loves creating and contributing to <strong>societies where humans come first</strong>.
            </p>

            <p>
              I approach problems by prioritizing clarity and resilience over hype, blending{' '}
              <strong>traditional architectural patterns</strong> with <strong>modern, agentic AI workflows</strong>.
              Connect with me via{' '}
              <InlineDoodleIcon
                href={socials.linkedin || personal.linkedin_url}
                label="LinkedIn"
                brandColor="#0a66c2"
                icon={DOODLE_ICONS.linkedin}
              />{' '}
              <InlineDoodleIcon
                href={socials.twitter || personal.twitter_url}
                label="Twitter"
                brandColor="#1da1f2"
                icon={DOODLE_ICONS.twitter}
              />{' '}
              <InlineDoodleIcon
                href={`mailto:${personal.email}`}
                label="Mail"
                brandColor="#ea4335"
                icon={DOODLE_ICONS.mail}
              />{' '}
              or{' '}
              <a
                href="#contact"
                className="ab-action-btn ab-talk-btn"
                onClick={(e) => scrollToSection(e, 'contact')}
              >
                Let&apos;s Talk
              </a>
              , or buy me a{' '}
              <a
                href={socials.coffee || personal.buy_me_a_coffee_url}
                target="_blank"
                rel="noreferrer"
                className="ab-action-btn ab-coffee-btn"
              >
                {DOODLE_ICONS.coffee}
                Coffee
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
