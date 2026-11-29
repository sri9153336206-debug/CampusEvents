import { useAuth } from '../context/AuthContext';
import '../styles/Navbar.css';

const Navbar = ({ onMenuClick }) => {
  const { user } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="navbar-menu-btn"
          onClick={onMenuClick}
          aria-label="Toggle menu"
        >
          ☰
        </button>
        <div>
          <h2 className="navbar-greeting">Welcome back, {user?.name || 'User'}!</h2>
          <p className="navbar-sub">Manage your college events and registrations</p>
        </div>
      </div>
      <div className="navbar-right">
        <span className="badge badge-primary">{user?.role}</span>
      </div>
    </header>
  );
};

export default Navbar;
