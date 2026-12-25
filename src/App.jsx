import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, useNavigate } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import Navbar from './components/Navbar';
import TalkModal from './components/TalkModal';
import Terminal from './components/Terminal';
import AppRoutes from './AppRoutes';
import { portfolioConfig } from './data/config';
import { attachGlobalClickSound } from './utils/clickSound';

// Import exact CSS
import './main.css';
import './animations.css';
import './responsive-fix.css';

import { useLocation } from 'react-router-dom';
import LineWavesBackground from './components/LineWavesBackground';

const RouterBridge = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  useEffect(() => {
    // Re-initialize GSAP animations whenever the route changes
    if (window.AnimationAPI && typeof window.AnimationAPI.initAnimations === 'function') {
      setTimeout(() => {
        window.AnimationAPI.initAnimations();
      }, 100);
    }
  }, [location.pathname]);

  useEffect(() => {
    window.Router = {
      goHome: () => navigate('/'),
      showAllBlogs: () => navigate('/blog'),
      showBlogPost: (id) => navigate(`/blog/${id}`),
      showAllProjects: () => {
        navigate('/');
        setTimeout(() => {
          const el = document.getElementById('projects');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      },
      showProjPage: (id) => {
        navigate('/');
        setTimeout(() => {
          const el = document.getElementById('projects');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      },
      showResume: () => navigate('/resume'),
      showAgent: () => navigate('/agent'),
      navTo: (e, id) => {
        if (e && e.preventDefault) e.preventDefault();
        navigate('/');
        setTimeout(() => {
          const el = document.getElementById(id);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      }
    };
  }, [navigate]);
  return null;
};

function App() {
  const [talkOpen, setTalkOpen] = useState(false);
  const [preloaderOpen, setPreloaderOpen] = useState(window.location.pathname === '/');

  useEffect(() => {
    // Hide preloader after a short delay if it's open (usually only on home page load)
    let timer;
    if (preloaderOpen) {
      timer = setTimeout(() => {
        setPreloaderOpen(false);
      }, 1500);
    }

    // Load original vanilla JS scripts to guarantee identical behavior
    const loadScript = (src) => {
      return new Promise((resolve) => {
        if (document.querySelector(`script[src="${src}"]`)) {
          resolve();
          return;
        }
        const script = document.createElement('script');
        script.src = src;
        script.onload = resolve;
        document.body.appendChild(script);
      });
    };

    const loadAllScripts = async () => {
      await loadScript('/js/mouseTracker.js');
      await loadScript('/js/interactiveAbout.js');
      await loadScript('/js/quote-generator.js');
      await loadScript('/js/animations.js?v=purge');
    };

    loadAllScripts();

    // Basic Custom Cursor Logic from the original app
    const cur = document.getElementById('cur');
    const curr = document.getElementById('cur-r');
    
    const moveCursor = (e) => {
      if(cur) cur.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
      if(curr) curr.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
    };

    const hoverIn = () => document.body.classList.add('hov');
    const hoverOut = () => document.body.classList.remove('hov');

    window.addEventListener('mousemove', moveCursor);
    
    // Setup observer to add hover listeners dynamically since components render dynamically
    const mutationObserver = new MutationObserver(() => {
      const interactives = document.querySelectorAll('a, button, input, textarea, .chroma-card, .btn-p, .btn-s, .nav-logo');
      interactives.forEach(el => {
        el.addEventListener('mouseenter', hoverIn);
        el.addEventListener('mouseleave', hoverOut);
      });
    });

    mutationObserver.observe(document.body, { childList: true, subtree: true });

    // Handle scroll animations (.fi elements fading in)
    const scrollObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('v');
        }
      });
    }, { threshold: 0.1 });

    const observeElements = () => {
      document.querySelectorAll('.fi').forEach(el => scrollObserver.observe(el));
    };
    
    // Initial observation
    observeElements();
    
    // Observe new elements if routes change
    const routeObserver = new MutationObserver(() => {
      observeElements();
    });
    routeObserver.observe(document.body, { childList: true, subtree: true });

    const detachClickSound = attachGlobalClickSound();

    return () => {
      detachClickSound();
      if (timer) clearTimeout(timer);
      window.removeEventListener('mousemove', moveCursor);
      mutationObserver.disconnect();
      scrollObserver.disconnect();
      routeObserver.disconnect();
    };
  }, []);

  return (
    <Router>
      <RouterBridge />
      <LineWavesBackground />
      <div id="pre" className={preloaderOpen ? '' : 'loaded'}>
        <div className="pre-name">APOORV</div>
        <div className="dmx-root" role="status" aria-live="polite" aria-label="Loading">
          <span className="dmx-dot"></span>
          <span className="dmx-dot"></span>
          <span className="dmx-dot"></span>
          <span className="dmx-dot"></span>
        </div>
        <div className="pre-role">AIML Enthusiast · Programmer · Building Scalable Tech Solutions</div>
      </div>
      <div id="cur"></div>
      <div id="cur-r"></div>
      <div id="toast"></div>

      <Navbar onOpenTalk={() => setTalkOpen(true)} />
      <TalkModal isOpen={talkOpen} onClose={() => setTalkOpen(false)} />
      <Terminal />

      <svg style={{visibility: 'hidden', position: 'absolute'}} width={0} height={0} xmlns="http://www.w3.org/2000/svg" version="1.1">
        <defs>
          <filter id="pencil-texture" x="-50%" y="-50%" width="200%" height="200%">
            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves={3} result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={3} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      <AppRoutes />

      <a href="#" className="scroll-top" id="scrollTopBtn" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
        <ArrowUp size={20} />
      </a>
    </Router>
  );
}

export default App;
