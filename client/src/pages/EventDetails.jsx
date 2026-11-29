import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import '../styles/EventDetails.css';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { role } = useAuth();

  const [event, setEvent] = useState(null);
  const [registration, setRegistration] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchDetails = async () => {
    try {
      const requests = [api.get(`/events/${id}`)];
      if (role === 'student') {
        requests.push(api.get('/registrations/my'));
      }
      const [evRes, regRes] = await Promise.all(requests);
      setEvent(evRes.data.event);
      if (regRes) {
        const match = (regRes.data.registrations || []).find(
          (r) => r.event?._id === id && r.status === 'registered'
        );
        setRegistration(match || null);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load event details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id, role]);

  const handleRegister = async () => {
    setActionLoading(true);
    try {
      await api.post(`/events/${id}/register`);
      toast.success('Successfully registered!');
      await fetchDetails();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelRegistration = async () => {
    if (!registration) return;
    setActionLoading(true);
    try {
      await api.delete(`/registrations/${registration._id}`);
      toast.success('Registration cancelled.');
      await fetchDetails();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancellation failed.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <Loader text="Loading event details..." />;
  if (!event) {
    return (
      <div className="card">
        <p>Event not found.</p>
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/events')}>
          Back to Events
        </button>
      </div>
    );
  }

  return (
    <div className="event-details-page">
      <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div className="event-details-card card">
        <div className="event-details-top">
          <div className="event-details-badges">
            <span className="badge badge-primary">{event.category}</span>
            {event.status === 'cancelled' ? (
              <span className="badge badge-danger">Cancelled</span>
            ) : event.registrationOpen ? (
              <span className="badge badge-success">Registration Open</span>
            ) : (
              <span className="badge badge-warning">Registration Closed</span>
            )}
          </div>
          <h1>{event.title}</h1>
          <p className="event-details-organizer">
            Organized by <strong>{event.createdBy?.name || 'College Organizer'}</strong>
          </p>
        </div>

        <p className="event-details-desc">{event.description}</p>

        <div className="event-details-grid">
          <div className="event-details-info-item">
            <span className="info-label">Date &amp; Time</span>
            <span className="info-value">{new Date(event.date).toLocaleString()}</span>
          </div>
          <div className="event-details-info-item">
            <span className="info-label">Registration Deadline</span>
            <span className="info-value">
              {new Date(event.registrationDeadline).toLocaleString()}
            </span>
          </div>
          <div className="event-details-info-item">
            <span className="info-label">Venue</span>
            <span className="info-value">{event.venue}</span>
          </div>
          <div className="event-details-info-item">
            <span className="info-label">Seats Available</span>
            <span className="info-value">
              {event.availableSeats} / {event.maxCapacity}
            </span>
          </div>
        </div>

        {role === 'student' && (
          <div className="event-details-actions">
            {registration ? (
              <button
                type="button"
                className="btn btn-danger"
                disabled={actionLoading}
                onClick={handleCancelRegistration}
              >
                {actionLoading ? 'Cancelling...' : 'Cancel Registration'}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                disabled={!event.registrationOpen || actionLoading}
                onClick={handleRegister}
              >
                {actionLoading
                  ? 'Registering...'
                  : event.availableSeats <= 0
                    ? 'Event Full'
                    : !event.registrationOpen
                      ? 'Registration Closed'
                      : 'Register Now'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventDetails;
