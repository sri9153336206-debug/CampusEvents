import '../styles/EmptyState.css';

const EmptyState = ({ title = 'Nothing here yet', description = '', action = null }) => {
  return (
    <div className="empty-state card">
      <div className="empty-state-icon">📭</div>
      <h3 className="empty-state-title">{title}</h3>
      {description && <p className="empty-state-desc">{description}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
};

export default EmptyState;
