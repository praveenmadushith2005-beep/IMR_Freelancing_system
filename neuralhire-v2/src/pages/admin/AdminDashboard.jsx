
import { useState, useEffect } from 'react';

import {
  Link,
  Navigate,
  useParams
} from 'react-router-dom';

import {
  Users,
  Building2,
  BriefcaseBusiness,
  Wallet,
  FileText,
  BrainCircuit,
  Layers,
  Star,
  ShieldCheck,
  Search,
  ArrowUpRight
} from 'lucide-react';

import AdminLayout from '../../layouts/AdminLayout.jsx';

import { adminRequest } from './adminApi.js';

import AdminManagement from './AdminManagement.jsx';
import AdminApprovals from './AdminApprovals.jsx';

import '../../styles/admin.css';

// MONEY FORMAT

const money = amount =>
  Number(amount || 0).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD'
  });

// STATUS COMPONENT

function Status({ value }) {

  return (
    <span
      className={
        'dashboard-status ' +
        String(value)
          .toLowerCase()
          .replaceAll(' ', '-')
      }
    >
      {value}
    </span>
  );
}

// REUSABLE SEARCHABLE TABLE

function AdminTable({
  title,
  rows,
  columns,
  idKey
}) {

  const [search, setSearch] = useState('');

  const keyword = search
    .trim()
    .toLowerCase();

  const filtered = rows.filter(row =>
    columns.some(column =>
      String(row[column.key] ?? '')
        .toLowerCase()
        .includes(keyword)
    )
  );

  return (
    <section className="dashboard-panel">

      <div className="dashboard-panel-heading">

        <div>
          <h2>{title}</h2>
          <p>View platform records.</p>
        </div>

        <span className="dashboard-count">
          {filtered.length} Records
        </span>

      </div>

      <div className="ad-search">

        <Search size={20} />

        <input
          type="search"
          aria-label={`Search ${title}`}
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

              {columns.map(column => (
                <th key={column.key}>
                  {column.label}
                </th>
              ))}

            </tr>
          </thead>

          <tbody>

            {filtered.map(row => (

              <tr key={row[idKey]}>

                {columns.map(column => (

                  <td key={column.key}>

                    {column.type === 'money'
                      ? money(row[column.key])
                      : column.type === 'status'
                        ? (
                          <Status
                            value={row[column.key]}
                          />
                        )
                        : row[column.key] ?? '—'}

                  </td>

                ))}

              </tr>

            ))}

          </tbody>

        </table>

      </div>

      {!filtered.length && (
        <p className="fm-empty">
          No matching records found.
        </p>
      )}

    </section>
  );
}

// STATISTICS CARD

function StatCard({
  title,
  value,
  icon: Icon
}) {

  return (
    <article className="dashboard-stat-card">

      <div className="dashboard-stat-icon">
        <Icon size={24} />
      </div>

      <p>{title}</p>
      <h2>{value}</h2>

    </article>
  );
}

// MAIN ADMIN DASHBOARD

function AdminDashboardContent({
  workspace,
  refresh,
  message
}) {

  const { section = 'overview' } = useParams();

  const {
  projects,
  myServices,
  myProposals,
  myAssignments,
  myPayments,
  myReviews,
  allFreelancers,
  clients: clientRecords,
  skillCatalog: skills
} = workspace;

  // EXISTING DEMO DATA

  const clients = clientRecords.map(client => ({

    ...client,

    Total_Projects: projects.filter(
      p => p.Client_ID === client.Client_ID
    ).length

  }));

  const projectName = id =>
    projects.find(
      p => p.Project_ID === id
    )?.Title || 'Unknown Project';

  const freelancerName = id =>
    allFreelancers.find(
      f => f.Freelancer_ID === id
    )?.Full_Name || `Freelancer #${id}`;

  const skillName = id =>
    skills.find(
      s => s.Skill_ID === id
    )?.Skill_Name || 'Unknown Skill';

  const assignmentProject = id => {

    const assignment = myAssignments.find(
      a => a.Assignment_ID === id
    );

    return projectName(
      assignment?.Project_ID
    );

  };

  // PLATFORM STATISTICS

  const completedPayments = myPayments
    .filter(
      p => p.Payment_Status === 'Completed'
    )
    .reduce(
      (sum, p) => sum + Number(p.Amount),
      0
    );

  const pendingPayments = myPayments
    .filter(
      p => p.Payment_Status === 'Pending'
    )
    .reduce(
      (sum, p) => sum + Number(p.Amount),
      0
    );

  const averageRating = myReviews.length

    ? myReviews.reduce(
        (sum, r) => sum + Number(r.Rating),
        0
      ) / myReviews.length

    : 0;

  const stats = [

    {
      title: 'Total Freelancers',
      value: allFreelancers.length,
      icon: Users
    },

    {
      title: 'Total Clients',
      value: clients.length,
      icon: Building2
    },

    {
      title: 'Total Projects',
      value: projects.length,
      icon: BriefcaseBusiness
    },

    {
      title: 'Completed Payments',
      value: money(completedPayments),
      icon: Wallet
    },

    {
      title: 'AI Skills',
      value: skills.length,
      icon: BrainCircuit
    },

    {
      title: 'AI Services',
      value: myServices.length,
      icon: Layers
    },

    {
      title: 'Proposals',
      value: myProposals.length,
      icon: FileText
    },

    {
      title: 'Average Review Rating',
      value: myReviews.length
        ? `${averageRating.toFixed(1)}/5`
        : 'N/A',
      icon: Star
    }

  ];

  // PROJECT STATUS REPORT

  const projectStatuses = [

    'Open',
    'Assigned',
    'In Progress',
    'Completed',
    'Cancelled'

  ].map(status => ({

    status,

    count: projects.filter(
      p => p.Status === status
    ).length

  }));

  // DATA TABLE CONFIGURATION

  const tables = {

    freelancers: {

      title: 'Freelancers',

      idKey: 'Freelancer_ID',

      rows: allFreelancers,

      columns: [

        { key: 'Freelancer_ID', label: 'ID' },

        { key: 'Full_Name', label: 'Full Name' },

        {
          key: 'Specialization',
          label: 'Specialization'
        },

        {
          key: 'Hourly_Rate',
          label: 'Hourly Rate',
          type: 'money'
        },

        {
          key: 'Experience_Years',
          label: 'Experience (Years)'
        },

        {
          key: 'Profile_Status',
          label: 'Status',
          type: 'status'
        }

      ]

    },

    clients: {

      title: 'Clients',

      idKey: 'Client_ID',

      rows: clients,

      columns: [

        { key: 'Client_ID', label: 'ID' },

        {
          key: 'Full_Name',
          label: 'Client Name'
        },

        {
          key: 'Total_Projects',
          label: 'Total Projects'
        }

      ]

    },

    skills: {

      title: 'AI Skills',

      idKey: 'Skill_ID',

      rows: skills,

      columns: [

        { key: 'Skill_ID', label: 'ID' },

        { key: 'Skill_Name', label: 'Skill Name' },

        { key: 'Category', label: 'Category' },

        { key: 'Description', label: 'Description' }

      ]

    },

    services: {

      title: 'AI Services',

      idKey: 'Service_ID',

      rows: myServices.map(service => ({

        ...service,

        Freelancer_Name: freelancerName(
          service.Freelancer_ID
        ),

        Skill_Name: skillName(
          service.Skill_ID
        )

      })),

      columns: [

        { key: 'Service_ID', label: 'ID' },

        { key: 'Service_Title', label: 'Service' },

        {
          key: 'Freelancer_Name',
          label: 'Freelancer'
        },

        { key: 'Skill_Name', label: 'AI Skill' },

        {
          key: 'Base_Price',
          label: 'Base Price',
          type: 'money'
        },

        {
          key: 'Delivery_Days',
          label: 'Delivery Days'
        }

      ]

    },

    projects: {

      title: 'Projects',

      idKey: 'Project_ID',

      rows: projects,

      columns: [

        { key: 'Project_ID', label: 'ID' },

        { key: 'Title', label: 'Project' },

        { key: 'Client_ID', label: 'Client ID' },

        {
          key: 'Budget',
          label: 'Budget',
          type: 'money'
        },

        { key: 'Deadline', label: 'Deadline' },

        {
          key: 'Status',
          label: 'Status',
          type: 'status'
        }

      ]

    },

    proposals: {

      title: 'Proposals',

      idKey: 'Proposal_ID',

      rows: myProposals.map(proposal => ({

        ...proposal,

        Project_Name: projectName(
          proposal.Project_ID
        ),

        Freelancer_Name: freelancerName(
          proposal.Freelancer_ID
        )

      })),

      columns: [

        { key: 'Proposal_ID', label: 'ID' },

        { key: 'Project_Name', label: 'Project' },

        {
          key: 'Freelancer_Name',
          label: 'Freelancer'
        },

        {
          key: 'Bid_Amount',
          label: 'Bid',
          type: 'money'
        },

        { key: 'Estimated_Days', label: 'Days' },

        {
          key: 'Proposal_Status',
          label: 'Status',
          type: 'status'
        }

      ]

    },

    assignments: {

      title: 'Project Assignments',

      idKey: 'Assignment_ID',

      rows: myAssignments.map(assignment => ({

        ...assignment,

        Project_Name: projectName(
          assignment.Project_ID
        ),

        Freelancer_Name: freelancerName(
          assignment.Freelancer_ID
        )

      })),

      columns: [

        { key: 'Assignment_ID', label: 'ID' },

        { key: 'Project_Name', label: 'Project' },

        {
          key: 'Freelancer_Name',
          label: 'Freelancer'
        },

        { key: 'Start_Date', label: 'Start Date' },

        { key: 'End_Date', label: 'End Date' },

        {
          key: 'Assignment_Status',
          label: 'Status',
          type: 'status'
        }

      ]

    },

    payments: {

      title: 'Payments',

      idKey: 'Payment_ID',

      rows: myPayments.map(payment => ({

        ...payment,

        Project_Name: assignmentProject(
          payment.Assignment_ID
        )

      })),

      columns: [

        { key: 'Payment_ID', label: 'ID' },

        { key: 'Project_Name', label: 'Project' },

        {
          key: 'Amount',
          label: 'Amount',
          type: 'money'
        },

        {
          key: 'Payment_Method',
          label: 'Method'
        },

        { key: 'Payment_Date', label: 'Date' },

        {
          key: 'Payment_Status',
          label: 'Status',
          type: 'status'
        }

      ]

    },

    reviews: {

      title: 'Reviews',

      idKey: 'Review_ID',

      rows: myReviews.map(review => ({

        ...review,

        Project_Name: assignmentProject(
          review.Assignment_ID
        )

      })),

      columns: [

        { key: 'Review_ID', label: 'ID' },

        { key: 'Project_Name', label: 'Project' },

        { key: 'Reviewer_Type', label: 'Reviewer' },

        { key: 'Rating', label: 'Rating / 5' },

        { key: 'Comment', label: 'Comment' },

        { key: 'Review_Date', label: 'Date' }

      ]

    }

  };

  // INVALID PAGE REDIRECTION

  if (

    section !== 'overview' &&

    section !== 'reports' &&

    !Object.hasOwn(tables, section)

  ) {

    return (
      <Navigate
        to="/demo/admin"
        replace
      />
    );

  }

  // PAGE TITLE

  const title = section === 'overview'

    ? 'Overview'

    : section === 'reports'

      ? 'Platform Reports'

      : tables[section].title;

  // MAIN UI

  return (
    <AdminLayout title={title}>

      <div className="fm-heading">

        <h1>{title}</h1>

        <p>
          Monitor the NeuralHire platform
          from your admin workspace.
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

<div className="cl-toolbar">

  <button
    type="button"
    className="fm-secondary-btn"
    onClick={() => refresh()}
  >
    Refresh Data
  </button>

</div>

      {/* ADMIN OVERVIEW */}

      {section === 'overview' && (

        <>

          <section className="dashboard-welcome">

            <div className="dashboard-welcome-content">

              <div className="dashboard-welcome-tag">

                <ShieldCheck size={16} />

                PLATFORM CONTROL CENTER

              </div>

              <h1>
                Welcome,
                <span> Admin.</span>
              </h1>

              <p>
                Monitor your intelligent
                freelance ecosystem.
              </p>

              <Link
                to="/demo/admin/reports"
                className="dashboard-primary-btn"
              >

                View Reports

                <ArrowUpRight size={18} />

              </Link>

            </div>

            <img
              src="/hero.png"
              alt=""
              className="dashboard-welcome-image"
            />

          </section>

          <div className="dashboard-stats">

            {stats.map(stat => (

              <StatCard
                key={stat.title}
                {...stat}
              />

            ))}

          </div>

          <section className="dashboard-panel">

            <div className="dashboard-panel-heading">

              <h2>Recent Projects</h2>

              <Link to="/demo/admin/projects">
                View All
              </Link>

            </div>

            {projects.slice(-5).reverse().map(project => (

              <div
                className="ad-list-row"
                key={project.Project_ID}
              >

                <strong>
                  {project.Title}
                </strong>

                <span>
                  {money(project.Budget)}
                </span>

                <Status value={project.Status} />

              </div>

            ))}

            {!projects.length && (

              <p className="fm-empty">
                No projects available.
              </p>

            )}

          </section>

        </>

      )}

      {/* DATABASE-CONNECTED FREELANCER APPROVAL */}

      {section === 'freelancers' && (

        <AdminApprovals />

      )}

      {/* EXISTING CLIENT AND SKILL MANAGEMENT */}

      {['clients', 'skills'].includes(section) && (

        <AdminManagement
  key={section}
  section={section}
  workspace={workspace}
  refresh={refresh}
/>

      )}

      {/* OTHER MONITORING TABLES */}

      {Object.hasOwn(tables, section) &&

        !['freelancers', 'clients', 'skills']
          .includes(section) && (

          <AdminTable
            key={section}
            {...tables[section]}
          />

        )}

      {/* REPORTS */}

      {section === 'reports' && (

        <>

          <div className="dashboard-stats">

            <StatCard
              title="Completed Payments"
              value={money(completedPayments)}
              icon={Wallet}
            />

            <StatCard
              title="Pending Payments"
              value={money(pendingPayments)}
              icon={Wallet}
            />

            <StatCard
              title="Total Assignments"
              value={myAssignments.length}
              icon={BriefcaseBusiness}
            />

            <StatCard
              title="Total Reviews"
              value={myReviews.length}
              icon={Star}
            />

          </div>

          <div className="ad-report-grid">

            {/* PROJECT REPORT */}

            <section className="dashboard-panel">

              <div className="dashboard-panel-heading">

                <h2>Project Status Report</h2>

              </div>

              {projectStatuses.map(item => (

                <div
                  className="ad-report-row"
                  key={item.status}
                >

                  <div className="ad-report-label">

                    <span>
                      {item.status}
                    </span>

                    <strong>
                      {item.count}
                    </strong>

                  </div>

                  <div className="ad-progress-track">

                    <div
                      className="ad-progress-fill"
                      style={{
                        width: `${
                          projects.length

                            ? item.count /
                              projects.length * 100

                            : 0
                        }%`
                      }}
                    />

                  </div>

                </div>

              ))}

            </section>

            {/* PROPOSAL REPORT */}

            <section className="dashboard-panel">

              <div className="dashboard-panel-heading">

                <h2>Proposal Report</h2>

              </div>

              {[

                'Pending',
                'Accepted',
                'Rejected',
                'Withdrawn'

              ].map(status => {

                const count = myProposals.filter(

                  p => p.Proposal_Status === status

                ).length;

                return (

                  <div
                    className="ad-report-row"
                    key={status}
                  >

                    <div className="ad-report-label">

                      <span>
                        {status}
                      </span>

                      <strong>
                        {count}
                      </strong>

                    </div>

                    <div className="ad-progress-track">

                      <div
                        className="ad-progress-fill"
                        style={{
                          width: `${
                            myProposals.length

                              ? count /
                                myProposals.length * 100

                              : 0
                          }%`
                        }}
                      />

                    </div>

                  </div>

                );

              })}

            </section>

          </div>

        </>

      )}

      

      <p className="dashboard-demo-notice">

  This workspace displays live database records.
  Payment records are for coursework demonstration.

</p>

    </AdminLayout>
  );

}

function AdminWorkspace() {

  const [workspace, setWorkspace] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  const [message, setMessage] = useState('');

  const [version, setVersion] = useState(0);

  useEffect(() => {

    const controller = new AbortController();

    async function loadWorkspace() {

      try {

        setLoading(true);
        setError('');

        const data = await adminRequest(
          '/workspace',
          'GET',
          undefined,
          controller.signal
        );

        const requiredKeys = [
          'projects',
          'myServices',
          'myProposals',
          'myAssignments',
          'myPayments',
          'myReviews',
          'allFreelancers',
          'clients',
          'skillCatalog'
        ];

        if (
          !requiredKeys.every(
            key => Array.isArray(data[key])
          )
        ) {
          throw new Error(
            'Invalid admin workspace response'
          );
        }

        if (!controller.signal.aborted) {
          setWorkspace(data);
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

    loadWorkspace();

    return () => controller.abort();

  }, [version]);

  function refresh(successMessage = '') {

    setMessage(successMessage);

    setLoading(true);

    setVersion(previous => previous + 1);

  }

  if (loading) {

    return (
      <AdminLayout title="Admin Workspace">

        <section className="dashboard-panel">

          <p>Loading database records...</p>

        </section>

      </AdminLayout>
    );

  }

  if (error || !workspace) {

    return (
      <AdminLayout title="Admin Workspace">

        <section className="dashboard-panel">

          {message && <p>{message}</p>}

          <p role="alert">
            {error || 'Unable to load workspace'}
          </p>

          <button
            type="button"
            className="fm-primary-btn"
            onClick={() => refresh(message)}
          >
            Try Again
          </button>

        </section>

      </AdminLayout>
    );

  }

  return (
    <AdminDashboardContent
      workspace={workspace}
      refresh={refresh}
      message={message}
    />
  );

}

function AdminDashboard() {

  const { section = 'overview' } = useParams();

  return <AdminWorkspace key={section} />;

}

export default AdminDashboard;
