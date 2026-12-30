import React from 'react';
import DinoHeader from './DinoHeader';
import { HeroProfile } from './Hero';
import About from './About';
import Skills from './Skills';
import Experience from './Experience';
import Projects from './Projects';
import Services from './Services';
import Contact from './Contact';

const Home = () => {
  return (
    <div id="main-page" className="page active">
      <DinoHeader />
      <div className="split-layout">
        <div className="split-left">
          <HeroProfile />
        </div>
        <div className="split-right">
          <About />
          <div className="sep"></div>
          <Skills />
          <div className="sep"></div>
          <Experience />
          <div className="sep"></div>
          <Projects />
          <div className="sep"></div>
          <Services />
          <div className="sep"></div>
          <Contact />
        </div>
      </div>
    </div>
  );
};

export default Home;
