
import { useState } from 'react';
import { Sparkles } from 'lucide-react';

import ProjectCard from './ProjectCard.jsx';
import { useFreelancer } from '../../context/FreelancerContext.jsx';
const filters = [
  { id: 'all', label: 'All Projects' },
  { id: 1, label: 'Machine Learning' },
  { id: 2, label: 'Generative AI' },
  { id: 3, label: 'Computer Vision' }
];

function FeaturedProjects() {

  const { projects } = useFreelancer();

  const [activeFilter, setActiveFilter] =
    useState('all');

  const filteredProjects =
    activeFilter === 'all'
      ? projects
      : projects.filter(project =>
          project.Required_Skill_IDs.includes(
            activeFilter
          )
        );

  return (
    <section
      className="projects-section"
      id="marketplace"
    >

      <div className="projects-heading">

        <div className="section-tag">
          <Sparkles size={15} />
          DISCOVER OPPORTUNITIES
        </div>

        <h2>
          Build the
          <span> next big thing.</span>
        </h2>

        <p>
          Explore exciting AI projects and
          put your expertise to work.
        </p>

      </div>

      <div className="project-filters">

        {filters.map(filter => (
          <button
            type="button"
            key={filter.id}
            className={
              activeFilter === filter.id
                ? 'filter-btn active'
                : 'filter-btn'
            }
            onClick={() =>
              setActiveFilter(filter.id)
            }
            aria-pressed={
              activeFilter === filter.id
            }
          >
            {filter.label}
          </button>
        ))}

      </div>

      <div className="projects-grid">

        {filteredProjects.map(project => (
          <ProjectCard
            key={project.Project_ID}
            project={project}
          />
        ))}

      </div>

      {filteredProjects.length === 0 && (
        <p className="empty-projects">
          No projects found.
        </p>
      )}

    </section>
  );
}

export default FeaturedProjects;
