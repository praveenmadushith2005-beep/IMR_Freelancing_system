
import {
  ArrowUpRight,
  Sparkles
} from 'lucide-react';

function CallToAction() {
  return (
    <section
      className="cta-section"
      id="get-started"
    >

      <div className="cta-container">

        <div className="cta-decoration cta-circle-one" />
        <div className="cta-decoration cta-circle-two" />

        <div className="cta-content">

          <div className="cta-tag">
            <Sparkles size={16} />
            THE FUTURE STARTS HERE
          </div>

          <h2>
            Ready to build something
            <br />
            <span>extraordinary?</span>
          </h2>

          <p>
            Your next breakthrough starts
            with the right talent.
            Discover the power of human
            creativity and artificial intelligence.
          </p>

          <div className="cta-actions">

            <a
              href="#talent"
              className="cta-primary"
            >
              Find AI Talent
              <ArrowUpRight size={20} />
            </a>

            <a
              href="#marketplace"
              className="cta-secondary"
            >
              Explore Projects
            </a>

          </div>

        </div>

      </div>

    </section>
  );
}

export default CallToAction;
