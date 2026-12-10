
import { Sparkles, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

function Hero() {
  return (
    <section className="hero" id="home">

      <div className="hero-tag">
        <Sparkles size={16} />
        THE NEXT GENERATION OF WORK
      </div>

      <h1>
        Human talent.
        <br />
        <span>Artificial intelligence.</span>
      </h1>

      <p>
        Connect with exceptional AI talent,
        discover innovative projects and
        build intelligent solutions.
      </p>

      <div className="hero-actions">

        <a href="#marketplace" className="hero-primary">
          Explore Marketplace
          <ArrowUpRight size={20} />
        </a>

       <Link
  to="/register?role=freelancer"
  className="hero-secondary"
>
  Join as Talent
</Link>

      </div>

      <div className="hero-artwork">

        <img
          src="/hero.png"
          alt="Futuristic green neural network sphere"
          className="hero-image"
        />

      </div>

    </section>
  );
}

export default Hero;
