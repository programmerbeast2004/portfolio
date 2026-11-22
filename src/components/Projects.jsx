import React, { useState, useMemo } from 'react';
import { portfolioConfig } from '../data/config';
import Bookshelf from './Bookshelf';

const Projects = () => {
  const { projects } = portfolioConfig;
  const allProjects = useMemo(() => projects || [], [projects]);

  // Filter state: 'all' | 'featured' | 'non-featured'
  // Default to 'all'
  const [filter, setFilter] = useState('all');

  const featuredProjects = useMemo(
    () => allProjects.filter((p) => p.featured === true),
    [allProjects]
  );
  const nonFeaturedProjects = useMemo(
    () => allProjects.filter((p) => !p.featured),
    [allProjects]
  );

  const displayedProjects = useMemo(() => {
    if (filter === 'featured') return featuredProjects;
    if (filter === 'non-featured') return nonFeaturedProjects;
    return allProjects;
  }, [filter, featuredProjects, nonFeaturedProjects, allProjects]);

  return (
    <section id="projects" style={{ paddingBottom: '30px', paddingTop: '20px' }}>
      <div className="container">
        <div
          className="s-header-row"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
            marginBottom: '36px'
          }}
        >
          <h2 className="doodle-title fi" style={{ marginBottom: 0 }}>
            <span className="doodle-num">04</span> Projects
          </h2>

          {/* Handdrawn Black Coloured Filter Buttons: All -> Featured -> Non-Featured */}
          <div
            className="project-filter-group fi d2"
            role="toolbar"
            aria-label="Filter projects by featured status"
          >
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`doodle-filter-btn doodle-filter-all ${filter === 'all' ? 'active' : ''}`}
              aria-pressed={filter === 'all'}
            >
              All
            </button>

            <button
              type="button"
              onClick={() => setFilter(filter === 'featured' ? 'all' : 'featured')}
              className={`doodle-filter-btn doodle-filter-featured ${filter === 'featured' ? 'active' : ''}`}
              aria-pressed={filter === 'featured'}
            >
              Featured
            </button>

            <button
              type="button"
              onClick={() => setFilter(filter === 'non-featured' ? 'all' : 'non-featured')}
              className={`doodle-filter-btn doodle-filter-nonfeatured ${filter === 'non-featured' ? 'active' : ''}`}
              aria-pressed={filter === 'non-featured'}
            >
              Non-Featured
            </button>
          </div>
        </div>

        {/* 3D Realistic Bookshelf for Filtered Projects with Uplift & Open Book Spread */}
        <div style={{ width: '100%' }}>
          <Bookshelf projects={displayedProjects} filterKey={filter} />
        </div>
      </div>
    </section>
  );
};

export default Projects;
