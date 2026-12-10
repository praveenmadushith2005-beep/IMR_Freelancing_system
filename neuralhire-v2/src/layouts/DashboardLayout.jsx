
import { useState } from 'react';

import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
  useOutletContext
} from 'react-router-dom';

import {
  LayoutDashboard,
  UserRound,
  BrainCircuit,
  Layers,
  Search,
  FileText,
  BriefcaseBusiness,
  Wallet,
  Star,
  Menu,
  X,
  House,
  LogOut
} from 'lucide-react';

import Logo from '../components/common/Logo.jsx';

import '../styles/dashboard.css';

const menuItems = [
  {
    name: 'Overview',
    icon: LayoutDashboard,
    path: '/demo/freelancer'
  },
  {
    name: 'My Profile',
    icon: UserRound,
    path: '/demo/freelancer/profile'
  },
  {
    name: 'My Skills',
    icon: BrainCircuit,
    path: '/demo/freelancer/skills'
  },
  {
    name: 'My Services',
    icon: Layers,
    path: '/demo/freelancer/services'
  },
  {
    name: 'Browse Projects',
    icon: Search,
    path: '/demo/freelancer/projects'
  },
  {
    name: 'My Proposals',
    icon: FileText,
    path: '/demo/freelancer/proposals'
  },
  {
    name: 'Assignments',
    icon: BriefcaseBusiness,
    path: '/demo/freelancer/assignments'
  },
  {
    name: 'Payments',
    icon: Wallet,
    path: '/demo/freelancer/payments'
  },
  {
    name: 'Reviews',
    icon: Star,
    path: '/demo/freelancer/reviews'
  }
];

function DashboardLayout({ children }) {

  const { user } = useOutletContext() || {};

  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const currentPage = menuItems.find(
    item => item.path === location.pathname
  )?.name || 'Overview';

  // AUTHENTICATED USER DETAILS

  const fullName = user?.name || 'Freelancer';

  const initials = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(name => name.charAt(0))
    .join('')
    .toUpperCase();

    const isLivePage = [
  '/demo/freelancer',
  '/demo/freelancer/profile',
  '/demo/freelancer/skills',
  '/demo/freelancer/services',
  '/demo/freelancer/projects',
  '/demo/freelancer/proposals',
  '/demo/freelancer/assignments',
  '/demo/freelancer/payments',
  '/demo/freelancer/reviews'
].includes(location.pathname);

  function closeSidebar() {
    setSidebarOpen(false);
  }

  // LOGOUT FUNCTION

  function logout() {

    sessionStorage.removeItem(
      'neuralhire_token'
    );

    setSidebarOpen(false);

    navigate('/login', {
      replace: true
    });

  }

  return (
    <div className="dashboard-layout">

      {/* MOBILE OVERLAY */}

      {sidebarOpen && (
        <button
          type="button"
          className="dashboard-overlay"
          aria-label="Close sidebar"
          onClick={closeSidebar}
        />
      )}

      {/* SIDEBAR */}

      <aside className={
        sidebarOpen
          ? 'dashboard-sidebar sidebar-open'
          : 'dashboard-sidebar'
      }>

        <div className="dashboard-logo">

          <Link to="/">
            <Logo />
          </Link>

          <button
            type="button"
            className="sidebar-close"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>

        </div>

        <div className="workspace-label">
          FREELANCER WORKSPACE
        </div>

        {/* NAVIGATION */}

        <nav className="dashboard-menu">

          {menuItems.map(item => {

            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end
                onClick={closeSidebar}
                className={({ isActive }) =>
                  isActive
                    ? 'dashboard-menu-item active'
                    : 'dashboard-menu-item'
                }
              >

                <Icon size={19} />

                {item.name}

              </NavLink>
            );

          })}

        </nav>

        {/* SIDEBAR BOTTOM */}

        <div className="dashboard-sidebar-bottom">

          <Link
            to="/"
            className="dashboard-menu-item"
            onClick={closeSidebar}
          >
            <House size={19} />
            Back to Website
          </Link>

          <button
            type="button"
            className="dashboard-menu-item dashboard-sidebar-logout"
            onClick={logout}
          >
            <LogOut size={19} />
            Logout
          </button>

          <div className="dashboard-user">

            <div className="dashboard-avatar">
              {initials}
            </div>

            <div>
              <strong>{fullName}</strong>
              <p>Freelancer</p>
            </div>

          </div>

        </div>

      </aside>

      {/* MAIN WORKSPACE */}

      <div className="dashboard-main">

        {/* TOP BAR */}

        <header className="dashboard-topbar">

          <div className="dashboard-topbar-left">

            <button
              type="button"
              className="dashboard-mobile-menu"
              onClick={() =>
                setSidebarOpen(previous => !previous)
              }
              aria-label="Open sidebar"
              aria-expanded={sidebarOpen}
            >
              <Menu size={24} />
            </button>

            <div>
              <h2>{currentPage}</h2>
              <p>Manage your freelance workspace</p>
            </div>

          </div>

          {/* ACCOUNT ACTIONS */}

          <div className="dashboard-session-actions">

            <span className="dashboard-demo-label">

              {isLivePage
                ? 'Live Workspace'
                : 'Demo Preview'}

            </span>

            <button
              type="button"
              className="dashboard-logout-btn"
              onClick={logout}
            >

              <LogOut size={18} />

              <span>Logout</span>

            </button>

          </div>

        </header>

        {/* PAGE CONTENT */}

        <main className="dashboard-content">

          {!isLivePage && (
            <p className="dashboard-demo-notice" role="status">
              Demo preview only. This page does not yet
              display your actual account data or save
              changes to the database.
            </p>
          )}

          {children}

        </main>

      </div>

    </div>
  );
}

export default DashboardLayout;
