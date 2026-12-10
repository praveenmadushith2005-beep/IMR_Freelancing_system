
import {
  ArrowUpRight,
  ArrowUp
} from 'lucide-react';

import Logo from './Logo.jsx';

function Footer() {

  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer" id="about">

      <div className="footer-container">

        <div className="footer-grid">

          <div className="footer-brand">

            <a href="#home">
              <Logo />
            </a>

            <p>
              Where human creativity meets
              artificial intelligence.
              Connecting exceptional talent
              with extraordinary opportunities.
            </p>

            <div className="footer-brand-tag">
              BUILT FOR THE FUTURE.
            </div>

          </div>

          <div className="footer-column">

            <h4>Platform</h4>

            <a href="#home">Home</a>

            <a href="#marketplace">
              Marketplace
            </a>

            <a href="#talent">
              Find Talent
            </a>

            <a href="#services">
              Services
            </a>

          </div>

          <div className="footer-column">

            <h4>Discover</h4>

            <a href="#services">
              AI Skills
            </a>

            <a href="#how-it-works">
              How It Works
            </a>

            <a href="#marketplace">
              AI Projects
            </a>

          </div>

          <div className="footer-column">

            <h4>NeuralHire</h4>

            <a href="#about">
              About the Platform
            </a>

            <a href="#get-started">
              Get Started
              <ArrowUpRight size={14} />
            </a>

          </div>

        </div>

        <div className="footer-bottom">

          <p>
            © {currentYear} NeuralHire.
            All rights reserved.
          </p>

          <a
            href="#home"
            className="back-to-top"
          >
            Back to top
            <ArrowUp size={16} />
          </a>

        </div>

      </div>

    </footer>
  );
}

export default Footer;
