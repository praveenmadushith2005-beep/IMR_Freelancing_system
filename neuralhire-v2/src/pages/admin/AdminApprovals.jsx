
import { useState, useEffect } from 'react';
import { CheckCircle } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL;

function AdminApprovals() {

  const [freelancers, setFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {

    const controller = new AbortController();

    async function loadFreelancers() {

      try {

        const token = sessionStorage.getItem(
          'neuralhire_token'
        );

        const response = await fetch(
          `${API_URL}/admin/freelancers`,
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
            data.message || 'Unable to load freelancers'
          );
        }

        setFreelancers(data.freelancers);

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

    loadFreelancers();

    return () => controller.abort();

  }, []);

  async function approveFreelancer(id) {

    if (busyId !== null) return;

    setBusyId(id);
    setError('');
    setMessage('');

    try {

      const token = sessionStorage.getItem(
        'neuralhire_token'
      );

      const response = await fetch(
        `${API_URL}/admin/freelancers/${id}/approve`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Approval failed'
        );
      }

      setFreelancers(previous =>
        previous.map(freelancer =>
          freelancer.Freelancer_ID === id
            ? {
                ...freelancer,
                Profile_Status: 'Approved'
              }
            : freelancer
        )
      );

      setMessage(data.message);

    } catch (err) {

      setError(err.message);

    } finally {

      setBusyId(null);

    }

  }

  const pendingCount = freelancers.filter(
    f => f.Profile_Status === 'Pending'
  ).length;

  const approvedCount = freelancers.filter(
    f => f.Profile_Status === 'Approved'
  ).length;

  return (

    <section className="dashboard-panel">

      <div className="fm-heading">
        <h2>Freelancer Management</h2>
        <p>Manage registered freelancer accounts.</p>
      </div>

      {loading && (
        <p>Loading freelancers...</p>
      )}

      {error && (
        <p
          role="alert"
          style={{ color: '#dc2626' }}
        >
          {error}
        </p>
      )}

      {message && (
        <p
          role="status"
          className="fm-message"
          style={{ color: '#15803d' }}
        >
          {message}
        </p>
      )}

      {!loading && (

        <>

          <div className="dashboard-stats">

            <div className="dashboard-stat-card">
              <p>Total Freelancers</p>
              <h2>{freelancers.length}</h2>
            </div>

            <div className="dashboard-stat-card">
              <p>Pending Approval</p>
              <h2>{pendingCount}</h2>
            </div>

            <div className="dashboard-stat-card">
              <p>Approved Freelancers</p>
              <h2>{approvedCount}</h2>
            </div>

          </div>

          <div style={{ overflowX: 'auto' }}>

            <table className="dashboard-table">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {freelancers.map(freelancer => (

                  <tr key={freelancer.Freelancer_ID}>

                    <td>
                      {freelancer.Freelancer_ID}
                    </td>

                    <td>
                      {freelancer.Full_Name}
                    </td>

                    <td>
                      {freelancer.Email}
                    </td>

                    <td>
                      <span
                        style={{
                          color:
                            freelancer.Profile_Status === 'Approved'
                              ? '#15803d'
                              : '#b45309'
                        }}
                      >
                        {freelancer.Profile_Status}
                      </span>
                    </td>

                    <td>

                      {freelancer.Profile_Status === 'Pending' ? (

                        <button
                          type="button"
                          className="fm-primary-btn"
                          disabled={busyId !== null}
                          onClick={() =>
                            approveFreelancer(
                              freelancer.Freelancer_ID
                            )
                          }
                        >

                          <CheckCircle size={16} />

                          {busyId === freelancer.Freelancer_ID
                            ? 'Approving...'
                            : 'Approve'}

                        </button>

                      ) : (

                        <span>—</span>

                      )}

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </>

      )}

    </section>

  );

}

export default AdminApprovals;
