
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
  BriefcaseBusiness,
  PlusCircle,
  FileText,
  Handshake,
  Wallet,
  Star,
  Menu,
  X,
  House,
  UserRound,
  LogOut
} from 'lucide-react';

import Logo from '../components/common/Logo.jsx';

import '../styles/dashboard.css';

const menuItems = [
  {
    name: 'Overview',
    icon: LayoutDashboard,
    path: '/demo/client'
  },
  {
    name: 'My Profile',
    icon: UserRound,
    path: '/demo/client/profile'
  },
  {
    name: 'My Projects',
    icon: BriefcaseBusiness,
    path: '/demo/client/projects'
  },
  {
    name: 'Post Project',
    icon: PlusCircle,
    path: '/demo/client/post'
  },
  {
    name: 'Proposals',
    icon: FileText,
    path: '/demo/client/proposals'
  },
  {
    name: 'Assignments',
    icon: Handshake,
    path: '/demo/client/assignments'
  },
  {
    name: 'Payments',
    icon: Wallet,
    path: '/demo/client/payments'
  },
  {
    name: 'Reviews',
    icon: Star,
    path: '/demo/client/reviews'
  }
];

function ClientLayout({ children, title }) {

  const { user } = useOutletContext() || {};

  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  // ACTUAL AUTHENTICATED CLIENT

  const clientName = user?.name || 'Client';

  const initials = clientName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(name => name.charAt(0))
    .join('')
    .toUpperCase();

  const isLivePage = [
  '/demo/client',
  '/demo/client/profile',
  '/demo/client/projects',
  '/demo/client/post',
  '/demo/client/proposals',
  '/demo/client/assignments',
  '/demo/client/payments',
  '/demo/client/reviews'
].includes(location.pathname);

  function closeSidebar() {
    setSidebarOpen(false);
  }

  // LOGOUT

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
            aria-label="Close sidebar"
            onClick={closeSidebar}
          >
            <X size={22} />
          </button>

        </div>

        <div className="workspace-label">
          CLIENT WORKSPACE
        </div>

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

              <strong>{clientName}</strong>

              <p>Client Workspace</p>

            </div>

          </div>

        </div>

      </aside>

      {/* MAIN WORKSPACE */}

      <div className="dashboard-main">

        <header className="dashboard-topbar">

          <div className="dashboard-topbar-left">

            <button
              type="button"
              className="dashboard-mobile-menu"
              aria-label="Open sidebar"
              aria-expanded={sidebarOpen}
              onClick={() =>
                setSidebarOpen(previous => !previous)
              }
            >
              <Menu size={24} />
            </button>

            <div>

              <h2>{title}</h2>

              <p>Manage your AI projects</p>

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

        <main className="dashboard-content">

          {!isLivePage && (

            <p
              className="dashboard-demo-notice"
              role="status"
            >
              Demo preview only. This section is not
              connected to your actual account data yet.
            </p>

          )}

          {children}

        </main>

      </div>

    </div>
  );

}

export default ClientLayout;
