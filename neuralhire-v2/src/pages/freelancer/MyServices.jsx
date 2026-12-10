
import { useState, useEffect, useCallback } from 'react';

import {
  Plus,
  Pencil,
  Trash2,
  Layers,
  Clock,
  Save,
  X
} from 'lucide-react';

import DashboardLayout from '../../layouts/DashboardLayout.jsx';

const API_URL = import.meta.env.VITE_API_URL;

const emptyForm = {
  Service_Title: '',
  Description: '',
  Skill_ID: '',
  Base_Price: '',
  Delivery_Days: ''
};

// FORMAT SERVICE PRICE

const money = amount =>
  Number(amount).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD'
  });

// API REQUEST HELPER

async function serviceRequest(
  token,
  path = '',
  method = 'GET',
  body,
  signal
) {

  const response = await fetch(
    `${API_URL}/freelancer/services${path}`,
    {
      method,

      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },

      body: body === undefined
        ? undefined
        : JSON.stringify(body),

      signal
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || 'Service request failed'
    );
  }

  return data;

}

// MAIN COMPONENT

function MyServices() {

  const token = sessionStorage.getItem(
    'neuralhire_token'
  );

  const [myServices, setMyServices] = useState([]);
  const [skills, setSkills] = useState([]);

  const [form, setForm] =
    useState({ ...emptyForm });

  const [formOpen, setFormOpen] =
    useState(false);

  const [editingId, setEditingId] =
    useState(null);

  const [message, setMessage] =
    useState('');

  const [error, setError] =
    useState('');

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [ready, setReady] =
    useState(false);

  // LOAD ACTUAL DATABASE SERVICES

  const loadServices = useCallback(
    async (signal) => {

      const data = await serviceRequest(
        token,
        '',
        'GET',
        undefined,
        signal
      );

      if (
        !Array.isArray(data.myServices) ||
        !Array.isArray(data.skillCatalog)
      ) {
        throw new Error('Invalid services response');
      }

      if (signal?.aborted) return;

      setMyServices(data.myServices);
      setSkills(data.skillCatalog);
      setReady(true);

    },
    [token]
  );

  // INITIAL PAGE LOAD

  useEffect(() => {

    const controller = new AbortController();

    async function initializeServices() {

      try {

        setLoading(true);
        setReady(false);
        setError('');
        setMessage('');

        await loadServices(controller.signal);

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

    initializeServices();

    return () => controller.abort();

  }, [loadServices]);

  // HANDLE FORM INPUTS

  function handleChange(event) {

    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));

    setError('');
    setMessage('');

  }

  // OPEN CREATE FORM

  function openCreateForm() {

    if (saving || !ready) return;

    setForm({ ...emptyForm });
    setEditingId(null);
    setMessage('');
    setError('');
    setFormOpen(true);

  }

  // CLOSE FORM

  function closeForm() {

    setFormOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });

  }

  // SAVE DATABASE CHANGES

  async function saveServiceChange(
    path,
    method,
    body
  ) {

    if (saving || !ready) return false;

    setSaving(true);
    setMessage('');
    setError('');

    try {

      const data = await serviceRequest(
        token,
        path,
        method,
        body
      );

      setMessage(
        data.message || 'Service saved successfully'
      );

      // RELOAD UPDATED DATABASE RECORDS

      try {

        await loadServices();

      } catch (reloadError) {

        setReady(false);

        setError(
          'Change saved, but the services list could not be refreshed. Please reload the page.'
        );

      }

      return true;

    } catch (err) {

      setError(err.message);

      return false;

    } finally {

      setSaving(false);

    }

  }

  // CREATE OR UPDATE SERVICE

  async function handleSubmit(event) {

    event.preventDefault();

    if (saving || !ready) return;

    setError('');
    setMessage('');

    const title = form.Service_Title.trim();
    const description = form.Description.trim();
    const skillId = Number(form.Skill_ID);
    const price = Number(form.Base_Price);
    const days = Number(form.Delivery_Days);

    // VALIDATE SERVICE DETAILS

    if (
      !title ||
      title.length > 150 ||
      !description ||
      description.length > 2000 ||

      !skills.some(
        skill => Number(skill.Skill_ID) === skillId
      ) ||

      String(form.Base_Price).trim() === '' ||
      !Number.isFinite(price) ||
      price <= 0 ||
      price > 99999.99 ||

      Math.abs(
        price * 100 - Math.round(price * 100)
      ) >= 0.000001 ||

      !Number.isInteger(days) ||
      days < 1 ||
      days > 365
    ) {

      setError('Please enter valid service details.');

      return;

    }

    const serviceData = {

      Skill_ID: skillId,

      Service_Title: title,

      Description: description,

      Base_Price: price,

      Delivery_Days: days

    };

    let success;

    if (editingId !== null) {

      // UPDATE EXISTING SERVICE

      success = await saveServiceChange(
        `/${editingId}`,
        'PUT',
        serviceData
      );

    } else {

      // PUBLISH NEW SERVICE

      success = await saveServiceChange(
        '',
        'POST',
        serviceData
      );

    }

    if (success) {
      closeForm();
    }

  }

  // OPEN EDIT FORM

  function editService(service) {

    if (saving || !ready) return;

    setForm({

      Service_Title: service.Service_Title,

      Description: service.Description || '',

      Skill_ID: String(service.Skill_ID),

      Base_Price: String(service.Base_Price),

      Delivery_Days: String(service.Delivery_Days)

    });

    setEditingId(service.Service_ID);
    setMessage('');
    setError('');
    setFormOpen(true);

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });

  }

  // DELETE SERVICE

  async function deleteService(serviceId) {

    if (saving || !ready) return;

    const confirmed = window.confirm(
      'Are you sure you want to delete this service?'
    );

    if (!confirmed) return;

    const success = await saveServiceChange(

      `/${serviceId}`,

      'DELETE'

    );

    if (success && editingId === serviceId) {

      closeForm();

    }

  }

  // LOADING STATE

  if (loading) {

    return (
      <DashboardLayout>

        <section className="dashboard-panel">

          <p>Loading your AI services...</p>

        </section>

      </DashboardLayout>
    );

  }

  // ERROR STATE

  if (!ready) {

    return (
      <DashboardLayout>

        <section className="dashboard-panel">

          {message && (
            <p
              role="status"
              style={{ color: '#15803d' }}
            >
              {message}
            </p>
          )}

          <p
            role="alert"
            style={{ color: '#dc2626' }}
          >
            {error || 'Unable to load services'}
          </p>

          <button
            type="button"
            className="fm-primary-btn"
            onClick={() => window.location.reload()}
          >
            Reload Page
          </button>

        </section>

      </DashboardLayout>
    );

  }

  // MAIN USER INTERFACE

  return (
    <DashboardLayout>

      {/* PAGE HEADING */}

      <div className="fm-service-heading">

        <div className="fm-heading">

          <h1>My Services</h1>

          <p>
            Create and manage your professional
            AI services.
          </p>

        </div>

        <button
          type="button"
          className="fm-primary-btn"
          onClick={openCreateForm}
          disabled={saving}
        >

          <Plus size={20} />

          Add Service

        </button>

      </div>

      {/* SUCCESS MESSAGE */}

      {message && (

        <p
          className="fm-message fm-panel"
          role="status"
          style={{ color: '#15803d' }}
        >

          {message}

        </p>

      )}

      {/* ERROR MESSAGE */}

      {error && (

        <p
          className="fm-message fm-panel"
          role="alert"
          style={{ color: '#dc2626' }}
        >

          {error}

        </p>

      )}

      {/* CREATE AND EDIT FORM */}

      {formOpen && (

        <section className="dashboard-panel fm-panel">

          <div className="dashboard-panel-heading">

            <div>

              <h2>
                {editingId !== null
                  ? 'Edit Service'
                  : 'Create New Service'}
              </h2>

              <p>
                Enter your AI service information.
              </p>

            </div>

            <button
              type="button"
              className="fm-edit-btn"
              onClick={closeForm}
              aria-label="Close form"
              disabled={saving}
            >

              <X size={20} />

            </button>

          </div>

          <form
            className="fm-form"
            onSubmit={handleSubmit}
          >

            <label>

              Service Title

              <input
                type="text"
                name="Service_Title"
                value={form.Service_Title}
                onChange={handleChange}
                placeholder="e.g. AI Chatbot Development"
                maxLength={150}
                disabled={saving}
                required
              />

            </label>

            <label>

              AI Skill

              <select
                name="Skill_ID"
                value={form.Skill_ID}
                onChange={handleChange}
                disabled={saving}
                required
              >

                <option value="">
                  Select an AI skill
                </option>

                {skills.map(skill => (

                  <option
                    key={skill.Skill_ID}
                    value={skill.Skill_ID}
                  >

                    {skill.Skill_Name}

                  </option>

                ))}

              </select>

            </label>

            <label>

              Service Description

              <textarea
                name="Description"
                value={form.Description}
                onChange={handleChange}
                placeholder="Describe the service you offer"
                rows={5}
                maxLength={2000}
                disabled={saving}
                required
              />

            </label>

            <div className="fm-input-grid">

              <label>

                Base Price (USD)

                <input
                  type="number"
                  name="Base_Price"
                  value={form.Base_Price}
                  onChange={handleChange}
                  placeholder="350"
                  min="0.01"
                  max="99999.99"
                  step="0.01"
                  disabled={saving}
                  required
                />

              </label>

              <label>

                Delivery Days

                <input
                  type="number"
                  name="Delivery_Days"
                  value={form.Delivery_Days}
                  onChange={handleChange}
                  placeholder="7"
                  min="1"
                  max="365"
                  step="1"
                  disabled={saving}
                  required
                />

              </label>

            </div>

            {/* FORM ACTIONS */}

            <div className="fm-actions">

              <button
                type="button"
                className="fm-secondary-btn"
                onClick={closeForm}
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
                  ? 'Saving...'
                  : editingId !== null
                    ? 'Save Changes'
                    : 'Publish Service'}

              </button>

            </div>

          </form>

        </section>

      )}

      {/* SERVICES LIST */}

      <section className="dashboard-panel">

        <div className="dashboard-panel-heading">

          <div>

            <h2>Your AI Services</h2>

            <p>View and manage your services.</p>

          </div>

          <span className="dashboard-count">

            {myServices.length} Services

          </span>

        </div>

        <div className="fm-services-grid">

          {myServices.map(service => {

            const skill = skills.find(
              item =>
                Number(item.Skill_ID) ===
                Number(service.Skill_ID)
            );

            return (

              <article
                className="fm-service-card"
                key={service.Service_ID}
              >

                <div className="fm-service-top">

                  <div className="fm-skill-icon">

                    <Layers size={25} />

                  </div>

                  <div className="fm-service-actions">

                    {/* EDIT BUTTON */}

                    <button
                      type="button"
                      className="fm-edit-btn"
                      onClick={() => editService(service)}
                      aria-label={`Edit ${service.Service_Title}`}
                      disabled={saving}
                    >

                      <Pencil size={18} />

                    </button>

                    {/* DELETE BUTTON */}

                    <button
                      type="button"
                      className="fm-delete-btn"
                      onClick={() =>
                        deleteService(service.Service_ID)
                      }
                      aria-label={`Delete ${service.Service_Title}`}
                      disabled={saving}
                    >

                      <Trash2 size={18} />

                    </button>

                  </div>

                </div>

                <h3>{service.Service_Title}</h3>

                <div className="fm-service-category">

                  <span className="fm-status">

                    {service.Skill_Name ||
                      skill?.Skill_Name ||
                      'Unknown Skill'}

                  </span>

                </div>

                <p className="fm-service-description">

                  {service.Description}

                </p>

                <div className="fm-service-bottom">

                  <div>

                    <small>Starting Price</small>

                    <h2>

                      {money(service.Base_Price)}

                    </h2>

                  </div>

                  <div className="fm-delivery">

                    <Clock size={17} />

                    {service.Delivery_Days} days

                  </div>

                </div>

              </article>

            );

          })}

        </div>

        {/* EMPTY STATE */}

        {myServices.length === 0 && (

          <div className="fm-empty">

            No services available.
            Create your first AI service.

          </div>

        )}

      </section>

      <p className="dashboard-demo-notice">

        Your services are connected to the database.
        Published services are available in the Marketplace.

      </p>

    </DashboardLayout>
  );

}

export default MyServices;
