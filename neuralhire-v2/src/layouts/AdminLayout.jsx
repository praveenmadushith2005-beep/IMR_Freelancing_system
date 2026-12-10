
import './admin-polish.css';
import { useState } from 'react';
import {
  Link,
  NavLink,
  useNavigate,
  useOutletContext
} from 'react-router-dom';

import {
  LayoutDashboard,
  Users,
  Building2,
  BrainCircuit,
  Layers,
  BriefcaseBusiness,
  FileText,
  Handshake,
  Wallet,
  Star,
  ChartColumn,
  ShieldCheck,
  Menu,
  X,
  House,
  LogOut
  
} from 'lucide-react';

import Logo from '../components/common/Logo.jsx';
import '../styles/dashboard.css';

const menuItems = [
  { name: 'Overview', icon: LayoutDashboard, path: '' },
  { name: 'Freelancers', icon: Users, path: '/freelancers' },
  { name: 'Clients', icon: Building2, path: '/clients' },
  { name: 'AI Skills', icon: BrainCircuit, path: '/skills' },
  { name: 'AI Services', icon: Layers, path: '/services' },
  { name: 'Projects', icon: BriefcaseBusiness, path: '/projects' },
  { name: 'Proposals', icon: FileText, path: '/proposals' },
  { name: 'Assignments', icon: Handshake, path: '/assignments' },
  { name: 'Payments', icon: Wallet, path: '/payments' },
  { name: 'Reviews', icon: Star, path: '/reviews' },
  { name: 'Reports', icon: ChartColumn, path: '/reports' }
];

function AdminLayout({ children, title }) {

const { user } = useOutletContext();

const navigate = useNavigate();

function logout() {

  sessionStorage.removeItem('neuralhire_token');

  navigate('/login', {
    replace: true
  });

}

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  return (
    <div className="dashboard-layout">

      {sidebarOpen && (
        <button
          className="dashboard-overlay"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
        />
      )}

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
            className="sidebar-close"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={22} />
          </button>

        </div>

        <div className="workspace-label">
          ADMIN WORKSPACE
        </div>

        <nav className="dashboard-menu">

          {menuItems.map(item => {

            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={'/demo/admin' + item.path}
                end
                onClick={() => setSidebarOpen(false)}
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

        <div className="dashboard-sidebar-bottom">

          

        

          <Link
            to="/"
            className="dashboard-menu-item"
          >
            <House size={19} />
            Back to Website
          </Link>

          <button
  type="button"
  className="admin-sidebar-logout"
  onClick={logout}
>
  <LogOut size={19} />
  <span>Logout</span>
</button>

          <div className="dashboard-user">

            <div className="dashboard-avatar">
              <ShieldCheck size={22} />
            </div>

            <div>
             <strong>{user?.name || 'Administrator'}</strong>

<p>Administrator</p>
            </div>

          </div>

        </div>

      </aside>

      <div className="dashboard-main">

        <header className="dashboard-topbar">

          <div className="dashboard-topbar-left">

            <button
              className="dashboard-mobile-menu"
              aria-label="Open sidebar"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu size={24} />
            </button>

            <div>
              <h2>{title}</h2>
              <p>Manage your NeuralHire platform</p>
            </div>

          </div>

         <div className="admin-header-actions">

  <span className="dashboard-demo-label">
    Live Workspace
  </span>

  <button
    type="button"
    className="admin-header-logout"
    onClick={logout}
  >
    <LogOut size={18} />
    <span>Logout</span>
  </button>

</div>

        </header>

        <main className="dashboard-content">
          {children}
        </main>

      </div>

    </div>
  );
}

export default AdminLayout;
