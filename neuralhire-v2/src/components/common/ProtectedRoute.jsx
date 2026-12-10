import { useState, useEffect } from 'react';

import {
  Navigate,
  Outlet,
  useNavigate
} from 'react-router-dom';

function ProtectedRoute({ role }) {

  const navigate = useNavigate();

  const token = sessionStorage.getItem(
    'neuralhire_token'
  );

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // ==========================================
  // VERIFY USER SESSION
  // ==========================================

  useEffect(() => {

    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    async function verifyUser() {

      setLoading(true);
      setError('');
      setUser(null);

      try {

        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            },
            signal: controller.signal
          }
        );

        if (controller.signal.aborted) return;

        // INVALID OR EXPIRED TOKEN

        if (
          response.status === 401 ||
          response.status === 403
        ) {

          sessionStorage.removeItem(
            'neuralhire_token'
          );

          setUser(null);

          return;

        }

        if (!response.ok) {

          throw new Error(
            'Unable to verify your session'
          );

        }

        const data = await response.json();

        if (controller.signal.aborted) return;

        // VALIDATE USER ROLE

        if (
          !data.user ||
          !['freelancer', 'client', 'admin']
            .includes(data.user.role)
        ) {

          sessionStorage.removeItem(
            'neuralhire_token'
          );

          setUser(null);

          return;

        }

        setUser(data.user);

      } catch (err) {

        if (!controller.signal.aborted) {

          setError(
            err.message ||
            'Session verification failed'
          );

        }

      } finally {

        if (!controller.signal.aborted) {

          setLoading(false);

        }

      }

    }

    verifyUser();

    return () => controller.abort();

  }, [token]);

  // ==========================================
  // LOGOUT
  // ==========================================

  function logout() {

    sessionStorage.removeItem(
      'neuralhire_token'
    );

    setUser(null);

    navigate('/login', {
      replace: true
    });

  }

  // ==========================================
  // AUTHENTICATION CHECK
  // ==========================================

  if (!token) {

    return (
      <Navigate
        to="/login"
        replace
      />
    );

  }

  if (loading) {

    return (
      <div
        role="status"
        style={{
          padding: '30px',
          textAlign: 'center'
        }}
      >
        Verifying your session...
      </div>
    );

  }

  // ==========================================
  // SESSION ERROR
  // ==========================================

  if (error) {

    return (
      <div
        role="alert"
        style={{
          padding: '30px',
          textAlign: 'center'
        }}
      >

        <p>{error}</p>

        <button
          type="button"
          className="fm-primary-btn"
          onClick={logout}
        >
          Return to Login
        </button>

      </div>
    );

  }

  if (!user) {

    return (
      <Navigate
        to="/login"
        replace
      />
    );

  }

  // ==========================================
  // ROLE AUTHORIZATION
  // ==========================================

  if (user.role !== role) {

    return (
      <Navigate
        to={`/demo/${user.role}`}
        replace
      />
    );

  }

  // ==========================================
  // RENDER PROTECTED WORKSPACE
  // ==========================================

  return (
    <Outlet
      context={{
        user,

        updateUserName: name => {

          setUser(previous =>
            previous
              ? { ...previous, name }
              : previous
          );

        }
      }}
    />
  );

}

export default ProtectedRoute;