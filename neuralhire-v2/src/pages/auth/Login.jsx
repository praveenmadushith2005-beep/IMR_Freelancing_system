
import { useState } from 'react';

import {
  Link,
  useNavigate
} from 'react-router-dom';

import {
  ArrowLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  Sparkles
} from 'lucide-react';

import Logo from '../../components/common/Logo.jsx';

// AUTHENTICATION PAGE LAYOUT

export function AuthLayout({ children }) {

  return (
    <main className="auth-page">

      <div className="auth-left">

        <div className="auth-navbar">

          <Link to="/">
            <Logo />
          </Link>

          <Link to="/" className="auth-back">
            <ArrowLeft size={16} />
            Home
          </Link>

        </div>

        <div className="auth-form-container">
          {children}
        </div>

        <p className="auth-copyright">
          © {new Date().getFullYear()} NeuralHire
        </p>

      </div>

      <div className="auth-right">

        <div className="auth-artwork">

          <img
            src="/hero.png"
            alt="Futuristic neural sphere"
          />

        </div>

        <div className="auth-visual-content">

          <div className="auth-visual-tag">
            <Sparkles size={15} />
            THE FUTURE OF WORK
          </div>

          <h2>
            Intelligence meets
            <span> opportunity.</span>
          </h2>

          <p>
            Connect. Collaborate. Create
            extraordinary AI solutions.
          </p>

        </div>

      </div>

    </main>
  );
}

// LOGIN COMPONENT

function Login() {

  const navigate = useNavigate();

  const [showPassword, setShowPassword] =
    useState(false);

  const [message, setMessage] =
    useState('');

  const [loading, setLoading] =
    useState(false);

  // LOGIN API CONNECTION

  async function handleSubmit(event) {

    event.preventDefault();

    if (loading) return;

    const form = new FormData(
      event.currentTarget
    );

    setLoading(true);
    setMessage('');

    try {

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/auth/login`,
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify({

            email: form.get('Email').trim(),

            password: form.get('Password'),

            role: form.get('Role').toLowerCase()

          })
        }
      );

      const data = await response.json();

      if (!response.ok) {

        throw new Error(
          data.message || 'Login failed'
        );

      }

      // ROLE-BASED DASHBOARD REDIRECTION

      const dashboards = {

        freelancer: '/demo/freelancer',

        client: '/demo/client',

        admin: '/demo/admin'

      };

      const role = data.user?.role;

      if (
        !Object.hasOwn(dashboards, role) ||
        typeof data.token !== 'string' ||
        !data.token
      ) {

        throw new Error(
          'Invalid login response'
        );

      }

      // SAVE AUTHENTICATION TOKEN

      sessionStorage.setItem(
        'neuralhire_token',
        data.token
      );

      // OPEN CORRECT DASHBOARD

      navigate(dashboards[role], {
        replace: true
      });

    } catch (error) {

      setMessage(
        error.message ||
        'Unable to connect to server'
      );

    } finally {

      setLoading(false);

    }

  }

  // LOGIN USER INTERFACE

  return (
    <AuthLayout>

      <div className="auth-heading">

        <span className="section-tag">
          WELCOME TO NEURALHIRE
        </span>

        <h1>
          Welcome back<span>.</span>
        </h1>

        <p>
          Sign in to continue your journey.
        </p>

      </div>

      <form
        className="auth-form"
        onSubmit={handleSubmit}
      >

        {/* ACCOUNT TYPE */}

        <label>

          Account Type

          <select
            name="Role"
            disabled={loading}
            required
          >

            <option value="Freelancer">
              Freelancer
            </option>

            <option value="Client">
              Client
            </option>

            <option value="Admin">
              Administrator
            </option>

          </select>

        </label>

        {/* EMAIL ADDRESS */}

        <label>

          Email Address

          <input
            type="email"
            name="Email"
            placeholder="Enter your email"
            autoComplete="email"
            disabled={loading}
            required
          />

        </label>

        {/* PASSWORD */}

        <label>

          Password

          <div className="password-wrapper">

            <input
              type={
                showPassword
                  ? 'text'
                  : 'password'
              }
              name="Password"
              placeholder="Enter your password"
              autoComplete="current-password"
              disabled={loading}
              required
            />

            <button
              type="button"
              className="password-toggle"
              aria-label={
                showPassword
                  ? 'Hide password'
                  : 'Show password'
              }
              onClick={() =>
                setShowPassword(!showPassword)
              }
            >

              {showPassword
                ? <EyeOff size={19} />
                : <Eye size={19} />}

            </button>

          </div>

        </label>

        {/* LOGIN BUTTON */}

        <button
          type="submit"
          className="auth-submit"
          disabled={loading}
        >

          {loading
            ? 'Signing in...'
            : 'Sign In'}

          <ArrowUpRight size={20} />

        </button>

        {/* ERROR MESSAGE */}

        {message && (

          <p
            className="auth-message"
            role="alert"
            style={{ color: '#dc2626' }}
          >

            {message}

          </p>

        )}

      </form>

      {/* REGISTRATION LINK */}

      <p className="auth-switch">

        Don't have an account?

        {' '}

        <Link to="/register">
          Create Account
        </Link>

      </p>

    </AuthLayout>
  );

}

export default Login;
