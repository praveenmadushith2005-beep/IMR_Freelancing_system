
import { useState, useEffect } from 'react';

import {
  Plus,
  BrainCircuit,
  Trash2
} from 'lucide-react';

import DashboardLayout from '../../layouts/DashboardLayout.jsx';

const API_URL = import.meta.env.VITE_API_URL;

const levels = [
  'Beginner',
  'Intermediate',
  'Advanced',
  'Expert'
];

// API REQUEST HELPER

async function skillsRequest(
  token,
  path = '',
  method = 'GET',
  body,
  signal
) {

  const response = await fetch(
    `${API_URL}/freelancer/skills${path}`,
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
      data.message || 'Skills request failed'
    );

  }

  return data;
}

// MAIN COMPONENT

function MySkills() {

  const token = sessionStorage.getItem(
    'neuralhire_token'
  );

  const [skills, setSkills] = useState([]);
  const [mySkills, setMySkills] = useState([]);

  const [selectedSkill, setSelectedSkill] =
    useState('');

  const [level, setLevel] =
    useState('Beginner');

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

  // LOAD ACTUAL SKILL RECORDS

  async function loadSkills(signal) {

    const data = await skillsRequest(
      token,
      '',
      'GET',
      undefined,
      signal
    );

    if (
      !Array.isArray(data.skillCatalog) ||
      !Array.isArray(data.mySkills)
    ) {

      throw new Error('Invalid skills response');

    }

    if (signal?.aborted) return;

    setSkills(data.skillCatalog);
    setMySkills(data.mySkills);
    setReady(true);

  }

  // INITIAL PAGE LOAD

  useEffect(() => {

    const controller = new AbortController();

    async function initializeSkills() {

      try {

        setLoading(true);
        setReady(false);
        setError('');
        setMessage('');

        await loadSkills(controller.signal);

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

    initializeSkills();

    return () => controller.abort();

  }, [token]);

  // FILTER AVAILABLE SKILLS

  const availableSkills = skills.filter(skill =>

    !mySkills.some(item =>
      Number(item.Skill_ID) ===
      Number(skill.Skill_ID)
    )

  );

  // SHARED DATABASE MUTATION FUNCTION

  async function saveSkillChange(
    path,
    method,
    body
  ) {

    if (saving || !ready) return false;

    setSaving(true);
    setMessage('');
    setError('');

    try {

      const data = await skillsRequest(
        token,
        path,
        method,
        body
      );

      setMessage(
        data.message || 'Skill saved successfully'
      );

      // RELOAD LATEST DATABASE DATA

      try {

        await loadSkills();

      } catch (reloadError) {

        setReady(false);

        setError(
          'Change saved, but the skills list could not be refreshed. Please reload the page.'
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

  // ADD SKILL

  async function addSkill(event) {

    event.preventDefault();

    if (saving || !ready) return;

    const skillId = Number(selectedSkill);

    const validSkill = availableSkills.some(

      skill =>
        Number(skill.Skill_ID) === skillId

    );

    if (!validSkill) {

      setMessage('');
      setError('Please select an available skill.');

      return;

    }

    if (!levels.includes(level)) {

      setError('Invalid proficiency level.');

      return;

    }

    const success = await saveSkillChange(

      '',

      'POST',

      {
        Skill_ID: skillId,
        Proficiency_Level: level
      }

    );

    if (success) {

      setSelectedSkill('');
      setLevel('Beginner');

    }

  }

  // UPDATE PROFICIENCY LEVEL

  async function updateSkill(
    skillId,
    newLevel
  ) {

    if (!levels.includes(newLevel)) {

      setError('Invalid proficiency level.');

      return;

    }

    await saveSkillChange(

      `/${skillId}`,

      'PUT',

      {
        Proficiency_Level: newLevel
      }

    );

  }

  // REMOVE SKILL

  async function removeSkill(
    skillId,
    skillName
  ) {

    if (saving || !ready) return;

    const confirmed = window.confirm(

      `Are you sure you want to remove ${skillName}?`

    );

    if (!confirmed) return;

    await saveSkillChange(

      `/${skillId}`,

      'DELETE'

    );

  }

  // LOADING STATE

  if (loading) {

    return (
      <DashboardLayout>

        <section className="dashboard-panel">

          <p>Loading your AI skills...</p>

        </section>

      </DashboardLayout>
    );

  }

  // LOAD ERROR STATE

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

            {error || 'Unable to load skills'}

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

      <div className="fm-heading">

        <h1>My AI Skills</h1>

        <p>
          Manage your AI expertise and proficiency levels.
        </p>

      </div>

      {/* ADD NEW SKILL */}

      <section className="dashboard-panel fm-panel">

        <div className="dashboard-panel-heading">

          <div>

            <h2>Add New Skill</h2>

            <p>
              Select a skill from the available AI categories.
            </p>

          </div>

        </div>

        <form
          className="fm-form"
          onSubmit={addSkill}
        >

          <div className="fm-input-grid">

            <label>

              AI Skill

              <select

                value={selectedSkill}

                onChange={event =>
                  setSelectedSkill(event.target.value)
                }

                disabled={
                  saving ||
                  availableSkills.length === 0
                }

                required
              >

                <option value="">

                  Select a skill

                </option>

                {availableSkills.map(skill => (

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

              Proficiency Level

              <select

                value={level}

                onChange={event =>
                  setLevel(event.target.value)
                }

                disabled={saving}
              >

                {levels.map(item => (

                  <option
                    key={item}
                    value={item}
                  >

                    {item}

                  </option>

                ))}

              </select>

            </label>

          </div>

          <div className="fm-actions">

            <button

              type="submit"

              className="fm-primary-btn"

              disabled={
                saving ||
                !selectedSkill ||
                availableSkills.length === 0
              }

            >

              <Plus size={18} />

              {saving ? 'Please wait...' : 'Add Skill'}

            </button>

          </div>

        </form>

        {availableSkills.length === 0 && (

          <p className="fm-empty">

            No additional skills are available.

          </p>

        )}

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

      </section>

      {/* MY EXISTING SKILLS */}

      <section className="dashboard-panel">

        <div className="dashboard-panel-heading">

          <div>

            <h2>My Skills</h2>

            <p>
              Update your existing AI skills.
            </p>

          </div>

          <span className="dashboard-count">

            {mySkills.length} Skills

          </span>

        </div>

        <div className="fm-skills-list">

          {mySkills.map(item => {

            const skillName =
              item.Skill_Name || 'Unknown Skill';

            return (

              <article

                className="fm-skill-card"

                key={`${item.Freelancer_ID}-${item.Skill_ID}`}

              >

                <div className="fm-skill-icon">

                  <BrainCircuit size={24} />

                </div>

                <div className="fm-skill-info">

                  <h3>{skillName}</h3>

                  <p>{item.Category}</p>

                </div>

                {/* CHANGE PROFICIENCY */}

                <select

                  className="fm-level-select"

                  value={item.Proficiency_Level}

                  aria-label={`Proficiency for ${skillName}`}

                  disabled={saving}

                  onChange={event =>
                    updateSkill(
                      item.Skill_ID,
                      event.target.value
                    )
                  }

                >

                  {levels.map(levelItem => (

                    <option
                      key={levelItem}
                      value={levelItem}
                    >

                      {levelItem}

                    </option>

                  ))}

                </select>

                {/* DELETE SKILL */}

                <button

                  type="button"

                  className="fm-delete-btn"

                  aria-label={`Remove ${skillName}`}

                  disabled={saving}

                  onClick={() =>
                    removeSkill(
                      item.Skill_ID,
                      skillName
                    )
                  }

                >

                  <Trash2 size={19} />

                </button>

              </article>

            );

          })}

        </div>

        {/* EMPTY STATE */}

        {mySkills.length === 0 && (

          <p className="fm-empty">

            No skills added. Add your first AI skill above.

          </p>

        )}

      </section>

    </DashboardLayout>
  );

}

export default MySkills;
