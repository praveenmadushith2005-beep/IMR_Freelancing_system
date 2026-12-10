
import { Sparkles } from 'lucide-react';

import FreelancerCard from './FreelancerCard.jsx';
import { useFreelancer } from '../../context/FreelancerContext.jsx';

function FeaturedFreelancers() {

  const { allFreelancers: freelancers } = useFreelancer();

  const activeFreelancers = freelancers.filter(
    freelancer => freelancer.Profile_Status === 'Active'
  );

  return (
    <section
      className="freelancers-section"
      id="talent"
    >

      <div className="freelancers-heading">

        <div className="section-tag">
          <Sparkles size={15} />
          MEET THE EXPERTS
        </div>

        <h2>
          Exceptional minds.
          <br />
          <span>Intelligent solutions.</span>
        </h2>

        <p>
          Connect with talented AI professionals
          ready to bring your ideas to life.
        </p>

      </div>

      <div className="freelancers-grid">

        {activeFreelancers.map(freelancer => (
          <FreelancerCard
            key={freelancer.Freelancer_ID}
            freelancer={freelancer}
          />
        ))}

      </div>

      {activeFreelancers.length === 0 && (
        <p className="freelancers-empty">
          No active freelancer profiles found.
        </p>
      )}

    </section>
  );
}

export default FeaturedFreelancers;
