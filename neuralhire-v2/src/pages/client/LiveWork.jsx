import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import {
  BriefcaseBusiness,
  FileText,
  CheckCircle,
  XCircle,
  CalendarDays,
  Wallet
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL;

const money = value =>
  Number(value).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD'
  });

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

async function request(path, token, method = 'GET', signal) {

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`
    },
    signal
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }

  return data;
}

function LiveWork({ role, section }) {

  const token = sessionStorage.getItem('neuralhire_token');

  const [params] = useSearchParams();

  const [records, setRecords] = useState([]);
  const [filter, setFilter] = useState('All');

  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [version, setVersion] = useState(0);

  const isProposal = section === 'proposals';

  const endpoint = `/${role}/${section}`;

  const projectId = isProposal ? params.get('project') : null;

  const statusKey = isProposal
    ? 'Proposal_Status'
    : 'Assignment_Status';

  const filters = isProposal
    ? ['All', 'Pending', 'Accepted', 'Rejected', 'Withdrawn']
    : ['All', 'Assigned', 'In Progress', 'Completed', 'Cancelled'];

  // LOAD DATABASE RECORDS

  useEffect(() => {

    const controller = new AbortController();

    async function loadRecords() {

      try {

        setLoading(true);
        setReady(false);
        setError('');

        const data = await request(
          endpoint,
          token,
          'GET',
          controller.signal
        );

        const items = data[section];

        if (!Array.isArray(items)) {
          throw new Error('Invalid API response');
        }

        if (!controller.signal.aborted) {
          setRecords(items);
          setReady(true);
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

    loadRecords();

    return () => controller.abort();

  }, [endpoint, section, token, version]);

  // ACCEPT, REJECT OR COMPLETE

  async function performAction(id, action) {

    if (saving || loading || !ready || role !== 'client') {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this ${isProposal ? 'proposal' : 'project'}?`
    );

    if (!confirmed) return;

    setSaving(true);
    setError('');
    setMessage('');

    try {

      const data = await request(
        `${endpoint}/${id}/${action}`,
        token,
        'PATCH'
      );

      setMessage(data.message || 'Updated successfully');

      setReady(false);
      setLoading(true);
      setVersion(previous => previous + 1);

    } catch (err) {

      setError(err.message);

    } finally {

      setSaving(false);

    }

  }

  // FILTER RECORDS

  const scopedRecords = records.filter(item =>
    !projectId || String(item.Project_ID) === projectId
  );

  const filtered = scopedRecords.filter(item =>
    filter === 'All' || item[statusKey] === filter
  );

  const title = isProposal
    ? 'Received Proposals'
    : 'Assigned Projects';

  // LOADING

  if (loading) {

    return (
      <section className="dashboard-panel">
        <p>Loading {section}...</p>
      </section>
    );

  }

  // LOAD ERROR

  if (!ready) {

    return (
      <section className="dashboard-panel">

        {message && <p role="status">{message}</p>}

        <p role="alert">
          {error || 'Unable to load records'}
        </p>

        <button
          type="button"
          className="fm-primary-btn"
          onClick={() => setVersion(previous => previous + 1)}
        >
          Try Again
        </button>

      </section>
    );

  }

  return (
    <>

      <div className="fm-heading">

        <h1>{title}</h1>

        <p>
          View and manage your actual project records.
        </p>

      </div>

      {message && (
        <p
          className="fm-message fm-panel"
          role="status"
          style={{ color: '#15803d' }}
        >
          {message}
        </p>
      )}

      {error && (
        <p
          className="fm-message fm-panel"
          role="alert"
          style={{ color: '#dc2626' }}
        >
          {error}
        </p>
      )}

      <div className="wh-stats">

        {filters.map(status => (

          <article
            className="dashboard-stat-card"
            key={status}
          >

            <div className="dashboard-stat-icon">
              <BriefcaseBusiness size={23} />
            </div>

            <p>{status === 'All' ? 'Total' : status}</p>

            <h2>
              {status === 'All'
                ? scopedRecords.length
                : scopedRecords.filter(
                    item => item[statusKey] === status
                  ).length}
            </h2>

          </article>

        ))}

      </div>

      <section className="dashboard-panel">

        <div className="dashboard-panel-heading">

          <h2>{title}</h2>

          <button
            type="button"
            className="fm-secondary-btn"
            disabled={saving}
            onClick={() => setVersion(previous => previous + 1)}
          >
            Refresh
          </button>

        </div>

        {projectId && (
          <Link to="/demo/client/proposals">
            View all proposals
          </Link>
        )}

        <div className="proposal-filters">

          {filters.map(status => (

            <button
              type="button"
              key={status}
              className={
                filter === status
                  ? 'filter-btn active'
                  : 'filter-btn'
              }
              aria-pressed={filter === status}
              onClick={() => setFilter(status)}
            >
              {status}
            </button>

          ))}

        </div>

        <div className={
          isProposal ? 'proposal-list' : 'wh-grid'
        }>

          {filtered.map(item => (

            <article
              className={
                isProposal ? 'proposal-card' : 'wh-card'
              }
              key={
                isProposal
                  ? item.Proposal_ID
                  : item.Assignment_ID
              }
            >

              <div className="bp-card-top">

                <div className="fm-skill-icon">

                  {isProposal
                    ? <FileText size={25} />
                    : <BriefcaseBusiness size={25} />}

                </div>

                <Status value={item[statusKey]} />

              </div>

              <h2>{item.Project_Title}</h2>

              <p className="wh-description">

                {role === 'client'
                  ? `Freelancer: ${item.Freelancer_Name}`
                  : `Client: ${item.Client_Name}`}

              </p>

              {isProposal ? (

                <>

                  <small>
                    Proposal #{item.Proposal_ID}
                  </small>

                  <div className="proposal-info">

                    <div>
                      Bid: {money(item.Bid_Amount)}
                    </div>

                    <div>
                      {item.Estimated_Days} days
                    </div>

                  </div>

                  <div className="proposal-letter">

                    <h4>Cover Letter</h4>

                    <p>{item.Cover_Letter}</p>

                  </div>

                  {role === 'client' &&
                    item.Proposal_Status === 'Pending' &&
                    item.Project_Status === 'Open' && (

                    <div className="fm-actions">

                      <button
                        type="button"
                        className="fm-primary-btn"
                        disabled={
                          saving ||
                          item.Profile_Status !== 'Approved'
                        }
                        onClick={() =>
                          performAction(
                            item.Proposal_ID,
                            'accept'
                          )
                        }
                      >
                        <CheckCircle size={18} />
                        Accept Proposal
                      </button>

                      <button
                        type="button"
                        className="fm-secondary-btn"
                        disabled={saving}
                        onClick={() =>
                          performAction(
                            item.Proposal_ID,
                            'reject'
                          )
                        }
                      >
                        <XCircle size={18} />
                        Reject Proposal
                      </button>

                    </div>

                  )}

                </>

              ) : (

                <>

                  <small>
                    Assignment #{item.Assignment_ID}
                  </small>

                  <p className="wh-description">
                    {item.Description}
                  </p>

                  <div className="wh-details">

                    <div>
                      <CalendarDays size={18} />
                      Start: {item.Start_Date}
                    </div>

                    <div>
                      <CalendarDays size={18} />
                      End: {item.End_Date || 'Not completed'}
                    </div>

                    <div>
                      Deadline: {item.Deadline}
                    </div>

                  </div>

                  <div className="wh-card-footer">

                    <Wallet size={22} />

                    <div>

                      <small>Contract Value</small>

                      <h3>{money(item.Bid_Amount)}</h3>

                    </div>

                  </div>

                  {role === 'client' &&
                    ['Assigned', 'In Progress'].includes(
                      item.Assignment_Status
                    ) &&
                    ['Assigned', 'In Progress'].includes(
                      item.Project_Status
                    ) && (

                    <button
                      type="button"
                      className="fm-primary-btn"
                      disabled={saving}
                      onClick={() =>
                        performAction(
                          item.Assignment_ID,
                          'complete'
                        )
                      }
                    >

                      <CheckCircle size={18} />

                      Mark as Completed

                    </button>

                  )}

                </>

              )}

            </article>

          ))}

        </div>

        {filtered.length === 0 && (

          <p className="fm-empty">
            No {section} found.
          </p>

        )}

      </section>

    </>
  );

}

export default LiveWork;