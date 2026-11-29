import '../styles/StatCard.css';

const StatCard = ({ label, value, icon, accent = 'primary' }) => {
  return (
    <div className="stat-card card">
      <div className="stat-card-info">
        <span className="stat-card-label">{label}</span>
        <span className="stat-card-value">{value}</span>
      </div>
      <div className={`stat-card-icon stat-accent-${accent}`}>{icon}</div>
    </div>
  );
};

export default StatCard;
