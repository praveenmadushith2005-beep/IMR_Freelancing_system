
import { useState, useEffect } from 'react';

import {
  Search,
  BriefcaseBusiness,
  CalendarDays,
  ArrowUpRight,
  Send,
  X
} from 'lucide-react';

import DashboardLayout from '../../layouts/DashboardLayout.jsx';

const API_URL = import.meta.env.VITE_API_URL;

async function apiRequest(token, path, method = 'GET', body, signal) {
  const response = await fetch(`${API_URL}/freelancer${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Request failed');
  return data;
}


const emptyForm = {
  Cover_Letter: '',
  Bid_Amount: '',
  Estimated_Days: ''
};

function BrowseProjects() {

  const token = sessionStorage.getItem('neuralhire_token');
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [myProposals, setMyProposals] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setReady(false);
      setError('');
      try {
        const data = await apiRequest(token, '/projects', 'GET', undefined, controller.signal);
        if (!Array.isArray(data.projects) || !Array.isArray(data.skillCatalog) || !Array.isArray(data.myProposals)) {
          throw new Error('Invalid projects response');
        }
        if (controller.signal.aborted) return;
        setProjects(data.projects);
        setSkills(data.skillCatalog.map(skill => ({ ...skill, Skill_ID: Number(skill.Skill_ID) })));
        setMyProposals(data.myProposals);
        setReady(true);
      } catch (err) {
        if (!controller.signal.aborted) setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [token, revision]);

  function refreshData() {
    setReady(false);
    setLoading(true);
    setRevision(value => value + 1);
  }

  const [search, setSearch] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [selectedProject, setSelectedProject] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [message, setMessage] = useState('');

  const filteredProjects = projects.filter(project => {

    const keyword = search.trim().toLowerCase();

    const matchesSearch =
      project.Title.toLowerCase().includes(keyword) ||
      project.Description.toLowerCase().includes(keyword);

    const matchesSkill =
      skillFilter === '' ||
      project.Required_Skill_IDs.includes(Number(skillFilter));

    return matchesSearch && matchesSkill;

  });

  function findProposal(projectId) {

    return myProposals.find(
      proposal =>
        Number(proposal.Project_ID) === Number(projectId)
    );

  }

  function openProposalForm(project) {

    if (saving || !ready) return;
    setError('');
    setSelectedProject(project);

    setForm({
      ...emptyForm,
      Bid_Amount: String(project.Budget)
    });

    setMessage('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });

  }

  function handleChange(event) {

    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));

  }

  async function submitProposal(event) {
    event.preventDefault();
    if (saving || !ready || !selectedProject) return;
    setError('');
    setMessage('');
    const bid = Number(form.Bid_Amount);
    const days = Number(form.Estimated_Days);
    const coverLetter = form.Cover_Letter.trim();
    if (selectedProject.Status !== 'Open' || findProposal(selectedProject.Project_ID)) {
      setError('This project is unavailable or you already submitted a proposal.');
      return;
    }
    if (!coverLetter || coverLetter.length > 10000 ||
        !/^\d{1,10}(\.\d{1,2})?$/.test(form.Bid_Amount) ||
        !Number.isFinite(bid) || bid <= 0 ||
        !Number.isInteger(days) || days < 1 || days > 365) {
      setError('Please enter valid proposal details.');
      return;
    }
    try {
      setSaving(true);
      const data = await apiRequest(token, '/proposals', 'POST', {
        Project_ID: Number(selectedProject.Project_ID),
        Cover_Letter: coverLetter,
        Bid_Amount: bid,
        Estimated_Days: days
      });
      setMessage(data.message || 'Proposal submitted successfully');
      setSelectedProject(null);
      setForm({ ...emptyForm });
      refreshData();
    } catch (err) {
      setError(err.message + ' Refresh the page to verify the latest project status before retrying.');
    } finally {
      setSaving(false);
    }
  }

  if (loading || !ready) {
    return (
      <DashboardLayout>
        <section className="dashboard-panel">
          {message && <p role="status">{message}</p>}
          {loading ? <p>Loading database records...</p> : (
            <>
              <p role="alert">{error || 'Unable to load data'}</p>
              <button type="button" className="fm-primary-btn" onClick={refreshData}>
                Reload Data
              </button>
            </>
          )}
        </section>
      </DashboardLayout>
    );
  }


  return (
    <DashboardLayout>

      <div className="fm-heading">

        <h1>Explore AI Projects</h1>

        <p>
          Discover opportunities that match your expertise.
        </p>

      </div>

      {message && (
        <p className="fm-message fm-panel" role="status">
          {message}
        </p>
      )}

      {error && <p className="fm-message fm-panel" role="alert" style={{ color: '#dc2626' }}>{error}</p>}

      {/* PROPOSAL FORM */}

      {selectedProject && (

        <section className="dashboard-panel fm-panel">

          <div className="dashboard-panel-heading">

            <div>
              <h2>Submit Proposal</h2>
              <p>{selectedProject.Title}</p>
            </div>

            <button
              type="button"
              className="fm-edit-btn"
              aria-label="Close proposal form"
              disabled={saving}
              onClick={() => setSelectedProject(null)}
            >
              <X size={20} />
            </button>

          </div>

          <form
            className="fm-form"
            onSubmit={submitProposal}
          >

            <label>
              Cover Letter

              <textarea
                name="Cover_Letter"
                value={form.Cover_Letter}
                onChange={handleChange}
                placeholder="Explain why you are the right freelancer for this project..."
                rows={6}
                maxLength={10000}
                disabled={saving}
                required
              />
            </label>

            <div className="fm-input-grid">

              <label>
                Bid Amount (USD)

                <input
                  type="number"
                  name="Bid_Amount"
                  value={form.Bid_Amount}
                  onChange={handleChange}
                  min="0.01"
                  max="9999999999.99"
                  disabled={saving}
                  step="0.01"
                  required
                />
              </label>

              <label>
                Estimated Delivery Days

                <input
                  type="number"
                  name="Estimated_Days"
                  value={form.Estimated_Days}
                  onChange={handleChange}
                  min="1"
                  max="365"
                  disabled={saving}
                  step="1"
                  required
                />
              </label>

            </div>

            <div className="fm-actions">

              <button
                type="button"
                className="fm-secondary-btn"
                disabled={saving}
              onClick={() => setSelectedProject(null)}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="fm-primary-btn"
              >
                <Send size={18} />
                {saving ? 'Submitting...' : 'Submit Proposal'}
              </button>

            </div>

          </form>

        </section>

      )}

      {/* SEARCH AND FILTER */}

      <div className="bp-toolbar">

        <div className="bp-search">

          <Search size={20} />

          <input
            type="search"
            placeholder="Search AI projects..."
            aria-label="Search projects"
            value={search}
            onChange={event => setSearch(event.target.value)}
          />

        </div>

        <select
          className="bp-filter"
          value={skillFilter}
          aria-label="Filter by AI skill"
          onChange={event => setSkillFilter(event.target.value)}
        >

          <option value="">All AI Skills</option>

          {skills.map(skill => (
            <option
              key={skill.Skill_ID}
              value={skill.Skill_ID}
            >
              {skill.Skill_Name}
            </option>
          ))}

        </select>

      </div>

      <p className="bp-results">
        {filteredProjects.length} projects found
      </p>

      {/* PROJECT CARDS */}

      <div className="bp-projects-grid">

        {filteredProjects.map(project => {

          const existingProposal = findProposal(
            project.Project_ID
          );

          const requiredSkills = skills.filter(
            skill =>
              project.Required_Skill_IDs.includes(skill.Skill_ID)
          );

          return (
            <article
              className="bp-project-card"
              key={project.Project_ID}
            >

              <div className="bp-card-top">

                <div className="fm-skill-icon">
                  <BriefcaseBusiness size={25} />
                </div>

                <span className="fm-status">
                  {project.Status}
                </span>

              </div>

              <h2>{project.Title}</h2>
              <p className="wh-description">Client: {project.Client_Name}</p>

              <p className="bp-description">
                {project.Description}
              </p>

              <div className="bp-skills">

                {requiredSkills.map(skill => (
                  <span key={skill.Skill_ID}>
                    {skill.Skill_Name}
                  </span>
                ))}

              </div>

              {requiredSkills.some(
  skill => project.Requirement_Details?.[skill.Skill_ID]
) && (
  <div className="proposal-letter">

    <h4>Project Requirements</h4>

    {requiredSkills.map(skill => {

      const detail =
        project.Requirement_Details?.[skill.Skill_ID];

      return detail ? (
        <p key={skill.Skill_ID}>
          <strong>{skill.Skill_Name}: </strong>
          {detail}
        </p>
      ) : null;

    })}

  </div>
)}

              <div className="bp-deadline">

                <CalendarDays size={17} />

                Deadline: {project.Deadline}

              </div>

              <div className="bp-card-bottom">

                <div className="bp-budget">

                  <small>Project Budget</small>

                  <h3>
                    ${project.Budget.toLocaleString('en-US')}
                  </h3>

                </div>

                <button
                  type="button"
                  className="fm-primary-btn"
                  disabled={
                    saving || Boolean(existingProposal) ||
                    project.Status !== 'Open'
                  }
                  onClick={() => openProposalForm(project)}
                >

                  {existingProposal
                    ? `Proposal: ${existingProposal.Proposal_Status}`
                    : project.Status !== 'Open'
                      ? 'Project Closed'
                      : 'Submit Proposal'}

                  {!existingProposal &&
                    project.Status === 'Open' &&
                    <ArrowUpRight size={17} />}

                </button>

              </div>

            </article>
          );
        })}

      </div>

      {filteredProjects.length === 0 && (
        <p className="fm-empty">
          No matching projects found.
        </p>
      )}

      <p className="dashboard-demo-notice">
        Projects and proposals are connected to the database.
      </p>

    </DashboardLayout>
  );
}

export default BrowseProjects;
