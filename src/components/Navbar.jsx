import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ThemeSwitch from './ThemeSwitch';


const Navbar = ({ onOpenTalk }) => {
  const [theme, setTheme] = useState('dark');
  const [burgerOpen, setBurgerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const toggleTheme = (e) => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';

    // If View Transitions API is not supported or user prefers reduced motion, fallback to immediate switch
    if (
      typeof document === 'undefined' ||
      !document.startViewTransition ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setTheme(nextTheme);
      document.documentElement.setAttribute('data-theme', nextTheme);
      try {
        localStorage.setItem('portfolio-theme', nextTheme);
      } catch (err) {}
      return;
    }

    // Get click origin coordinates (fallback to toggle button center)
    let x = e?.clientX;
    let y = e?.clientY;

    if (x === undefined || y === undefined || (x === 0 && y === 0)) {
      const btn = document.querySelector('[aria-label="Toggle theme"]');
      if (btn) {
        const rect = btn.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      } else {
        x = window.innerWidth - 40;
        y = 35;
      }
    }

    // Calculate maximum radius from click point to furthest viewport corner
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    document.documentElement.classList.add('theme-transitioning');

    const transition = document.startViewTransition(() => {
      setTheme(nextTheme);
      document.documentElement.setAttribute('data-theme', nextTheme);
      try {
        localStorage.setItem('portfolio-theme', nextTheme);
      } catch (err) {}
    });

    transition.ready.then(() => {
      const anim = document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`
          ]
        },
        {
          duration: 500,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
          pseudoElement: '::view-transition-new(root)'
        }
      );
      anim.onfinish = () => {
        document.documentElement.classList.remove('theme-transitioning');
      };
    });

    transition.finished.finally(() => {
      document.documentElement.classList.remove('theme-transitioning');
    });
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem('portfolio-theme');
      if (saved && (saved === 'dark' || saved === 'light')) {
        setTheme(saved);
        document.documentElement.setAttribute('data-theme', saved);
        return;
      }
    } catch (err) {}
    document.documentElement.setAttribute('data-theme', theme);
  }, []);

  const handleNavClick = (e, targetId) => {
    e.preventDefault();
    setBurgerOpen(false);

    const scrollToTarget = () => {
      const el = document.getElementById(targetId);
      if (el) {
        const navHeight = document.getElementById('main-nav')?.offsetHeight || 60;
        const computedStyle = window.getComputedStyle(el);
        const paddingTop = parseFloat(computedStyle.paddingTop) || 0;
        const y = el.getBoundingClientRect().top + window.scrollY - navHeight + paddingTop;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    };

    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(scrollToTarget, 150);
    } else {
      scrollToTarget();
    }
  };

  return (
    <>
      <nav id="main-nav">
        <Link className="nav-logo" to="/" style={{display:'flex', alignItems:'center'}}>
          <img src="/favicon.svg" style={{width:'28px', height:'28px'}} alt="AV" />
        </Link>
        <ul className="nav-links">
          <li><a href="/#about" onClick={(e) => handleNavClick(e, 'about')}>About</a></li>
          <li><a href="/#skills" onClick={(e) => handleNavClick(e, 'skills')}>Skills</a></li>
          <li><a href="/#experience" onClick={(e) => handleNavClick(e, 'experience')}>Experience</a></li>
          <li><a href="/#projects" onClick={(e) => handleNavClick(e, 'projects')}>Projects</a></li>
          <li><a href="/#certs" onClick={(e) => handleNavClick(e, 'certs')}>Certs</a></li>
          <li><a href="/#services" onClick={(e) => handleNavClick(e, 'services')}>Services</a></li>
          <li><a href="/#blog" onClick={(e) => handleNavClick(e, 'blog')}>Blog</a></li>
        </ul>
        <div className="nav-r">
          <button 
            onClick={(e) => handleNavClick(e, 'contact')} 
            className="doodle-btn doodle-btn-hire nav-cta-desktop"
            title="Get in touch"
          >
            Hire Me
          </button>
          <ThemeSwitch theme={theme} toggleTheme={toggleTheme} />
          <button id="nav-burger" onClick={() => setBurgerOpen(!burgerOpen)} className={`nav-burger-btn ${burgerOpen ? 'open' : ''}`}>
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </nav>

      <div id="nav-burger-menu" className={burgerOpen ? 'open' : ''}>
        <a href="/#about" onClick={(e) => handleNavClick(e, 'about')}>About</a>
        <a href="/#skills" onClick={(e) => handleNavClick(e, 'skills')}>Skills</a>
        <a href="/#experience" onClick={(e) => handleNavClick(e, 'experience')}>Experience</a>
        <a href="/#projects" onClick={(e) => handleNavClick(e, 'projects')}>Projects</a>
        <a href="/#certs" onClick={(e) => handleNavClick(e, 'certs')}>Certs</a>
        <a href="/#services" onClick={(e) => handleNavClick(e, 'services')}>Services</a>
        <a href="/#blog" onClick={(e) => handleNavClick(e, 'blog')}>Blog</a>
        <hr style={{margin: '8px 0', border: 'none', borderTop: '1px solid var(--border)'}} />
        <button onClick={(e) => handleNavClick(e, 'contact')} style={{color: 'var(--text)', fontWeight: 'bold', background: 'transparent', border: 'none', padding: '15px 0', textAlign: 'left', fontSize: '18px', cursor: 'pointer', textTransform: 'uppercase', fontFamily: 'inherit'}}>Hire Me</button>
      </div>
    </>
  );
};

export default Navbar;
