
import { useState } from 'react';
import { Link } from 'react-router-dom';

import {
  ArrowUpRight,
  Menu,
  X
} from 'lucide-react';

import Logo from './Logo.jsx';

function Navbar() {

  const [menuOpen, setMenuOpen] =
    useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="navbar">

      <Link to="/" className="nav-logo">
        <Logo />
      </Link>

      <button
        type="button"
        className="mobile-menu-btn"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation"
        aria-expanded={menuOpen}
      >
        {menuOpen
          ? <X size={26} />
          : <Menu size={26} />}
      </button>

      <nav className={
        menuOpen ? 'nav-menu open' : 'nav-menu'
      }>

        <Link
  to="/"
  onClick={() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth'
    });
  }}
>
  Home
</Link>

        <Link
          to="/marketplace"
          onClick={closeMenu}
        >
          Marketplace
        </Link>

        <a href="/#talent" onClick={closeMenu}>
          Find Talent
        </a>

        <a href="/#services" onClick={closeMenu}>
          Services
        </a>

        <div className="nav-actions">

          <Link
            to="/login"
            className="nav-login"
            onClick={closeMenu}
          >
            Login
          </Link>

          <Link
            to="/register"
            className="nav-register"
            onClick={closeMenu}
          >
            Get Started
            <ArrowUpRight size={18} />
          </Link>

        </div>

      </nav>

    </header>
  );
}

export default Navbar;
