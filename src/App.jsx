import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, useNavigate } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import Navbar from './components/Navbar';
import TalkModal from './components/TalkModal';
import Terminal from './components/Terminal';
import OnekoCat from './components/OnekoCat';
import AppRoutes from './AppRoutes';
import { portfolioConfig } from './data/config';
import { attachGlobalClickSound, playIntroSound } from './utils/clickSound';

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
    // Lock viewport scrollbars while splash screen is visible
    if (preloaderOpen) {
      document.documentElement.classList.add('pre-active');
      document.body.classList.add('pre-active');
    } else {
      document.documentElement.classList.remove('pre-active');
      document.body.classList.remove('pre-active');
    }

    // Play intro sound on load and dissolve splash smoothly in ~2.1s
    let timer;
    let detachIntro = () => {};
    if (preloaderOpen) {
      const finishSplash = () => {
        if (timer) clearTimeout(timer);
        detachIntro();
        document.documentElement.classList.remove('pre-active');
        document.body.classList.remove('pre-active');
        setPreloaderOpen(false);
      };

      detachIntro = playIntroSound({
        onEnded: finishSplash
      });
      timer = setTimeout(finishSplash, 2100);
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
      document.documentElement.classList.remove('pre-active');
      document.body.classList.remove('pre-active');
      detachIntro();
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
        <div className="pre-editorial-rule" aria-hidden="true" />
        <div className="pre-lockup">
          <svg
            className="pre-logo-svg"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <line className="pre-logo-stroke s1" x1="4" y1="27" x2="10" y2="5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
            <line className="pre-logo-stroke s2" x1="10" y1="5" x2="16" y2="27" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
            <line className="pre-logo-stroke s3" x1="16" y1="5" x2="22" y2="27" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
            <line className="pre-logo-stroke s4" x1="28" y1="5" x2="22" y2="27" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
          </svg>

          <div className="pre-signature-wrap">
            <span className="pre-signature">Apoorv Mehrotra</span>
            <svg className="pre-flourish" viewBox="0 0 280 18" fill="none" aria-hidden="true">
              <path
                className="pre-flourish-path"
                d="M 6 12 Q 90 3, 185 9 T 274 7"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        <div className="pre-role">AIML Enthusiast · MERN Developer · Software Tester</div>
        <div className="pre-editorial-rule bottom" aria-hidden="true" />
      </div>
      <div id="cur"></div>
      <div id="cur-r"></div>
      <div id="toast"></div>

      <Navbar onOpenTalk={() => setTalkOpen(true)} />
      <TalkModal isOpen={talkOpen} onClose={() => setTalkOpen(false)} />
      <Terminal />
      <OnekoCat hidden={preloaderOpen} />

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
