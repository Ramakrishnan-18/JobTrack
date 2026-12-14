import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  CalendarClock,
  BarChart3,
  Settings,
  Layers,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/applications', label: 'Applications', icon: Briefcase },
  { to: '/interviews', label: 'Interviews', icon: CalendarClock },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    showToast('Signed out successfully.', 'info');
    navigate('/login', { replace: true });
  };

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? 'open' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary Navigation">
        <div className="sidebar-brand">
          <div className="brand-lockup">
            <div className="brand-icon">
              <Layers size={19} />
            </div>
            <div>
              <div className="brand-name">JobTrack</div>
              <span className="brand-subtitle">Career Pipeline SaaS</span>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
            style={{ color: '#cbd5e1' }}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Workspace</div>
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          {user ? (
            <div className="sidebar-user">
              <div className="sidebar-user-meta">
                <div className="sidebar-user-name">{user.name}</div>
                <div className="sidebar-user-email">{user.email}</div>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={handleLogout}
                title="Sign Out"
                aria-label="Sign Out"
                style={{ color: '#cbd5e1' }}
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div>
              <div style={{ fontWeight: 600, color: '#e2e8f0', marginBottom: 2 }}>JobTrack v1.0</div>
              <div>MERN Career Tracker</div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
