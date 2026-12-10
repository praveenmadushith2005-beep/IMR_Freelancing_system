import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Save, UserRound } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL;

function prepareForm(profile) {
  return {
    Full_Name: profile.Full_Name || '',
    Organization_Name: profile.Organization_Name || '',
    Email: profile.Email || '',
    Contact_Number: profile.Contact_Number || '',
    Country: profile.Country || ''
  };
}

function ClientProfile() {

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

  const [retry, setRetry] = useState(0);

  // LOAD CLIENT PROFILE

  useEffect(() => {

    const controller = new AbortController();

    async function loadProfile() {

      try {

        setLoading(true);
        setError('');

        const response = await fetch(
          `${API_URL}/client/profile`,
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

  }, [token, retry]);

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

  // UPDATE CLIENT PROFILE

  async function handleSubmit(event) {

    event.preventDefault();

    if (saving || !form) return;

    setMessage('');
    setError('');

    const body = {

      Full_Name: form.Full_Name.trim(),

      Organization_Name:
        form.Organization_Name.trim(),

      Contact_Number:
        form.Contact_Number.trim(),

      Country: form.Country.trim()

    };

    // VALIDATION

    if (
      !body.Full_Name ||
      body.Full_Name.length > 100 ||

      body.Organization_Name.length > 150 ||

      !body.Contact_Number ||
      body.Contact_Number.length > 20 ||

      !body.Country ||
      body.Country.length > 100
    ) {

      setError('Please enter valid profile details.');
      return;

    }

    try {

      setSaving(true);

      const response = await fetch(
        `${API_URL}/client/profile`,
        {
          method: 'PUT',

          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },

          body: JSON.stringify(body)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to update profile'
        );
      }

      if (!data.profile) {
        throw new Error('Invalid profile response');
      }

      setProfile(data.profile);
      setForm(prepareForm(data.profile));

      updateUserName?.(data.profile.Full_Name);

      setMessage(
        data.message || 'Profile updated successfully'
      );

    } catch (err) {

      setError(err.message);

    } finally {

      setSaving(false);

    }

  }

  // RESET FORM

  function resetForm() {

    if (!profile || saving) return;

    setForm(prepareForm(profile));

    setMessage('');
    setError('');

  }

  // LOADING STATE

  if (loading) {

    return (
      <section className="dashboard-panel">
        <p>Loading your profile...</p>
      </section>
    );

  }

  // ERROR STATE

  if (!profile || !form) {

    return (
      <section className="dashboard-panel">

        <p role="alert">
          {error || 'Client profile not found'}
        </p>

        <button
          type="button"
          className="fm-primary-btn"
          onClick={() => setRetry(previous => previous + 1)}
        >
          Retry
        </button>

      </section>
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

  // USER INTERFACE

  return (

    <section className="dashboard-panel">

      <div className="fm-profile-header">

        <div className="fm-avatar">
          {initials}
        </div>

        <div>

          <h2>{profile.Full_Name}</h2>

          <p>{profile.Organization_Name}</p>

          <span className="fm-status">
            Client Account
          </span>

        </div>

      </div>

      <form
        className="fm-form"
        onSubmit={handleSubmit}
      >

        <h3 className="fm-form-title">
          <UserRound size={20} />
          Personal Information
        </h3>

        <div className="fm-input-grid">

          {[
            ['Full_Name', 'Full Name', 'text', 100],
            ['Organization_Name', 'Organization', 'text', 150],
            ['Email', 'Email Address', 'email', 255],
            ['Contact_Number', 'Contact Number', 'tel', 20],
            ['Country', 'Country', 'text', 100]
          ].map(([name, label, type, maxLength]) => (

            <label key={name}>

              {label}

              <input
                name={name}
                type={type}
                value={form[name]}
                onChange={handleChange}
                maxLength={maxLength}
                readOnly={name === 'Email'}
                disabled={saving}
                required={name !== 'Organization_Name'}
              />

              {name === 'Email' && (
                <small>
                  Email address cannot be changed.
                </small>
              )}

            </label>

          ))}

        </div>

        <div className="fm-actions">

          <button
            type="button"
            className="fm-secondary-btn"
            onClick={resetForm}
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

            {saving ? 'Saving...' : 'Save Changes'}

          </button>

        </div>

        {message && (

          <p
            className="fm-message"
            role="status"
            style={{ color: '#15803d' }}
          >
            {message}
          </p>

        )}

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

  );

}

export default ClientProfile;