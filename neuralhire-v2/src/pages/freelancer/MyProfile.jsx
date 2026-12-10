
import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';

import {
  Save,
  UserRound
} from 'lucide-react';

import DashboardLayout from '../../layouts/DashboardLayout.jsx';

const API_URL = import.meta.env.VITE_API_URL;

function MyProfile() {

  const { updateUserName } = useOutletContext() || {};

  const token = sessionStorage.getItem(
    'neuralhire_token'
  );

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // PREPARE PROFILE FORM

  function prepareForm(data) {

    return {
      Full_Name: data.Full_Name || '',
      Email: data.Email || '',
      Bio: data.Bio || '',
      Hourly_Rate: data.Hourly_Rate ?? '',
      Experience_Years: data.Experience_Years ?? ''
    };

  }

  // LOAD ACTUAL DATABASE PROFILE

  useEffect(() => {

    const controller = new AbortController();

    async function loadProfile() {

      try {

        setLoading(true);
        setError('');

        const response = await fetch(
          `${API_URL}/freelancer/profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            },
            signal: controller.signal
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || 'Unable to load profile'
          );
        }

        if (!data.profile) {
          throw new Error('Invalid profile response');
        }

        setProfile(data.profile);
        setForm(prepareForm(data.profile));

      } catch (err) {

        if (err.name !== 'AbortError') {
          setError(err.message);
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    }

    loadProfile();

    return () => controller.abort();

  }, [token]);

  // HANDLE INPUT CHANGES

  function handleChange(event) {

    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));

    setMessage('');
    setError('');

  }

  // SAVE PROFILE TO DATABASE

  async function handleSubmit(event) {

    event.preventDefault();

    if (saving || !form) return;

    setMessage('');
    setError('');

    if (
      !form.Full_Name.trim() ||
      form.Full_Name.trim().length > 100
    ) {

      setError('Please enter a valid full name.');
      return;

    }

    const hourlyRate = Number(form.Hourly_Rate);
    const experienceYears = Number(
      form.Experience_Years
    );

    if (
      String(form.Hourly_Rate).trim() === '' ||
      !Number.isFinite(hourlyRate) ||
      hourlyRate < 0 ||
      hourlyRate > 99999.99
    ) {

      setError('Please enter a valid hourly rate.');
      return;

    }

    if (
      String(form.Experience_Years).trim() === '' ||
      !Number.isInteger(experienceYears) ||
      experienceYears < 0 ||
      experienceYears > 100
    ) {

      setError('Please enter valid experience years.');
      return;

    }

    if (form.Bio.length > 2000) {

      setError('Bio cannot exceed 2000 characters.');
      return;

    }

    setSaving(true);

    try {

      const response = await fetch(
        `${API_URL}/freelancer/profile`,
        {

          method: 'PUT',

          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },

          body: JSON.stringify({

            Full_Name: form.Full_Name.trim(),

            Bio: form.Bio.trim(),

            Hourly_Rate: hourlyRate,

            Experience_Years: experienceYears

          })

        }
      );

      const data = await response.json();

      if (!response.ok) {

        throw new Error(
          data.message || 'Profile update failed'
        );

      }

      if (!data.profile) {
        throw new Error('Invalid profile response');
      }

      // UPDATE PROFILE AFTER SUCCESSFUL SAVE

      setProfile(data.profile);
      setForm(prepareForm(data.profile));

      // UPDATE SIDEBAR USERNAME

      updateUserName?.(data.profile.Full_Name);

      setMessage('Profile updated successfully.');

    } catch (err) {

      setError(err.message);

    } finally {

      setSaving(false);

    }

  }

  // RESET UNSAVED CHANGES

  function handleReset() {

    setForm(prepareForm(profile));

    setMessage('');
    setError('');

  }

  // LOADING STATE

  if (loading) {

    return (
      <DashboardLayout>

        <section className="dashboard-panel">

          <p>Loading your profile...</p>

        </section>

      </DashboardLayout>
    );

  }

  // PROFILE LOADING ERROR

  if (!profile || !form) {

    return (
      <DashboardLayout>

        <section className="dashboard-panel">

          <p
            role="alert"
            style={{ color: '#dc2626' }}
          >
            {error || 'Unable to load profile'}
          </p>

          <button
            type="button"
            className="fm-primary-btn"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>

        </section>

      </DashboardLayout>
    );

  }

  // PROFILE INITIALS

  const initials = profile.Full_Name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(name => name.charAt(0))
    .join('')
    .toUpperCase();

  // PROFILE USER INTERFACE

  return (
    <DashboardLayout>

      <div className="fm-heading">

        <h1>My Profile</h1>

        <p>Manage your professional information.</p>

      </div>

      <section className="dashboard-panel">

        {/* PROFILE HEADER */}

        <div className="fm-profile-header">

          <div className="fm-avatar">

            {initials}

          </div>

          <div>

            <h2>{profile.Full_Name}</h2>

            <p>AI Freelancer</p>

            <span className="fm-status">

              {profile.Profile_Status}

            </span>

          </div>

        </div>

        {/* PROFILE FORM */}

        <form
          className="fm-form"
          onSubmit={handleSubmit}
        >

          <h3 className="fm-form-title">

            <UserRound size={20} />

            Personal Information

          </h3>

          <div className="fm-input-grid">

            <label>

              Full Name

              <input
                type="text"
                name="Full_Name"
                value={form.Full_Name}
                onChange={handleChange}
                maxLength={100}
                disabled={saving}
                required
              />

            </label>

            <label>

              Email Address

              <input
                type="email"
                name="Email"
                value={form.Email}
                readOnly
              />

              <small>
                Email cannot be changed here.
              </small>

            </label>

            <label>

              Hourly Rate (USD)

              <input
                type="number"
                name="Hourly_Rate"
                value={form.Hourly_Rate}
                onChange={handleChange}
                min="0"
                max="99999.99"
                step="0.01"
                disabled={saving}
                required
              />

            </label>

            <label>

              Experience Years

              <input
                type="number"
                name="Experience_Years"
                value={form.Experience_Years}
                onChange={handleChange}
                min="0"
                max="100"
                step="1"
                disabled={saving}
                required
              />

            </label>

          </div>

          {/* PROFESSIONAL BIO */}

          <label>

            Professional Bio

            <textarea
              name="Bio"
              value={form.Bio}
              onChange={handleChange}
              rows={6}
              maxLength={2000}
              disabled={saving}
              placeholder="Tell clients about your expertise"
            />

          </label>

          {/* ACTION BUTTONS */}

          <div className="fm-actions">

            <button
              type="button"
              className="fm-secondary-btn"
              onClick={handleReset}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="fm-primary-btn"
              disabled={saving}
            >

              <Save size={18} />

              {saving
                ? 'Saving Changes...'
                : 'Save Changes'}

            </button>

          </div>

          {/* SUCCESS MESSAGE */}

          {message && (

            <p
              className="fm-message"
              role="status"
              style={{ color: '#15803d' }}
            >

              {message}

            </p>

          )}

          {/* ERROR MESSAGE */}

          {error && (

            <p
              className="fm-message"
              role="alert"
              style={{ color: '#dc2626' }}
            >

              {error}

            </p>

          )}

        </form>

      </section>

    </DashboardLayout>
  );

}

export default MyProfile;
