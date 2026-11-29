import { Link } from 'react-router-dom';
import '../styles/EventCard.css';

const getDeadlineCountdown = (deadline) => {
  const diff = new Date(deadline) - new Date();
  if (diff <= 0) return 'Deadline passed';
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  if (days > 0) return `${days}d ${hours}h left`;
  return `${hours}h left`;
};

const EventCard = ({
  event,
  isRegistered = false,
  onRegister,
  registering = false,
  showRegisterButton = true,
}) => {
  const eventDate = new Date(event.date);
  const formattedDate = eventDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const formattedTime = eventDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const isFull = event.availableSeats <= 0;
  const isCancelled = event.status === 'cancelled';

  return (
    <div className="event-card card">
      <div className="event-card-header">
        <span className="badge badge-primary">{event.category}</span>
        {isCancelled ? (
          <span className="badge badge-danger">Cancelled</span>
        ) : isRegistered ? (
          <span className="badge badge-success">Registered</span>
        ) : (
          <span className="event-countdown">{getDeadlineCountdown(event.registrationDeadline)}</span>
        )}
      </div>

      <Link to={`/events/${event._id}`} className="event-card-title">
        {event.title}
      </Link>

      <p className="event-card-desc">
        {event.description.length > 110
          ? `${event.description.slice(0, 110)}...`
          : event.description}
      </p>

      <div className="event-card-meta">
        <span>📅 {formattedDate} · {formattedTime}</span>
        <span>📍 {event.venue}</span>
        <span>
          👥 {event.registeredCount ?? 0} / {event.maxCapacity} seats
        </span>
      </div>

      <div className="event-card-footer">
        <Link to={`/events/${event._id}`} className="btn btn-secondary btn-sm">
          Details
        </Link>

        {showRegisterButton && (
          isRegistered ? (
            <span className="badge badge-success">✓ Registered</span>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={!event.registrationOpen || registering}
              onClick={() => onRegister && onRegister(event._id)}
            >
              {registering
                ? 'Registering...'
                : isCancelled
                  ? 'Cancelled'
                  : isFull
                    ? 'Full'
                    : !event.registrationOpen
                      ? 'Closed'
                      : 'Register'}
            </button>
          )
        )}
      </div>
    </div>
  );
};

export default EventCard;
