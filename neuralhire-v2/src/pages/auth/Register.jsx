
import { useState } from 'react';

import {
  Link,
  useSearchParams
} from 'react-router-dom';

import {
  UserRound,
  BriefcaseBusiness,
  ArrowUpRight,
  Eye,
  EyeOff
} from 'lucide-react';

import { AuthLayout } from './Login.jsx';

function Register() {

  const [searchParams] = useSearchParams();

  const [role, setRole] = useState(
    searchParams.get('role') === 'client'
      ? 'Client'
      : 'Freelancer'
  );

  const [showPassword, setShowPassword] =
    useState(false);

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
const [success, setSuccess] = useState(false);

  function selectRole(selectedRole) {
    setRole(selectedRole);
    setMessage('');
  }


async function handleSubmit(event) {

  event.preventDefault();

  if (loading) return;

  const formElement = event.currentTarget;
  const form = new FormData(formElement);

  setLoading(true);
  setMessage('');
  setSuccess(false);

  const payload = {

    name: form.get('Full_Name').trim(),
    email: form.get('Email').trim(),
    password: form.get('Password'),
    role: role.toLowerCase()

  };

  if (role === 'Client') {

    payload.organizationName =
      form.get('Organization_Name');

    payload.contactNumber =
      form.get('Contact_Number');

    payload.country =
      form.get('Country');

  } else {

    payload.bio = form.get('Bio');

    payload.hourlyRate = Number(
      form.get('Hourly_Rate')
    );

    payload.experienceYears = Number(
      form.get('Experience_Years')
    );

  }

  try {

    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/auth/register`,
      {

        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify(payload)

      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || 'Registration failed'
      );
    }

    setSuccess(true);
    setMessage(data.message);

    formElement.reset();

  } catch (error) {

    setMessage(
      error.message || 'Unable to connect to server'
    );

  } finally {

    setLoading(false);

  }

}


  return (
    <AuthLayout>

      <div className="auth-heading">

        <span className="section-tag">
          JOIN THE FUTURE
        </span>

        <h1>Create your account<span>.</span></h1>

        <p>
          Choose how you want to use NeuralHire.
        </p>

      </div>

      <div className="role-grid">

        <button
          type="button"
          className={
            role === 'Client'
              ? 'role-card selected'
              : 'role-card'
          }
          onClick={() => selectRole('Client')}
          aria-pressed={role === 'Client'}
        >
          <BriefcaseBusiness size={28} />
          <strong>Client</strong>
          <small>I want to hire talent</small>
        </button>

        <button
          type="button"
          className={
            role === 'Freelancer'
              ? 'role-card selected'
              : 'role-card'
          }
          onClick={() => selectRole('Freelancer')}
          aria-pressed={role === 'Freelancer'}
        >
          <UserRound size={28} />
          <strong>Freelancer</strong>
          <small>I want to find work</small>
        </button>

      </div>

      <form
        className="auth-form"
        onSubmit={handleSubmit}
      >

        <label>
          Full Name

          <input
            type="text"
            name="Full_Name"
            placeholder="Enter your full name"
            autoComplete="name"
            required
          />
        </label>

        <label>
          Email Address

          <input
            type="email"
            name="Email"
            placeholder="Enter your email"
            autoComplete="email"
            required
          />
        </label>

        <label>
          Password

          <div className="password-wrapper">

            <input
              type={showPassword ? 'text' : 'password'}
              name="Password"
              placeholder="Minimum 12 characters"
              autoComplete="new-password"
              minLength={12}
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

        {role === 'Client' && (
          <>

            <label>
              Organization Name

              <input
                type="text"
                name="Organization_Name"
                placeholder="Company or organization"
                autoComplete="organization"
              />
            </label>

            <label>
              Contact Number

              <input
                type="tel"
                name="Contact_Number"
                placeholder="Enter phone number"
                autoComplete="tel"
                required
              />
            </label>

            <label>
              Country

              <input
                type="text"
                name="Country"
                placeholder="Enter your country"
                autoComplete="country-name"
                required
              />
            </label>

          </>
        )}

        {role === 'Freelancer' && (
          <>

            <label>
              Bio

              <textarea
                name="Bio"
                placeholder="Tell us about your AI expertise"
                rows={4}
              />
            </label>

            <div className="auth-input-grid">

              <label>
                Hourly Rate (USD)

                <input
                  type="number"
                  name="Hourly_Rate"
                  placeholder="25"
                  min="0"
                  step="0.01"
                  required
                />
              </label>

              <label>
                Experience Years

                <input
                  type="number"
                  name="Experience_Years"
                  placeholder="2"
                  min="0"
                  step="1"
                  required
                />
              </label>

            </div>

          </>
        )}

        <button
  type="submit"
  className="auth-submit"
  disabled={loading}
>
  {loading
    ? 'Creating Account...'
    : `Create ${role} Account`}

  <ArrowUpRight size={20} />
</button>

        {message && (
  <p
    className="auth-message"
    role={success ? 'status' : 'alert'}
    style={{
      color: success ? '#15803d' : '#dc2626'
    }}
  >
    {message}
  </p>
)}

      </form>

      <p className="auth-switch">
        Already have an account?
        {' '}
        <Link to="/login">
          Sign In
        </Link>
      </p>

    </AuthLayout>
  );
}

export default Register;
