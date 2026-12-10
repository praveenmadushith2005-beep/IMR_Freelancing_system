
import './App.css';
import './styles/freelancer.css';
import ScrollToTop from './components/common/ScrollToTop.jsx';

import {
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

/* PUBLIC */

import Home from './pages/public/Home.jsx';
import Marketplace from './pages/public/Marketplace.jsx';

/* AUTHENTICATION */

import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';

import ProtectedRoute from './components/common/ProtectedRoute.jsx';

/* FREELANCER */

import FreelancerDashboard from './pages/freelancer/FreelancerDashboard.jsx';

import MyProfile from './pages/freelancer/MyProfile.jsx';
import MySkills from './pages/freelancer/MySkills.jsx';
import MyServices from './pages/freelancer/MyServices.jsx';

import BrowseProjects from './pages/freelancer/BrowseProjects.jsx';
import MyProposals from './pages/freelancer/MyProposals.jsx';

import AssignedProjects from './pages/freelancer/AssignedProjects.jsx';
import PaymentHistory from './pages/freelancer/PaymentHistory.jsx';
import Reviews from './pages/freelancer/Reviews.jsx';

/* CLIENT */

import ClientDashboard from './pages/client/ClientDashboard.jsx';

/* ADMIN */

import AdminDashboard from './pages/admin/AdminDashboard.jsx';

/* CONTEXT */

import {
  FreelancerProvider
} from './context/FreelancerContext.jsx';

function App() {

  return (
    <FreelancerProvider>
       <ScrollToTop />
      <Routes>

        {/* PUBLIC ROUTES */}

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/marketplace"
          element={<Marketplace />}
        />

        {/* AUTHENTICATION */}

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        {/* PROTECTED FREELANCER ROUTES */}

        <Route
          element={
            <ProtectedRoute role="freelancer" />
          }
        >

          <Route
            path="/demo/freelancer"
            element={<FreelancerDashboard />}
          />

          <Route
            path="/demo/freelancer/profile"
            element={<MyProfile />}
          />

          <Route
            path="/demo/freelancer/skills"
            element={<MySkills />}
          />

          <Route
            path="/demo/freelancer/services"
            element={<MyServices />}
          />

          <Route
            path="/demo/freelancer/projects"
            element={<BrowseProjects />}
          />

          <Route
            path="/demo/freelancer/proposals"
            element={<MyProposals />}
          />

          <Route
            path="/demo/freelancer/assignments"
            element={<AssignedProjects />}
          />

          <Route
            path="/demo/freelancer/payments"
            element={<PaymentHistory />}
          />

          <Route
            path="/demo/freelancer/reviews"
            element={<Reviews />}
          />

        </Route>

        {/* PROTECTED CLIENT ROUTES */}

        <Route
          element={
            <ProtectedRoute role="client" />
          }
        >

          <Route
            path="/demo/client"
            element={<ClientDashboard />}
          />

          <Route
            path="/demo/client/:section"
            element={<ClientDashboard />}
          />

        </Route>

        {/* PROTECTED ADMIN ROUTES */}

        <Route
          element={
            <ProtectedRoute role="admin" />
          }
        >

          <Route
            path="/demo/admin"
            element={<AdminDashboard />}
          />

          <Route
            path="/demo/admin/:section"
            element={<AdminDashboard />}
          />

        </Route>

        {/* FALLBACK */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>

    </FreelancerProvider>
  );
}

export default App;
