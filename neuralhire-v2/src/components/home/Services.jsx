
import {
  BrainCircuit,
  Sparkles,
  ScanEye,
  ChartColumn,
  Network,
  MessageSquare
} from 'lucide-react';

import ServiceCard from './ServiceCard.jsx';

import {
  useFreelancer
} from '../../context/FreelancerContext.jsx';

const icons = [
  BrainCircuit,
  Sparkles,
  ScanEye,
  ChartColumn,
  Network,
  MessageSquare
];

function Services() {

  const { skillCatalog: skills } = useFreelancer();

  return (
    <section className="services-section" id="services">

      <div className="services-heading">

        <div className="section-tag">
          <Sparkles size={15} />
          EXPLORE POSSIBILITIES
        </div>

        <h2>
          Intelligence
          <span> without limits.</span>
        </h2>

        <p>
          Explore specialized AI skills and discover
          intelligent solutions for your next project.
        </p>

      </div>

      <div className="services-grid">

        {skills.map((skill, index) => (

          <ServiceCard
            key={skill.Skill_ID}
            skill={skill}
            index={index}
            icon={icons[skill.Skill_ID - 1] || BrainCircuit}
          />

        ))}

      </div>

    </section>
  );
}

export default Services;
