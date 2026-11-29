import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import '../styles/OrganizerDashboard.css';

const OrganizerDashboard = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const fetchMyEvents = async () => {
    try {
      const res = await api.get('/events/mine');
      setEvents(res.data.events || []);
    } catch {
      toast.error('Failed to load your events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const handleCancelEvent = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await api.put(`/events/${cancelTarget._id}/cancel`);
      toast.success('Event cancelled.');
      setCancelTarget(null);
      await fetchMyEvents();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel event.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <Loader text="Loading organizer panel..." />;

  return (
    <div className="org-page">
      <div className="org-header">
        <div>
          <h1>Organizer Dashboard</h1>
          <p>Create, edit, and monitor registrations for your events.</p>
        </div>
        <Link to="/organizer/create" className="btn btn-primary">
          + Create Event
        </Link>
      </div>

      {events.length === 0 ? (
        <EmptyState
          title="No events created yet"
          description="Create your first college event to start accepting student registrations."
          action={
            <Link to="/organizer/create" className="btn btn-primary">
              Create Event
            </Link>
          }
        />
      ) : (
        <div className="card table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Date</th>
                <th>Registrations</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev._id}>
                  <td className="org-event-title">{ev.title}</td>
                  <td>{new Date(ev.date).toLocaleDateString()}</td>
                  <td>
                    {ev.registeredCount} / {ev.maxCapacity}
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        ev.status === 'active' ? 'badge-success' : 'badge-danger'
                      }`}
                    >
                      {ev.status}
                    </span>
                  </td>
                  <td>
                    <div className="org-actions">
                      <Link
                        to={`/organizer/events/${ev._id}/registrations`}
                        className="btn btn-secondary btn-sm"
                      >
                        Attendees
                      </Link>
                      <Link
                        to={`/organizer/edit/${ev._id}`}
                        className="btn btn-secondary btn-sm"
                      >
                        Edit
                      </Link>
                      {ev.status === 'active' && (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => setCancelTarget(ev)}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        title="Cancel Event"
        message={`Are you sure you want to cancel "${cancelTarget?.title}"? Students will no longer be able to register.`}
        confirmText="Cancel Event"
        onConfirm={handleCancelEvent}
        onCancel={() => setCancelTarget(null)}
        loading={cancelling}
      />
    </div>
  );
};

export default OrganizerDashboard;
