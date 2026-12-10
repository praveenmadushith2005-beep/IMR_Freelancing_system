import { useState } from 'react';

import {
  Plus,
  Pencil,
  Trash2,
  Save,
  Search
} from 'lucide-react';

import { adminRequest } from './adminApi.js';

const clientFields = [
  ['Full_Name', 'Full Name'],
  ['Organization_Name', 'Organization'],
  ['Contact_Number', 'Contact Number'],
  ['Country', 'Country']
];

const skillFields = [
  ['Skill_Name', 'Skill Name'],
  ['Category', 'Category'],
  ['Description', 'Description']
];

function AdminManagement({
  section,
  workspace,
  refresh
}) {

  const isClient = section === 'clients';

  const rows = isClient
    ? workspace.clients
    : workspace.skillCatalog;

  const fields = isClient
    ? clientFields
    : skillFields;

  const idKey = isClient
    ? 'Client_ID'
    : 'Skill_ID';

  const title = isClient
    ? 'Client Accounts'
    : 'AI Skill Catalog';

  const [search, setSearch] = useState('');

  const [editing, setEditing] = useState(null);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');

  const filtered = rows.filter(item =>

    Object.values(item)
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase())

  );

  // OPEN CREATE FORM

  function createSkill() {

    setError('');

    setEditing({
      Skill_Name: '',
      Category: '',
      Description: ''
    });

  }

  // OPEN EDIT FORM

  function editRecord(item) {

    setError('');

    setEditing({ ...item });

    window.scrollTo(0, 0);

  }

  // HANDLE FORM INPUT

  function change(event) {

    const { name, value } = event.target;

    setEditing(previous => ({
      ...previous,
      [name]: value
    }));

  }

  // SAVE CLIENT OR AI SKILL

  async function saveRecord(event) {

    event.preventDefault();

    if (!editing || saving) return;

    setSaving(true);
    setError('');

    const body = Object.fromEntries(

      fields.map(([key]) => [
        key,
        String(editing[key] ?? '').trim()
      ])

    );

    try {

      const id = editing[idKey];

      let result;

      if (isClient) {

        result = await adminRequest(
          `/clients/${id}`,
          'PUT',
          body
        );

      } else if (id) {

        result = await adminRequest(
          `/skills/${id}`,
          'PUT',
          body
        );

      } else {

        result = await adminRequest(
          '/skills',
          'POST',
          body
        );

      }

      setEditing(null);

      refresh(result.message);

    } catch (err) {

      setError(err.message);

    } finally {

      setSaving(false);

    }

  }

  // DELETE AI SKILL

  async function deleteSkill(id) {

    if (saving || isClient) return;

    const confirmed = window.confirm(
      'Delete this AI skill?'
    );

    if (!confirmed) return;

    setSaving(true);
    setError('');

    try {

      const result = await adminRequest(
        `/skills/${id}`,
        'DELETE'
      );

      refresh(result.message);

    } catch (err) {

      setError(err.message);

    } finally {

      setSaving(false);

    }

  }

  return (

    <>

      {error && (

        <p
          className="fm-message fm-panel"
          role="alert"
          style={{ color: '#dc2626' }}
        >
          {error}
        </p>

      )}

      {/* ADD SKILL BUTTON */}

      {!isClient && (

        <div className="cl-toolbar">

          <span className="dashboard-count">
            {rows.length} AI Skills
          </span>

          <button
            type="button"
            className="fm-primary-btn"
            disabled={saving}
            onClick={createSkill}
          >
            <Plus size={18} />
            Add Skill
          </button>

        </div>

      )}

      {/* CREATE OR EDIT FORM */}

      {editing && (

        <section className="dashboard-panel fm-panel">

          <div className="dashboard-panel-heading">

            <h2>
              {isClient
                ? 'Edit Client'
                : editing.Skill_ID
                  ? 'Edit AI Skill'
                  : 'Create AI Skill'}
            </h2>

          </div>

          <form
            className="fm-form"
            onSubmit={saveRecord}
          >

            <div className="fm-input-grid">

              {fields.map(([name, label]) => (

                <label key={name}>

                  {label}

                  {name === 'Description' ? (

                    <textarea
                      name={name}
                      rows={4}
                      value={editing[name] ?? ''}
                      onChange={change}
                      maxLength={2000}
                      disabled={saving}
                    />

                  ) : (

                    <input
                      name={name}
                      value={editing[name] ?? ''}
                      onChange={change}
                      disabled={saving}
                      required={
                        name !== 'Organization_Name'
                      }
                    />

                  )}

                </label>

              ))}

              {isClient && (

                <label>

                  Email Address

                  <input
                    value={editing.Email ?? ''}
                    readOnly
                  />

                </label>

              )}

            </div>

            <div className="fm-actions">

              <button
                type="button"
                className="fm-secondary-btn"
                disabled={saving}
                onClick={() => setEditing(null)}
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

          </form>

        </section>

      )}

      {/* DATABASE RECORDS TABLE */}

      <section className="dashboard-panel">

        <div className="dashboard-panel-heading">

          <h2>{title}</h2>

          <span className="dashboard-count">
            {filtered.length} Records
          </span>

        </div>

        <div className="ad-search">

          <Search size={20} />

          <input
            type="search"
            placeholder={`Search ${title.toLowerCase()}...`}
            value={search}
            onChange={event =>
              setSearch(event.target.value)
            }
          />

        </div>

        <div className="dashboard-table-wrapper">

          <table className="dashboard-table">

            <thead>

              <tr>

                <th>ID</th>

                {fields.map(([name, label]) => (

                  <th key={name}>{label}</th>

                ))}

                {isClient && <th>Email</th>}

                {isClient && <th>Projects</th>}

                <th>Actions</th>

              </tr>

            </thead>

            <tbody>

              {filtered.map(item => (

                <tr key={item[idKey]}>

                  <td>{item[idKey]}</td>

                  {fields.map(([name]) => (

                    <td key={name}>
                      {item[name] || '—'}
                    </td>

                  ))}

                  {isClient && (

                    <td>{item.Email}</td>

                  )}

                  {isClient && (

                    <td>

                      {workspace.projects.filter(
                        project =>
                          project.Client_ID === item.Client_ID
                      ).length}

                    </td>

                  )}

                  <td className="admin-actions-cell">

  <div className="admin-table-actions">

    <button
      type="button"
      className="admin-action-btn admin-action-edit"
      title="Edit record"
      aria-label="Edit record"
      disabled={saving}
      onClick={() => editRecord(item)}
    >
      <Pencil size={17} strokeWidth={1.8} />
    </button>

    {!isClient && (
      <button
        type="button"
        className="admin-action-btn admin-action-delete"
        title="Delete skill"
        aria-label="Delete skill"
        disabled={saving}
        onClick={() => deleteSkill(item.Skill_ID)}
      >
        <Trash2 size={17} strokeWidth={1.8} />
      </button>
    )}

  </div>

</td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        {!filtered.length && (

          <p className="fm-empty">
            No records found.
          </p>

        )}

      </section>

    </>

  );

}

export default AdminManagement;