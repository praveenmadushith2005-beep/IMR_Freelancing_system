
import { useState } from 'react';

import {
  ArrowUpRight,
  BriefcaseBusiness,
  CircleDollarSign
} from 'lucide-react';

import { useFreelancer } from '../../context/FreelancerContext.jsx';

function FreelancerCard({ freelancer }) {

  const { skillCatalog: skills } = useFreelancer();

  const [expanded, setExpanded] = useState(false);

  const freelancerSkills = skills.filter(skill =>
    freelancer.Skill_IDs.includes(skill.Skill_ID)
  );

  const initials = freelancer.Full_Name
    .split(' ')
    .map(name => name[0])
    .slice(0, 2)
    .join('');

  return (
    <article className="freelancer-card">

      <div className="freelancer-top">

        <span className="freelancer-status">
          <span className="freelancer-status-dot" />
          {freelancer.Profile_Status}
        </span>

      </div>

      <div className="freelancer-profile">

        <div className="freelancer-avatar">

          {freelancer.Profile_Image ? (
            <img
              src={freelancer.Profile_Image}
              alt={freelancer.Full_Name}
            />
          ) : (
            <span>{initials}</span>
          )}

        </div>

        <h3>{freelancer.Full_Name}</h3>

        <p className="freelancer-specialization">
          {freelancer.Specialization}
        </p>

      </div>

      <div className="freelancer-skills">

        {freelancerSkills.map(skill => (
          <span key={skill.Skill_ID}>
            {skill.Skill_Name}
          </span>
        ))}

      </div>

      <div className="freelancer-info">

        <div className="freelancer-info-item">

          <BriefcaseBusiness size={20} />

          <div>
            <small>Experience</small>

            <h4>
              {freelancer.Experience_Years} Years
            </h4>
          </div>

        </div>

        <div className="freelancer-info-item">

          <CircleDollarSign size={20} />

          <div>
            <small>Hourly Rate</small>

            <h4>
              ${freelancer.Hourly_Rate}/hr
            </h4>
          </div>

        </div>

      </div>

      {expanded && (
        <div className="freelancer-bio">

          <h4>About Me</h4>

          <p>{freelancer.Bio}</p>

        </div>
      )}

      <button
        type="button"
        className="freelancer-view-btn"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        {expanded ? 'Hide Profile' : 'View Profile'}

        <ArrowUpRight size={18} />

      </button>

    </article>
  );
}

export default FreelancerCard;
