import LiveRecords from './LiveRecords.jsx';
import LiveWork from './LiveWork.jsx';
import ClientProfile from './ClientProfile.jsx';
import { useState, useEffect } from 'react';

import {
  Link,
  Navigate,
  useParams,
  useNavigate,
  useSearchParams,
  useLocation
} from 'react-router-dom';

import {
  BriefcaseBusiness,
  Activity,
  FileText,
  Wallet,
  Plus,
  ArrowUpRight,
  Star,
  Sparkles
} from 'lucide-react';

import ClientLayout from '../../layouts/ClientLayout.jsx';
import { useFreelancer } from '../../context/FreelancerContext.jsx';

import '../../styles/client.css';

// Demo-only ID for modules awaiting integration. Never used by the live overview.
const CLIENT_ID = 2;
const API_URL = import.meta.env.VITE_API_URL;

const money = amount =>
  Number(amount).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD'
  });

const today = () =>
  new Date().toISOString().slice(0, 10);

const nextId = (items, key) =>
  Math.max(0, ...items.map(item => item[key])) + 1;

function Status({ value }) {
  return (
    <span className={
      'dashboard-status ' +
      value.toLowerCase().replaceAll(' ', '-')
    }>
      {value}
    </span>
  );
}

/* PROJECT CREATE / EDIT FORM */

function ProjectForm({
  project,
  onSave,
  skills,
  saving = false
}) {

  const [form, setForm] = useState({
    Title: project?.Title || '',
    Description: project?.Description || '',
    Budget: project?.Budget ?? '',
    Deadline: project?.Deadline || '',
    Required_Skill_IDs: project?.Required_Skill_IDs || [],
    Requirement_Details: project?.Requirement_Details || {}
  });

  const [error, setError] = useState('');

  function change(event) {

    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));

  }

  function toggleSkill(id) {

    setForm(previous => ({
      ...previous,
      Required_Skill_IDs:
        previous.Required_Skill_IDs.includes(id)
          ? previous.Required_Skill_IDs.filter(
              item => item !== id
            )
          : [...previous.Required_Skill_IDs, id]
    }));

  }

  function submit(event) {

  event.preventDefault();

  if (saving) return;

  setError('');

    if (
      !form.Title.trim() ||
      !form.Description.trim() ||
      !Number.isFinite(Number(form.Budget)) ||
      Number(form.Budget) <= 0 ||
      !form.Deadline ||
      form.Deadline < today() ||
      form.Required_Skill_IDs.length === 0
    ) {
      setError('Enter valid details and select at least one AI skill.');
      return;
    }

    onSave({
      ...form,
      Title: form.Title.trim(),
      Description: form.Description.trim(),
      Budget: Number(form.Budget),
      Requirement_Details: Object.fromEntries(
        form.Required_Skill_IDs.map(id => [
          id,
          form.Requirement_Details[id]?.trim() || ''
        ])
      )
    });

  }

  return (
    <section className="dashboard-panel">

      <form className="fm-form" onSubmit={submit}>

        <label>
          Project Title
          <input
            name="Title"
            value={form.Title}
            onChange={change}
            placeholder="e.g. AI Recommendation System"
            required
          />
        </label>

        <label>
          Project Description
          <textarea
            name="Description"
            value={form.Description}
            onChange={change}
            rows={5}
            required
          />
        </label>

        <div className="fm-input-grid">

          <label>
            Project Budget (USD)
            <input
              type="number"
              name="Budget"
              min="0.01"
              step="0.01"
              value={form.Budget}
              onChange={change}
              required
            />
          </label>

          <label>
            Deadline
            <input
              type="date"
              name="Deadline"
              min={today()}
              value={form.Deadline}
              onChange={change}
              required
            />
          </label>

        </div>

        <h3 className="fm-form-title">
          Required AI Skills
        </h3>

        <div className="cl-skill-grid">

          {skills.map(skill => {

            const selected =
              form.Required_Skill_IDs.includes(skill.Skill_ID);

            return (
              <div
                className="cl-skill-option"
                key={skill.Skill_ID}
              >

                <label className="cl-checkbox">

                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => toggleSkill(skill.Skill_ID)}
                  />

                  {skill.Skill_Name}

                </label>

                {selected && (
                  <input
                    aria-label={`${skill.Skill_Name} requirements`}
                    placeholder="Requirement details (optional)"
                    value={
                      form.Requirement_Details[skill.Skill_ID] || ''
                    }
                    onChange={event => {
                      const value = event.target.value;

                      setForm(previous => ({
                        ...previous,
                        Requirement_Details: {
                          ...previous.Requirement_Details,
                          [skill.Skill_ID]: value
                        }
                      }));
                    }}
                  />
                )}

              </div>
            );
          })}

        </div>

        {error && (
          <p className="fm-message" role="alert">
            {error}
          </p>
        )}

        <div className="fm-actions">

          <Link
            to="/demo/client/projects"
            className="fm-secondary-btn"
          >
            Cancel
          </Link>

          <button
  type="submit"
  className="fm-primary-btn"
  disabled={saving}
>
  {saving
    ? 'Saving...'
    : project
      ? 'Save Changes'
      : 'Publish Project'}

  <ArrowUpRight size={18} />
</button>

        </div>

      </form>

    </section>
  );
}

/* REVIEW FORM */

function ReviewForm({ onSubmit }) {

  const [rating, setRating] = useState('5');
  const [comment, setComment] = useState('');

  return (
    <form
      className="fm-form"
      onSubmit={event => {
        event.preventDefault();

        if (comment.trim()) {
          onSubmit(Number(rating), comment.trim());
        }
      }}
    >

      <label>
        Rating

        <select
          value={rating}
          onChange={event => setRating(event.target.value)}
        >
          {[5, 4, 3, 2, 1].map(number => (
            <option key={number} value={number}>
              {number} out of 5
            </option>
          ))}
        </select>

      </label>

      <label>
        Client Feedback

        <textarea
          rows={4}
          value={comment}
          onChange={event => setComment(event.target.value)}
          required
        />
      </label>

      <button
        className="fm-primary-btn"
        disabled={!comment.trim()}
      >
        <Star size={18} />
        Submit Review
      </button>

    </form>
  );
}

/* MAIN CLIENT DASHBOARD */

function DemoClientDashboard() {

  const { section = 'overview' } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const [message, setMessage] = useState('');

  const {
    projects,
    setProjects,
    profile,
    myProposals,
    setMyProposals,
    myAssignments,
    setMyAssignments,
    myPayments,
    setMyPayments,
    myReviews,
    setMyReviews,
    skillCatalog: skills
  } = useFreelancer();

  const ownProjects = projects.filter(
    project => project.Client_ID === CLIENT_ID
  );

  const ownsProject = id =>
    ownProjects.some(p => p.Project_ID === id);

  const ownProposals = myProposals.filter(
    p => ownsProject(p.Project_ID)
  );

  const ownAssignments = myAssignments.filter(
    a => ownsProject(a.Project_ID)
  );

  const ownPayments = myPayments.filter(
    p => ownAssignments.some(
      a => a.Assignment_ID === p.Assignment_ID
    )
  );

  const ownReviews = myReviews.filter(
    r => ownAssignments.some(
      a => a.Assignment_ID === r.Assignment_ID
    )
  );

  const getProject = id =>
    projects.find(p => p.Project_ID === id);

  const getProposal = id =>
    myProposals.find(p => p.Proposal_ID === id);

  const getAssignment = id =>
    ownAssignments.find(a => a.Assignment_ID === id);

  const totalSpent = ownPayments
    .filter(p => p.Payment_Status === 'Completed')
    .reduce((sum, p) => sum + Number(p.Amount), 0);

  function canEdit(project) {

    return (
      project.Status === 'Open' &&
      !myProposals.some(
        p => p.Project_ID === project.Project_ID
      )
    );

  }

  const editingId = params.get('edit');

  const editingProject = editingId
    ? ownProjects.find(
        p => p.Project_ID === Number(editingId)
      )
    : null;

  /* CREATE OR UPDATE PROJECT */

  function saveProject(data) {

    if (editingId) {

      if (!editingProject || !canEdit(editingProject)) {
        setMessage('This project cannot be edited.');
        return;
      }

      setProjects(previous =>
        previous.map(p =>
          p.Project_ID === editingProject.Project_ID
            ? { ...p, ...data }
            : p
        )
      );

      setMessage('Demo project updated.');

    } else {

      setProjects(previous => [
        ...previous,
        {
          ...data,
          Project_ID: nextId(previous, 'Project_ID'),
          Client_ID: CLIENT_ID,
          Status: 'Open',
          Posted_Date: today()
        }
      ]);

      setMessage('Demo project published.');

    }

    navigate('/demo/client/projects');

  }

  /* ACCEPT PROPOSAL */

  function acceptProposal(proposal) {

    const project = getProject(proposal.Project_ID);

    if (
      !ownsProject(proposal.Project_ID) ||
      project?.Status !== 'Open' ||
      proposal.Proposal_Status !== 'Pending' ||
      ownAssignments.some(
        a => a.Project_ID === proposal.Project_ID
      )
    ) {
      return;
    }

    if (!window.confirm('Accept this proposal and assign the project?')) {
      return;
    }

    setMyProposals(previous =>
      previous.map(p => {

        if (p.Proposal_ID === proposal.Proposal_ID) {
          return { ...p, Proposal_Status: 'Accepted' };
        }

        if (
          p.Project_ID === proposal.Project_ID &&
          p.Proposal_Status === 'Pending'
        ) {
          return { ...p, Proposal_Status: 'Rejected' };
        }

        return p;
      })
    );

    setMyAssignments(previous => [
      ...previous,
      {
        Assignment_ID: nextId(previous, 'Assignment_ID'),
        Project_ID: proposal.Project_ID,
        Freelancer_ID: proposal.Freelancer_ID,
        Proposal_ID: proposal.Proposal_ID,
        Start_Date: today(),
        End_Date: null,
        Assignment_Status: 'In Progress'
      }
    ]);

    setProjects(previous =>
      previous.map(p =>
        p.Project_ID === proposal.Project_ID
          ? { ...p, Status: 'In Progress' }
          : p
      )
    );

    setMessage('Proposal accepted and demo assignment created.');

  }

  /* COMPLETE ASSIGNMENT */

  function completeAssignment(assignment) {

    if (
      !ownsProject(assignment.Project_ID) ||
      assignment.Assignment_Status !== 'In Progress'
    ) {
      return;
    }

    if (!window.confirm('Mark this project as completed?')) {
      return;
    }

    setMyAssignments(previous =>
      previous.map(a =>
        a.Assignment_ID === assignment.Assignment_ID
          ? {
              ...a,
              Assignment_Status: 'Completed',
              End_Date: today()
            }
          : a
      )
    );

    setProjects(previous =>
      previous.map(p =>
        p.Project_ID === assignment.Project_ID
          ? { ...p, Status: 'Completed' }
          : p
      )
    );

    setMessage('Demo project marked as completed.');

  }

  /* DEMO PAYMENT RECORD */

  function recordPayment(assignment) {

    const proposal = getProposal(assignment.Proposal_ID);

    if (
      !ownsProject(assignment.Project_ID) ||
      assignment.Assignment_Status !== 'Completed' ||
      !proposal ||
      myPayments.some(
        p => p.Assignment_ID === assignment.Assignment_ID
      )
    ) {
      return;
    }

    if (!window.confirm('Create a simulated payment record? No real money will be transferred.')) {
      return;
    }

    setMyPayments(previous => [
      ...previous,
      {
        Payment_ID: nextId(previous, 'Payment_ID'),
        Assignment_ID: assignment.Assignment_ID,
        Amount: proposal.Bid_Amount,
        Payment_Method: 'Bank Transfer',
        Payment_Status: 'Completed',
        Payment_Date: today()
      }
    ]);

    setMessage('Simulated payment recorded.');

  }

  /* SUBMIT CLIENT REVIEW */

  function submitReview(assignment, rating, comment) {

    if (
      !ownsProject(assignment.Project_ID) ||
      assignment.Assignment_Status !== 'Completed' ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5 ||
      !comment.trim() ||
      myReviews.some(
        r =>
          r.Assignment_ID === assignment.Assignment_ID &&
          r.Reviewer_Type === 'Client'
      )
    ) {
      return;
    }

    setMyReviews(previous => [
      ...previous,
      {
        Review_ID: nextId(previous, 'Review_ID'),
        Assignment_ID: assignment.Assignment_ID,
        Reviewer_Type: 'Client',
        Rating: rating,
        Comment: comment,
        Review_Date: today()
      }
    ]);

    setMessage('Demo review submitted.');

  }

const titles = {
  overview: 'Overview',
  profile: 'My Profile',
  projects: 'My Projects',
  post: editingId ? 'Edit Project' : 'Post Project',
  proposals: 'Proposals',
  assignments: 'Assignments',
  payments: 'Payments',
  reviews: 'Reviews'
};

  if (!Object.hasOwn(titles, section)) {
    return <Navigate to="/demo/client" replace />;
  }

  return (
    <ClientLayout title={titles[section]}>

      <div className="fm-heading">

        <h1>{titles[section]}</h1>

        <p>Manage your NeuralHire client workspace.</p>

      </div>

      {message && (
        <p className="fm-message fm-panel" role="status">
          {message}
        </p>
      )}



      {/* POST PROJECT */}

      {section === 'post' && (
        editingId && (
          !editingProject || !canEdit(editingProject)
        )
          ? <p className="fm-empty">This project cannot be edited.</p>
          : <ProjectForm
              key={editingId || 'new'}
              project={editingProject}
              onSave={saveProject}
              skills={skills}
            />
      )}

      {/* MY PROJECTS */}

      {section === 'projects' && (
        <>

          <div className="cl-toolbar">

            <span className="dashboard-count">
              {ownProjects.length} Projects
            </span>

            <Link
              to="/demo/client/post"
              className="fm-primary-btn"
            >
              <Plus size={18} />
              Post Project
            </Link>

          </div>

          <div className="wh-grid">

            {ownProjects.map(project => (

              <article
                className="bp-project-card"
                key={project.Project_ID}
              >

                <div className="bp-card-top">

                  <div className="fm-skill-icon">
                    <BriefcaseBusiness size={25} />
                  </div>

                  <Status value={project.Status} />

                </div>

                <h2>{project.Title}</h2>

                <p className="bp-description">
                  {project.Description}
                </p>

                <div className="bp-skills">

                  {skills.filter(s =>
                    project.Required_Skill_IDs.includes(s.Skill_ID)
                  ).map(s => (

                    <span key={s.Skill_ID}>
                      {s.Skill_Name}
                    </span>

                  ))}

                </div>

                <p className="wh-description">
                  Deadline: {project.Deadline}
                </p>

                <div className="bp-card-bottom">

                  <div className="bp-budget">
                    <small>Budget</small>
                    <h3>{money(project.Budget)}</h3>
                  </div>

                  {canEdit(project) && (
                    <Link
                      className="fm-secondary-btn"
                      to={`/demo/client/post?edit=${project.Project_ID}`}
                    >
                      Edit Project
                    </Link>
                  )}

                  <Link
                    className="fm-primary-btn"
                    to="/demo/client/proposals"
                  >
                    View Proposals
                  </Link>

                </div>

              </article>

            ))}

          </div>

          {!ownProjects.length && (
            <p className="fm-empty">No projects yet.</p>
          )}

        </>
      )}

      {/* PROPOSALS */}

      {section === 'proposals' && (

        <section className="dashboard-panel">

          <div className="dashboard-panel-heading">

            <h2>Received Proposals</h2>

            <span className="dashboard-count">
              {ownProposals.length} Proposals
            </span>

          </div>

          <div className="proposal-list">

            {ownProposals.map(proposal => (

              <article
                className="proposal-card"
                key={proposal.Proposal_ID}
              >

                <div className="proposal-card-header">

                  <div className="proposal-title">

                    <h3>
                      {getProject(proposal.Project_ID)?.Title}
                    </h3>

                    <p>
                      {proposal.Freelancer_ID === profile.Freelancer_ID
                        ? profile.Full_Name
                        : `Freelancer #${proposal.Freelancer_ID}`}
                    </p>

                  </div>

                  <Status value={proposal.Proposal_Status} />

                </div>

                <div className="proposal-info">
                  <div>Bid: {money(proposal.Bid_Amount)}</div>
                  <div>{proposal.Estimated_Days} days</div>
                </div>

                <div className="proposal-letter">

                  <h4>Cover Letter</h4>

                  <p>{proposal.Cover_Letter}</p>

                </div>

                {proposal.Proposal_Status === 'Pending' &&
                  getProject(proposal.Project_ID)?.Status === 'Open' && (

                    <button
                      className="fm-primary-btn"
                      onClick={() => acceptProposal(proposal)}
                    >
                      Accept Proposal
                    </button>

                  )}

              </article>

            ))}

          </div>

          {!ownProposals.length && (
            <p className="fm-empty">No proposals received.</p>
          )}

        </section>
      )}

      {/* ASSIGNMENTS */}

      {section === 'assignments' && (

        <div className="wh-grid">

          {ownAssignments.map(assignment => (

            <article
              className="bp-project-card"
              key={assignment.Assignment_ID}
            >

              <div className="bp-card-top">

                <div className="fm-skill-icon">
                  <BriefcaseBusiness size={25} />
                </div>

                <Status value={assignment.Assignment_Status} />

              </div>

              <h2>
                {getProject(assignment.Project_ID)?.Title}
              </h2>

              <p className="wh-description">
                Start Date: {assignment.Start_Date}
                <br />
                End Date: {assignment.End_Date || 'Not completed'}
              </p>

              {assignment.Assignment_Status === 'In Progress' && (

                <button
                  className="fm-primary-btn"
                  onClick={() => completeAssignment(assignment)}
                >
                  Mark as Completed
                </button>

              )}

            </article>

          ))}

          {!ownAssignments.length && (
            <p className="fm-empty">No assignments yet.</p>
          )}

        </div>
      )}

      {/* PAYMENTS */}

      {section === 'payments' && (
        <>

          <div className="dashboard-stat-card fm-panel">

            <p>Total Spent — Demo</p>

            <h2>{money(totalSpent)}</h2>

          </div>

          <section className="dashboard-panel fm-panel">

            <div className="dashboard-panel-heading">
              <h2>Record Project Payments</h2>
            </div>

            <div className="proposal-list">

              {ownAssignments.filter(
                a =>
                  a.Assignment_Status === 'Completed' &&
                  !ownPayments.some(
                    p => p.Assignment_ID === a.Assignment_ID
                  )
              ).map(assignment => (

                <article
                  className="proposal-card"
                  key={assignment.Assignment_ID}
                >

                  <h3>
                    {getProject(assignment.Project_ID)?.Title}
                  </h3>

                  <p className="wh-description">
                    {money(
                      getProposal(assignment.Proposal_ID)?.Bid_Amount || 0
                    )}
                  </p>

                  <button
                    className="fm-primary-btn"
                    disabled={!getProposal(assignment.Proposal_ID)}
                    onClick={() => recordPayment(assignment)}
                  >
                    Record Demo Payment
                  </button>

                </article>

              ))}

            </div>

            {!ownAssignments.some(
              a =>
                a.Assignment_Status === 'Completed' &&
                !ownPayments.some(
                  p => p.Assignment_ID === a.Assignment_ID
                )
            ) && (
              <p className="fm-empty">
                No completed projects awaiting payment records.
              </p>
            )}

          </section>

          <section className="dashboard-panel">

            <div className="dashboard-panel-heading">
              <h2>Payment History</h2>
            </div>

            <div className="dashboard-table-wrapper">

              <table className="dashboard-table">

                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Amount</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>

                  {ownPayments.map(payment => (

                    <tr key={payment.Payment_ID}>

                      <td>
                        {getProject(
                          getAssignment(payment.Assignment_ID)?.Project_ID
                        )?.Title || 'Unknown Project'}
                      </td>

                      <td>{money(payment.Amount)}</td>

                      <td>{payment.Payment_Date}</td>

                      <td>
                        <Status value={payment.Payment_Status} />
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

            {!ownPayments.length && (
              <p className="fm-empty">No payment records yet.</p>
            )}

          </section>

        </>
      )}

      {/* REVIEWS */}

      {section === 'reviews' && (

        <div className="proposal-list">

          {ownAssignments.filter(
            a => a.Assignment_Status === 'Completed'
          ).map(assignment => {

            const review = ownReviews.find(
              r =>
                r.Assignment_ID === assignment.Assignment_ID &&
                r.Reviewer_Type === 'Client'
            );

            return (
              <section
                className="dashboard-panel"
                key={assignment.Assignment_ID}
              >

                <div className="dashboard-panel-heading">

                  <h2>
                    {getProject(assignment.Project_ID)?.Title}
                  </h2>

                </div>

                {review ? (

                  <div className="proposal-letter">

                    <h4>Rating: {review.Rating}/5 ★</h4>

                    <p>{review.Comment}</p>

                  </div>

                ) : (

                  <ReviewForm
                    onSubmit={(rating, comment) =>
                      submitReview(assignment, rating, comment)
                    }
                  />

                )}

              </section>
            );
          })}

          {!ownAssignments.some(
            a => a.Assignment_Status === 'Completed'
          ) && (
            <p className="fm-empty">
              Complete a project to leave a review.
            </p>
          )}

        </div>
      )}


{section === 'reviews' && (

  <section
    className="dashboard-panel"
    style={{ marginTop: '25px' }}
  >

    <div className="dashboard-panel-heading">

      <div>
        <h2>Reviews From Freelancers</h2>
        <p>Feedback received from your hired freelancers.</p>
      </div>

    </div>

    <div className="proposal-list">

      {ownReviews.filter(
        review => review.Reviewer_Type === 'Freelancer'
      ).map(review => {

        const assignment = getAssignment(
          review.Assignment_ID
        );

        const project = getProject(
          assignment?.Project_ID
        );

        return (
          <article
            className="proposal-card"
            key={review.Review_ID}
          >

            <h3>{project?.Title || 'Unknown Project'}</h3>

            <div className="wh-stars">

              {[1, 2, 3, 4, 5].map(number => (
                <Star
                  key={number}
                  size={20}
                  color="#EAB308"
                  fill={number <= review.Rating
                    ? '#EAB308'
                    : 'none'}
                />
              ))}

            </div>

            <p className="wh-description">
              {review.Comment}
            </p>

            <small>{review.Review_Date}</small>

          </article>
        );
      })}

    </div>

    {!ownReviews.some(
      review => review.Reviewer_Type === 'Freelancer'
    ) && (
      <p className="fm-empty">
        No freelancer reviews received yet.
      </p>
    )}

  </section>

)}


      <p className="dashboard-demo-notice">
        Demo preview only — these records and changes are temporary,
        not the signed-in client’s actual database records.
      </p>

    </ClientLayout>
  );
}

// LIVE CLIENT OVERVIEW — authenticated database data only
function ClientOverview() {
  const token = sessionStorage.getItem('neuralhire_token');
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      setLoading(true);
      setError('');
      setDashboard(null);

      try {
        const response = await fetch(`${API_URL}/client/dashboard`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load client dashboard');
        }
        if (!data.profile || !data.stats || !Array.isArray(data.recentProjects)) {
          throw new Error('Invalid dashboard response');
        }
        if (!controller.signal.aborted) setDashboard(data);
      } catch (err) {
        if (!controller.signal.aborted) setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadDashboard();
    return () => controller.abort();
  }, [token, retry]);

  let content;

  if (loading) {
    content = <section className="dashboard-panel"><p>Loading your client workspace...</p></section>;
  } else if (error || !dashboard) {
    content = (
      <section className="dashboard-panel">
        <p role="alert" style={{ color: '#dc2626' }}>{error || 'Dashboard unavailable'}</p>
        <button type="button" className="fm-primary-btn" onClick={() => setRetry(n => n + 1)}>
          Try Again
        </button>
      </section>
    );
  } else {
    const { profile, stats, recentProjects } = dashboard;
    const cards = [
      ['Total Projects', stats.totalProjects, BriefcaseBusiness],
      ['Active Projects', stats.activeProjects, Activity],
      ['Proposals Received', stats.proposalsReceived, FileText],
      ['Total Spent', money(stats.totalSpent), Wallet]
    ];

    content = (
      <>
        <section className="dashboard-welcome">
          <div className="dashboard-welcome-content">
            <div className="dashboard-welcome-tag">
              <Sparkles size={16} />
              YOUR INTELLIGENT WORKSPACE
            </div>
            <h1>Welcome back,<br /><span>{profile.Full_Name}.</span></h1>
            <p>Find exceptional AI talent and manage your projects.</p>
            <Link to="/demo/client/post" className="dashboard-primary-btn">
              <Plus size={18} /> Post a Project
            </Link>
          </div>
          <img src="/hero.png" alt="" className="dashboard-welcome-image" />
        </section>

        <div className="dashboard-stats">
          {cards.map(([title, value, Icon]) => (
            <article className="dashboard-stat-card" key={title}>
              <div className="dashboard-stat-icon"><Icon size={24} /></div>
              <p>{title}</p>
              <h2>{value}</h2>
            </article>
          ))}
        </div>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <h2>Recent Projects</h2>
            <span className="dashboard-count">{stats.totalProjects} Projects</span>
          </div>
          {recentProjects.map(project => (
            <div className="cl-list-row" key={project.Project_ID}>
              <strong>{project.Title}</strong>
              <span>{money(project.Budget)}</span>
              <Status value={project.Status} />
            </div>
          ))}
          {!recentProjects.length && <p className="fm-empty">No projects yet.</p>}
        </section>
        <p className="dashboard-demo-notice">
  Your overview, profile and projects are connected
  to the database. Other modules are being integrated.
</p>
      </>
    );
  }

  return (
    <ClientLayout title="Overview">
      <div className="fm-heading">
        <h1>Overview</h1>
        <p>Manage your NeuralHire client workspace.</p>
      </div>
      {content}
    </ClientLayout>
  );
}


// ==========================================
// PROJECT API REQUEST HELPER
// ==========================================

async function projectRequest(
  token,
  path = '',
  method = 'GET',
  body,
  signal
) {

  const response = await fetch(
    `${API_URL}/client/projects${path}`,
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
      data.message || 'Project request failed'
    );

  }

  return data;

}


// ==========================================
// LIVE CLIENT PROJECT MANAGEMENT
// ==========================================

function ClientProjects({ section }) {

  const navigate = useNavigate();
  const location = useLocation();

  const [params] = useSearchParams();

  const token = sessionStorage.getItem(
    'neuralhire_token'
  );

  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  const editingId = params.get('edit');

  const editingProject = editingId
    ? projects.find(
        project =>
          String(project.Project_ID) === editingId
      )
    : null;


  // LOAD ACTUAL CLIENT PROJECTS

  useEffect(() => {

    const controller = new AbortController();

    async function loadProjects() {

      try {

        setLoading(true);
        setError('');

        const data = await projectRequest(

          token,

          '',

          'GET',

          undefined,

          controller.signal

        );

        if (
          !Array.isArray(data.projects) ||
          !Array.isArray(data.skillCatalog)
        ) {

          throw new Error('Invalid projects response');

        }

        if (!controller.signal.aborted) {

          setProjects(data.projects);

          setSkills(
            data.skillCatalog.map(skill => ({
              ...skill,
              Skill_ID: Number(skill.Skill_ID)
            }))
          );

        }

      } catch (err) {

        if (!controller.signal.aborted) {

          setError(err.message);

        }

      } finally {

        if (!controller.signal.aborted) {

          setLoading(false);

        }

      }

    }

    loadProjects();

    return () => controller.abort();

  }, [token, retry]);


  // CHECK WHETHER PROJECT CAN BE EDITED

  function canEdit(project) {

    return project.Status === 'Open' &&
      Number(project.Proposal_Count) === 0;

  }


  // CREATE OR UPDATE PROJECT

  async function saveProject(data) {

    if (saving || loading) return;

    setError('');

    if (
      editingId &&
      (!editingProject || !canEdit(editingProject))
    ) {

      setError('This project cannot be edited.');

      return;

    }

    try {

      setSaving(true);

      const result = await projectRequest(

        token,

        editingId ? `/${editingId}` : '',

        editingId ? 'PUT' : 'POST',

        data

      );

      navigate('/demo/client/projects', {

        replace: true,

        state: {

          projectMessage:
            result.message || 'Project saved successfully'

        }

      });

    } catch (err) {

      setError(err.message);

    } finally {

      setSaving(false);

    }

  }


  // PAGE TITLE

  const title = section === 'post'
    ? editingId
      ? 'Edit Project'
      : 'Post Project'
    : 'My Projects';


  // LOADING STATE

  if (loading) {

    return (

      <ClientLayout title={title}>

        <section className="dashboard-panel">

          <p>Loading your projects...</p>

        </section>

      </ClientLayout>

    );

  }


  // INITIAL LOAD ERROR

  if (error && projects.length === 0 &&
      skills.length === 0) {

    return (

      <ClientLayout title={title}>

        <section className="dashboard-panel">

          <p
            role="alert"
            style={{ color: '#dc2626' }}
          >

            {error}

          </p>

          <button
            type="button"
            className="fm-primary-btn"
            onClick={() =>
              setRetry(previous => previous + 1)
            }
          >

            Try Again

          </button>

        </section>

      </ClientLayout>

    );

  }


  // MAIN USER INTERFACE

  return (

    <ClientLayout title={title}>

      <div className="fm-heading">

        <h1>{title}</h1>

        <p>
          Manage your professional AI projects.
        </p>

      </div>


      {/* SUCCESS MESSAGE */}

      {section === 'projects' &&
        location.state?.projectMessage && (

          <p
            className="fm-message fm-panel"
            role="status"
            style={{ color: '#15803d' }}
          >

            {location.state.projectMessage}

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


      {/* CREATE AND EDIT PROJECT */}

      {section === 'post' && (

        editingId &&
        (!editingProject || !canEdit(editingProject))

          ? (

            <section className="dashboard-panel">

              <p className="fm-empty">

                This project cannot be edited.

              </p>

              <Link
                to="/demo/client/projects"
                className="fm-secondary-btn"
              >

                Back to My Projects

              </Link>

            </section>

          )

          : (

            <ProjectForm
              key={editingId || 'new'}
              project={editingProject}
              onSave={saveProject}
              skills={skills}
              saving={saving}
            />

          )

      )}


      {/* MY PROJECTS */}

      {section === 'projects' && (

        <>

          <div className="cl-toolbar">

            <span className="dashboard-count">

              {projects.length} Projects

            </span>

            <Link
              to="/demo/client/post"
              className="fm-primary-btn"
            >

              <Plus size={18} />

              Post Project

            </Link>

          </div>


          {/* PROJECT CARDS */}

          <div className="wh-grid">

            {projects.map(project => (

              <article
                className="bp-project-card"
                key={project.Project_ID}
              >

                <div className="bp-card-top">

                  <div className="fm-skill-icon">

                    <BriefcaseBusiness size={25} />

                  </div>

                  <Status value={project.Status} />

                </div>

                <h2>{project.Title}</h2>

                <p className="bp-description">

                  {project.Description}

                </p>


                {/* REQUIRED AI SKILLS */}

                <div className="bp-skills">

                  {skills.filter(skill =>

                    project.Required_Skill_IDs.includes(
                      skill.Skill_ID
                    )

                  ).map(skill => (

                    <span key={skill.Skill_ID}>

                      {skill.Skill_Name}

                    </span>

                  ))}

                </div>


                {/* REQUIREMENT DETAILS */}

                {project.Required_Skill_IDs.map(id => {

                  const skill = skills.find(
                    item => item.Skill_ID === id
                  );

                  const details =
                    project.Requirement_Details[id];

                  return details ? (

                    <p
                      className="wh-description"
                      key={id}
                    >

                      <strong>

                        {skill?.Skill_Name || 'AI Skill'}:

                      </strong>

                      {' '}{details}

                    </p>

                  ) : null;

                })}


                <p className="wh-description">

                  Deadline: {project.Deadline}

                </p>

                <p className="wh-description">

                  Proposals: {project.Proposal_Count}

                </p>


                <div className="bp-card-bottom">

                  <div className="bp-budget">

                    <small>Budget</small>

                    <h3>

                      {money(project.Budget)}

                    </h3>

                  </div>


                  {/* EDIT PROJECT */}

                  {canEdit(project) && (

                    <Link
                      className="fm-secondary-btn"
                      to={
                        `/demo/client/post?edit=${project.Project_ID}`
                      }
                    >

                      Edit Project

                    </Link>

                  )}


                  {/* PROPOSALS NOT CONNECTED YET */}

                  <Link
                    className="fm-primary-btn"
                    to={`/demo/client/proposals?project=${project.Project_ID}`}
                  >
                    View Proposals
                  </Link>

                </div>

              </article>

            ))}

          </div>


          {/* EMPTY STATE */}

          {projects.length === 0 && (

            <section className="dashboard-panel">

              <p className="fm-empty">

                No projects yet.
                Publish your first AI project.

              </p>

            </section>

          )}

        </>

      )}

      <p className="dashboard-demo-notice">

        Projects and project requirements are connected
        to the database. Proposal integration is pending.

      </p>

    </ClientLayout>

  );

}

// Route the live overview separately from the existing demo modules.
function ClientDashboard() {

  const { section = 'overview' } = useParams();

  if (section === 'overview') {
    return <ClientOverview />;
  }

  if (section === 'profile') {

    return (
      <ClientLayout title="My Profile">

        <div className="fm-heading">

          <h1>My Profile</h1>

          <p>
            Manage your personal and organization details.
          </p>

        </div>

        <ClientProfile />

      </ClientLayout>
    );

  }

  if (
    section === 'projects' ||
    section === 'post'
  ) {

    return (
      <ClientProjects
        key={section}
        section={section}
      />
    );

  }

  if (
    section === 'proposals' ||
    section === 'assignments'
  ) {

    return (
      <ClientLayout title={
        section === 'proposals'
          ? 'Proposals'
          : 'Assignments'
      }>

        <LiveWork
          key={section}
          role="client"
          section={section}
        />

      </ClientLayout>
    );

  }

  if (
    section === 'payments' ||
    section === 'reviews'
  ) {

    return (
      <ClientLayout title={
        section === 'payments'
          ? 'Payments'
          : 'Reviews'
      }>

        <LiveRecords
          key={section}
          role="client"
          section={section}
        />

      </ClientLayout>
    );

  }

  return <Navigate to="/demo/client" replace />;

}

export default ClientDashboard;