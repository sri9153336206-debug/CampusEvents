import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Sidebar.css';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="sidebar-logo">🎓</div>
          <div>
            <div className="sidebar-brand-name">CampusEvents</div>
            <div className="sidebar-brand-sub">Event System</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/dashboard" className="sidebar-link" onClick={onClose}>
            <span>📊</span> Dashboard
          </NavLink>
          <NavLink to="/events" className="sidebar-link" onClick={onClose}>
            <span>🗓️</span> Browse Events
          </NavLink>

          {role === 'student' && (
            <NavLink to="/my-registrations" className="sidebar-link" onClick={onClose}>
              <span>🎟️</span> My Registrations
            </NavLink>
          )}

          {(role === 'organizer' || role === 'admin') && (
            <>
              <NavLink to="/organizer" className="sidebar-link" onClick={onClose}>
                <span>📋</span> Organizer Panel
              </NavLink>
              <NavLink to="/organizer/create" className="sidebar-link" onClick={onClose}>
                <span>➕</span> Create Event
              </NavLink>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name}</div>
              <div className="sidebar-user-role">{role}</div>
            </div>
          </div>
          <button type="button" className="btn btn-secondary btn-sm sidebar-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
