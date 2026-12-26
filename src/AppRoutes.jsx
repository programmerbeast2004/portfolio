import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import Home from './components/Home';
import AgentPage from './components/AgentPage';
import BlogPage from './components/BlogPage';
import { 
  ResumePage 
} from './components/SubPages';

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/blog" element={<BlogPage />} />
      <Route path="/blog/:id" element={<BlogPage />} />
      <Route path="/projects/*" element={<Navigate to="/" replace />} />
      <Route path="/resume" element={<ResumePage />} />
      <Route path="/agent" element={<AgentPage />} />
      {/* Catch-all route for undefined paths, redirect to home to secure from exposing 404/broken paths */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
