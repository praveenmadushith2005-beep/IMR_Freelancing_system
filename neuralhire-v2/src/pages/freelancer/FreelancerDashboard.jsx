
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

import {
  ArrowUpRight,
  Wallet,
  BriefcaseBusiness,
  FileText,
  Star,
  Sparkles
} from 'lucide-react';

import DashboardLayout from '../../layouts/DashboardLayout.jsx';

const API_URL = import.meta.env.VITE_API_URL;

const money = amount =>
  Number(amount).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD'
  });

function FreelancerDashboard() {

  const token = sessionStorage.getItem(
    'neuralhire_token'
  );

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // LOAD ACTUAL DATABASE DATA

  useEffect(() => {

    const controller = new AbortController();

    async function loadDashboard() {

      try {

        setLoading(true);
        setError('');

        const response = await fetch(
          `${API_URL}/freelancer/dashboard`,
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
            data.message || 'Unable to load dashboard'
          );
        }

        if (
          !data.profile ||
          !data.stats ||
          !Array.isArray(data.recentProposals)
        ) {
          throw new Error('Invalid dashboard response');
        }

        setDashboard(data);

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

    loadDashboard();

    return () => controller.abort();

  }, [token]);

  // LOADING STATE

  if (loading) {
    return (
      <DashboardLayout>
        <section className="dashboard-panel">
          <p>Loading your workspace...</p>
        </section>
      </DashboardLayout>
    );
  }

  // ERROR STATE

  if (error || !dashboard) {
    return (
      <DashboardLayout>
        <section className="dashboard-panel">

          <p role="alert" style={{ color: '#dc2626' }}>
            {error || 'Dashboard unavailable'}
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

  const {
    profile,
    stats,
    recentProposals
  } = dashboard;

  // DATABASE STATISTICS

  const statCards = [
    {
      title: 'Total Earnings',
      value: money(stats.totalEarnings),
      description: 'Completed payments',
      icon: Wallet
    },
    {
      title: 'Active Projects',
      value: stats.activeProjects,
      description: 'Assigned and ongoing projects',
      icon: BriefcaseBusiness
    },
    {
      title: 'Proposals Sent',
      value: stats.proposalsSent,
      description: 'Submitted proposals',
      icon: FileText
    },
    {
      title: 'Average Rating',
      value: stats.averageRating == null
        ? 'N/A'
        : `${Number(stats.averageRating).toFixed(1)}/5`,
      description: 'Client feedback',
      icon: Star
    }
  ];

  return (
    <DashboardLayout>

      {/* WELCOME BANNER */}

      <section className="dashboard-welcome">

        <div className="dashboard-welcome-content">

          <div className="dashboard-welcome-tag">
            <Sparkles size={16} />
            YOUR AI WORKSPACE
          </div>

          <h1>
            Welcome back,
            <br />
            <span>{profile.Full_Name}.</span>
          </h1>

          <p>
            Build your future, one intelligent
            project at a time.
          </p>

          <Link
            to="/demo/freelancer/projects"
            className="dashboard-primary-btn"
          >
            Explore Projects
            <ArrowUpRight size={18} />
          </Link>

        </div>

        <img
          src="/hero.png"
          alt=""
          className="dashboard-welcome-image"
        />

      </section>

      {/* ACTUAL STATISTICS */}

      <section className="dashboard-stats">

        {statCards.map(stat => {

          const Icon = stat.icon;

          return (
            <article
              className="dashboard-stat-card"
              key={stat.title}
            >

              <div className="dashboard-stat-icon">
                <Icon size={24} />
              </div>

              <p>{stat.title}</p>

              <h2>{stat.value}</h2>

              <small>{stat.description}</small>

            </article>
          );

        })}

      </section>

      {/* RECENT PROPOSALS */}

      <section className="dashboard-panel">

        <div className="dashboard-panel-heading">

          <div>
            <h2>Recent Proposals</h2>

            <p>
              Track your latest project applications.
            </p>
          </div>

          <span className="dashboard-count">
            {stats.proposalsSent} Proposals
          </span>

        </div>

        <div className="dashboard-table-wrapper">

          <table className="dashboard-table">

            <thead>
              <tr>
                <th>Project</th>
                <th>Bid Amount</th>
                <th>Est. Days</th>
                <th>Submitted</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {recentProposals.map(proposal => (

                <tr key={proposal.Proposal_ID}>

                  <td>
                    <strong>
                      {proposal.Project_Title ||
                        'Unknown Project'}
                    </strong>
                  </td>

                  <td>
                    {money(proposal.Bid_Amount)}
                  </td>

                  <td>
                    {proposal.Estimated_Days} days
                  </td>

                  <td>
                    {String(
                      proposal.Submitted_Date || ''
                    ).slice(0, 10) || '—'}
                  </td>

                  <td>

                    <span className={
                      'dashboard-status ' +
                      String(proposal.Proposal_Status)
                        .toLowerCase()
                        .replaceAll(' ', '-')
                    }>

                      {proposal.Proposal_Status}

                    </span>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        {!recentProposals.length && (
          <p className="fm-empty">
            You have not submitted any proposals yet.
          </p>
        )}

      </section>

      <p className="dashboard-demo-notice">
        Your overview is connected to the database.
        Other workspace modules are being integrated.
      </p>

    </DashboardLayout>
  );
}

export default FreelancerDashboard;
