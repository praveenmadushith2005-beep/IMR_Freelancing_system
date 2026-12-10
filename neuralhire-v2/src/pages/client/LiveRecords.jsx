import { useState, useEffect } from 'react';
import { Wallet, Star, Receipt } from 'lucide-react';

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

async function request(path, token, method = 'GET', body, signal) {

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: body === undefined
      ? undefined
      : JSON.stringify(body),
    signal
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }

  return data;
}

// REVIEW FORM

function ReviewForm({ assignment, role, saving, onSave }) {

  const [rating, setRating] = useState('5');
  const [comment, setComment] = useState('');

  return (
    <article className="proposal-card">

      <h3>{assignment.Project_Title}</h3>

      <p className="wh-description">
        Review: {role === 'client'
          ? assignment.Freelancer_Name
          : assignment.Client_Name}
      </p>

      <form
        className="fm-form"
        onSubmit={event => {
          event.preventDefault();

          if (saving || !comment.trim()) return;

          onSave({
            Assignment_ID: Number(assignment.Assignment_ID),
            Rating: Number(rating),
            Comment: comment.trim()
          });
        }}
      >

        <label>
          Rating

          <select
            value={rating}
            disabled={saving}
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
          Your Review

          <textarea
            rows={4}
            value={comment}
            maxLength={2000}
            disabled={saving}
            onChange={event => setComment(event.target.value)}
            placeholder="Describe your experience"
            required
          />

        </label>

        <button
          type="submit"
          className="fm-primary-btn"
          disabled={saving || !comment.trim()}
        >
          <Star size={18} />

          {saving ? 'Saving...' : 'Submit Review'}

        </button>

      </form>

    </article>
  );
}

// SHARED PAYMENTS AND REVIEWS COMPONENT

function LiveRecords({ role, section }) {

  const token = sessionStorage.getItem('neuralhire_token');

  const isClient = role === 'client';
  const isPayment = section === 'payments';

  const endpoint = `/${role}/${section}`;

  const reviewerType = isClient
    ? 'Client'
    : 'Freelancer';

  const [records, setRecords] = useState([]);
  const [available, setAvailable] = useState([]);

  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [filter, setFilter] = useState('All');
  const [version, setVersion] = useState(0);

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
          undefined,
          controller.signal
        );

        const items = data[section];

        const availableItems = isPayment
          ? data.payableAssignments
          : data.reviewableAssignments;

        if (
          !Array.isArray(items) ||
          !Array.isArray(availableItems)
        ) {
          throw new Error('Invalid API response');
        }

        if (!controller.signal.aborted) {
          setRecords(items);
          setAvailable(availableItems);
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

  }, [endpoint, token, section, isPayment, version]);

  // SAVE PAYMENT OR REVIEW

  async function saveRecord(body) {

    if (saving || loading || !ready) return;

    setSaving(true);
    setMessage('');
    setError('');

    try {

      const data = await request(
        endpoint,
        token,
        'POST',
        body
      );

      setMessage(data.message || 'Record saved successfully');

      setReady(false);
      setLoading(true);
      setVersion(previous => previous + 1);

    } catch (err) {

      setError(err.message);

    } finally {

      setSaving(false);

    }

  }

  // RECORD SIMULATED PAYMENT

  function recordPayment(assignment) {

    if (!isClient || saving || !ready) return;

    const confirmed = window.confirm(
      `Record a simulated payment of ${
        money(assignment.Outstanding_Amount)
      }? No real money will be transferred.`
    );

    if (!confirmed) return;

    saveRecord({
      Assignment_ID: Number(assignment.Assignment_ID)
    });

  }

  // CALCULATE PAYMENT STATISTICS

  const completedTotal = records
    .filter(item => item.Payment_Status === 'Completed')
    .reduce((sum, item) => sum + Number(item.Amount), 0);

  const pendingTotal = records
    .filter(item => item.Payment_Status === 'Pending')
    .reduce((sum, item) => sum + Number(item.Amount), 0);

  // FILTER RECORDS

  const filters = isPayment
    ? ['All', 'Completed', 'Pending', 'Failed', 'Refunded']
    : ['All', 'Received', 'Submitted'];

  const filtered = records.filter(item => {

    if (filter === 'All') return true;

    if (isPayment) {
      return item.Payment_Status === filter;
    }

    if (filter === 'Submitted') {
      return item.Reviewer_Type === reviewerType;
    }

    return item.Reviewer_Type !== reviewerType;

  });

  // LOADING

  if (loading) {
    return (
      <section className="dashboard-panel">
        <p>Loading {section}...</p>
      </section>
    );
  }

  // ERROR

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

        <h1>{isPayment ? 'Payments' : 'Reviews'}</h1>

        <p>
          {isPayment
            ? 'Track your project payment records.'
            : 'Manage project ratings and feedback.'}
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

      {/* PAYMENT STATISTICS */}

      {isPayment && (

        <>

          <p className="dashboard-demo-notice">
            Coursework payment records only.
            No real money is transferred.
          </p>

          <div className="wh-stats wh-three">

            {[
              [
                isClient ? 'Total Spent' : 'Total Earnings',
                money(completedTotal),
                Wallet
              ],
              ['Pending Payments', money(pendingTotal), Receipt],
              ['Transactions', records.length, Receipt]
            ].map(([title, value, Icon]) => (

              <article
                className="dashboard-stat-card"
                key={title}
              >

                <div className="dashboard-stat-icon">
                  <Icon size={24} />
                </div>

                <p>{title}</p>

                <h2>{value}</h2>

              </article>

            ))}

          </div>

        </>

      )}

      {/* RECORD SIMULATED PAYMENTS */}

      {isPayment && isClient && (

        <section className="dashboard-panel fm-panel">

          <div className="dashboard-panel-heading">
            <h2>Outstanding Project Payments</h2>
          </div>

          <div className="proposal-list">

            {available.map(assignment => (

              <article
                className="proposal-card"
                key={assignment.Assignment_ID}
              >

                <h3>{assignment.Project_Title}</h3>

                <p className="wh-description">
                  Freelancer: {assignment.Freelancer_Name}
                </p>

                <p>
                  Contract: {money(assignment.Bid_Amount)}
                </p>

                <p>
                  Already Paid: {money(assignment.Paid_Amount)}
                </p>

                <h3>
                  Balance: {money(assignment.Outstanding_Amount)}
                </h3>

                <button
                  type="button"
                  className="fm-primary-btn"
                  disabled={saving}
                  onClick={() => recordPayment(assignment)}
                >
                  <Wallet size={18} />

                  Record Simulated Payment

                </button>

              </article>

            ))}

          </div>

          {!available.length && (
            <p className="fm-empty">
              No completed projects awaiting payment.
            </p>
          )}

        </section>

      )}

      {/* SUBMIT REVIEWS */}

      {!isPayment && (

        <section className="dashboard-panel fm-panel">

          <div className="dashboard-panel-heading">
            <h2>Write a Review</h2>
          </div>

          <div className="proposal-list">

            {available.map(assignment => (

              <ReviewForm
                key={assignment.Assignment_ID}
                assignment={assignment}
                role={role}
                saving={saving}
                onSave={saveRecord}
              />

            ))}

          </div>

          {!available.length && (
            <p className="fm-empty">
              No completed projects awaiting your review.
            </p>
          )}

        </section>

      )}

      {/* RECORD HISTORY */}

      <section className="dashboard-panel">

        <div className="dashboard-panel-heading">

          <h2>
            {isPayment ? 'Payment History' : 'Review History'}
          </h2>

          <button
            type="button"
            className="fm-secondary-btn"
            disabled={saving}
            onClick={() => setVersion(previous => previous + 1)}
          >
            Refresh
          </button>

        </div>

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
              onClick={() => setFilter(status)}
            >
              {status}
            </button>

          ))}

        </div>

        {isPayment ? (

          <div className="dashboard-table-wrapper">

            <table className="dashboard-table">

              <thead>
                <tr>
                  <th>Project</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>

                {filtered.map(payment => (

                  <tr key={payment.Payment_ID}>

                    <td>{payment.Project_Title}</td>

                    <td>{money(payment.Amount)}</td>

                    <td>{payment.Payment_Method}</td>

                    <td>{payment.Payment_Date || '—'}</td>

                    <td>
                      <Status value={payment.Payment_Status} />
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        ) : (

          <div className="proposal-list">

            {filtered.map(review => (

              <article
                className="proposal-card"
                key={review.Review_ID}
              >

                <h3>{review.Project_Title}</h3>

                <p className="wh-description">
                  {review.Reviewer_Type === reviewerType
                    ? 'Submitted Review'
                    : 'Received Review'}
                </p>

                <div
                  className="wh-stars"
                  aria-label={`${review.Rating} out of 5 stars`}
                >

                  {[1, 2, 3, 4, 5].map(number => (

                    <Star
                      key={number}
                      size={20}
                      color="#EAB308"
                      fill={
                        number <= review.Rating
                          ? '#EAB308'
                          : 'none'
                      }
                    />

                  ))}

                </div>

                <p>From: {review.Reviewer_Name}</p>

                <p>To: {review.Reviewed_Name}</p>

                <p className="wh-description">
                  {review.Comment}
                </p>

                <small>{review.Review_Date}</small>

              </article>

            ))}

          </div>

        )}

        {!filtered.length && (
          <p className="fm-empty">
            No records found.
          </p>
        )}

      </section>

    </>
  );
}

export default LiveRecords;