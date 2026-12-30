import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ThemeSwitch from './ThemeSwitch';
import DinoHeader from './DinoHeader';
import { triggerSymbioteThemeTransition } from '../utils/symbioteTransition';
import { playToggleSound } from '../utils/clickSound';


const Navbar = ({ onOpenTalk }) => {
  const [theme, setTheme] = useState('dark');
  const [burgerOpen, setBurgerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const toggleTheme = (e) => {
    playToggleSound();
    const nextTheme = theme === 'dark' ? 'light' : 'dark';

    const applyTheme = (targetTheme) => {
      setTheme(targetTheme);
      document.documentElement.setAttribute('data-theme', targetTheme);
      try {
        localStorage.setItem('portfolio-theme', targetTheme);
      } catch (err) {}
    };

    triggerSymbioteThemeTransition({
      event: e,
      nextTheme,
      applyTheme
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

  const isBlogRoute = location.pathname.startsWith('/blog');

  return (
    <>
      <nav id="main-nav" className="has-dino-nav">
        <DinoHeader mode="navbar" />
        <Link className="nav-logo" to="/" onClick={() => setBurgerOpen(false)} style={{display:'flex', alignItems:'center'}}>
          <img src="/favicon.svg" style={{width:'28px', height:'28px'}} alt="AV" />
        </Link>
        <ul className="nav-links">
          <li><a href="/#about" onClick={(e) => handleNavClick(e, 'about')}>About</a></li>
          <li><a href="/#skills" onClick={(e) => handleNavClick(e, 'skills')}>Skills</a></li>
          <li><a href="/#experience" onClick={(e) => handleNavClick(e, 'experience')}>Experience</a></li>
          <li><a href="/#projects" onClick={(e) => handleNavClick(e, 'projects')}>Projects</a></li>
          <li><a href="/#services" onClick={(e) => handleNavClick(e, 'services')}>Services</a></li>
          <li><Link to="/blog" className={isBlogRoute ? 'is-active-route' : ''} onClick={() => setBurgerOpen(false)}>Blog</Link></li>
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
        <div className="burger-links-list">
          <a href="/#about" className="burger-link" onClick={(e) => handleNavClick(e, 'about')}>
            <span className="burger-link-label">About</span>
            <span className="burger-link-index">01</span>
          </a>
          <a href="/#skills" className="burger-link" onClick={(e) => handleNavClick(e, 'skills')}>
            <span className="burger-link-label">Skills</span>
            <span className="burger-link-index">02</span>
          </a>
          <a href="/#experience" className="burger-link" onClick={(e) => handleNavClick(e, 'experience')}>
            <span className="burger-link-label">Experience</span>
            <span className="burger-link-index">03</span>
          </a>
          <a href="/#projects" className="burger-link" onClick={(e) => handleNavClick(e, 'projects')}>
            <span className="burger-link-label">Projects</span>
            <span className="burger-link-index">04</span>
          </a>
          <a href="/#services" className="burger-link" onClick={(e) => handleNavClick(e, 'services')}>
            <span className="burger-link-label">Services</span>
            <span className="burger-link-index">05</span>
          </a>
          <Link to="/blog" className={`burger-link ${isBlogRoute ? 'is-active-route' : ''}`} onClick={() => setBurgerOpen(false)}>
            <span className="burger-link-label">Blog</span>
            <span className="burger-link-index">↗</span>
          </Link>
        </div>
        <div className="burger-footer">
          <button
            type="button"
            className="doodle-btn doodle-btn-hire burger-hire-btn"
            onClick={(e) => handleNavClick(e, 'contact')}
          >
            Hire Me
          </button>
        </div>
      </div>
    </>
  );
};

export default Navbar;
