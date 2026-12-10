
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

import {
  FileText,
  ArrowUpRight,
  Clock,
  Wallet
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



function MyProposals() {

  const token = sessionStorage.getItem('neuralhire_token');
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [myProposals, setMyProposals] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setReady(false);
      setError('');
      try {
        const data = await apiRequest(token, '/proposals', 'GET', undefined, controller.signal);
        if (!Array.isArray(data.myProposals)) throw new Error('Invalid proposals response');
        if (controller.signal.aborted) return;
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

  const [filter, setFilter] = useState('All');
  const [expandedId, setExpandedId] = useState(null);
  const [message, setMessage] = useState('');

  const ownProposals = myProposals;

  const filteredProposals = ownProposals.filter(
    proposal =>
      filter === 'All' ||
      proposal.Proposal_Status === filter
  );

  const filters = [
    'All',
    'Pending',
    'Accepted',
    'Rejected',
    'Withdrawn'
  ];

  async function withdrawProposal(proposalId) {
    if (saving || !ready) return;
    if (!window.confirm('Are you sure you want to withdraw this proposal?')) return;
    setError('');
    setMessage('');
    try {
      setSaving(true);
      const data = await apiRequest(token, `/proposals/${proposalId}/withdraw`, 'PATCH');
      setMessage(data.message || 'Proposal withdrawn successfully');
      refreshData();
    } catch (err) {
      setError(err.message + ' Refresh the page to verify the latest status before retrying.');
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

      <div className="fm-service-heading">

        <div className="fm-heading">

          <h1>My Proposals</h1>

          <p>
            Track and manage your project applications.
          </p>

        </div>

        <Link
          to="/demo/freelancer/projects"
          className="fm-primary-btn"
        >
          Browse Projects
          <ArrowUpRight size={18} />
        </Link>

      </div>

      {error && <p className="fm-message fm-panel" role="alert" style={{ color: '#dc2626' }}>{error}</p>}

      {/* PROPOSAL STATISTICS */}

      <div className="proposal-stats">

        {[
          'All',
          'Pending',
          'Accepted',
          'Rejected',
          'Withdrawn'
        ].map(status => {

          const count = status === 'All'
            ? ownProposals.length
            : ownProposals.filter(
                p => p.Proposal_Status === status
              ).length;

          return (
            <article
              className="dashboard-stat-card"
              key={status}
            >

              <div className="dashboard-stat-icon">
                <FileText size={23} />
              </div>

              <p>
                {status === 'All'
                  ? 'Total Proposals'
                  : status}
              </p>

              <h2>{count}</h2>

            </article>
          );
        })}

      </div>

      {/* PROPOSALS LIST */}

      <section className="dashboard-panel">

        <div className="dashboard-panel-heading">

          <div>
            <h2>Submitted Proposals</h2>
            <p>View the status of your applications.</p>
          </div>

          <span className="dashboard-count">
            {filteredProposals.length} Proposals
          </span>

        </div>

        <div className="proposal-filters">

          {filters.map(item => (
            <button
              type="button"
              key={item}
              className={
                filter === item
                  ? 'filter-btn active'
                  : 'filter-btn'
              }
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}

        </div>

        {message && (
          <p className="fm-message fm-panel" role="status">
            {message}
          </p>
        )}

        <div className="proposal-list">

          {filteredProposals.map(proposal => {


            return (
              <article
                className="proposal-card"
                key={proposal.Proposal_ID}
              >

                <div className="proposal-card-header">

                  <div className="fm-skill-icon">
                    <FileText size={23} />
                  </div>

                  <div className="proposal-title">

                    <h3>
                      {proposal.Project_Title || 'Unknown Project'}
                    </h3>

                    <p>
                      Submitted: {proposal.Submitted_Date}
                    </p>

                  </div>

                  <span className={
                    'dashboard-status ' +
                    proposal.Proposal_Status.toLowerCase()
                  }>
                    {proposal.Proposal_Status}
                  </span>

                </div>

                <div className="proposal-info">

                  <div>
                    <Wallet size={18} />

                    Bid: ${proposal.Bid_Amount.toLocaleString('en-US')}
                  </div>

                  <div>
                    <Clock size={18} />

                    {proposal.Estimated_Days} days
                  </div>

                </div>

                {expandedId === proposal.Proposal_ID && (

                  <div className="proposal-letter">

                    <h4>Cover Letter</h4>

                    <p>{proposal.Cover_Letter}</p>

                  </div>

                )}

                <div className="proposal-actions">

                  <button
                    type="button"
                    className="fm-secondary-btn"
                    aria-expanded={
                      expandedId === proposal.Proposal_ID
                    }
                    onClick={() =>
                      setExpandedId(
                        expandedId === proposal.Proposal_ID
                          ? null
                          : proposal.Proposal_ID
                      )
                    }
                  >
                    {expandedId === proposal.Proposal_ID
                      ? 'Hide Details'
                      : 'View Details'}
                  </button>

                  {proposal.Proposal_Status === 'Pending' && (

                    <button
                      type="button"
                      className="proposal-withdraw-btn"
                      disabled={saving}
                      onClick={() =>
                        withdrawProposal(proposal.Proposal_ID)
                      }
                    >
                      Withdraw
                    </button>

                  )}

                </div>

              </article>
            );
          })}

        </div>

        {filteredProposals.length === 0 && (
          <p className="fm-empty">
            No proposals found.
          </p>
        )}

      </section>

      <p className="dashboard-demo-notice">
        Your proposals are connected to the database.
      </p>

    </DashboardLayout>
  );
}

export default MyProposals;
