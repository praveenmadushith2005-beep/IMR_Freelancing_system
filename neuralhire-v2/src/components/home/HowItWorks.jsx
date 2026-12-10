
import {
  ClipboardList,
  Users,
  Handshake,
  CircleCheck,
  Sparkles
} from 'lucide-react';

const steps = [
  {
    number: '01',
    icon: ClipboardList,
    title: 'Post a Project',
    description:
      'Describe your idea, set your budget and select the AI skills required for your project.'
  },
  {
    number: '02',
    icon: Users,
    title: 'Find AI Talent',
    description:
      'Discover talented AI professionals and receive proposals from qualified freelancers.'
  },
  {
    number: '03',
    icon: Handshake,
    title: 'Start Collaborating',
    description:
      'Review proposals, select the right freelancer and assign your project.'
  },
  {
    number: '04',
    icon: CircleCheck,
    title: 'Complete & Review',
    description:
      'Complete your project, manage payments and share your experience through reviews.'
  }
];

function HowItWorks() {
  return (
    <section
      className="how-section"
      id="how-it-works"
    >

      <div className="how-heading">

        <div className="section-tag">
          <Sparkles size={15} />
          SIMPLE. SMART. SEAMLESS.
        </div>

        <h2>
          Great ideas.
          <span> Simple steps.</span>
        </h2>

        <p>
          From your first idea to your
          next breakthrough.
        </p>

      </div>

      <div className="how-grid">

        {steps.map(step => {

          const Icon = step.icon;

          return (
            <article
              className="how-card"
              key={step.number}
            >

              <div className="how-card-top">

                <div className="how-icon">
                  <Icon size={28} strokeWidth={1.6} />
                </div>

                <span className="how-number">
                  {step.number}
                </span>

              </div>

              <h3>{step.title}</h3>

              <p>{step.description}</p>

            </article>
          );
        })}

      </div>

    </section>
  );
}

export default HowItWorks;
