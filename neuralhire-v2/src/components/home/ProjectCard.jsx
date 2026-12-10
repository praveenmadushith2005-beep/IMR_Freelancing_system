
import { useState } from 'react';

import {
  ArrowUpRight,
  CalendarDays,
  BriefcaseBusiness
} from 'lucide-react';

import { useFreelancer } from '../../context/FreelancerContext.jsx';

function ProjectCard({ project }) {
  const { skillCatalog: skills } = useFreelancer();

  const [expanded, setExpanded] = useState(false);

  const requiredSkills = skills.filter(
    skill =>
      project.Required_Skill_IDs.includes(skill.Skill_ID)
  );

  const formattedBudget = new Intl.NumberFormat(
    'en-US',
    {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }
  ).format(project.Budget);

  return (
    <article className="project-card">

      <div className="project-card-top">

        <div className="project-icon">
          <BriefcaseBusiness size={25} />
        </div>

        <span className="project-status">
          <span className="status-dot"></span>
          {project.Status}
        </span>

      </div>

      <h3>{project.Title}</h3>

      <p className="project-description">
        {project.Description}
      </p>

      <div className="project-skills">

        {requiredSkills.map(skill => (
          <span key={skill.Skill_ID}>
            {skill.Skill_Name}
          </span>
        ))}

      </div>

      <div className="project-info">

        <div className="project-budget">

          <small>Project Budget</small>

          <h4>{formattedBudget}</h4>

        </div>

        <div className="project-deadline">

          <CalendarDays size={16} />

          <span>{project.Deadline}</span>

        </div>

      </div>

      {expanded && (
        <div className="project-details">

          <p>Project ID: {project.Project_ID}</p>

          <p>Posted: {project.Posted_Date}</p>

          <p>Status: {project.Status}</p>

        </div>
      )}

      <button
        type="button"
        className="project-view-btn"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        {expanded ? 'Hide Details' : 'View Project'}

        <ArrowUpRight size={18} />

      </button>

    </article>
  );
}

export default ProjectCard;
