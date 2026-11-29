import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import '../styles/MyRegistrations.css';

const MyRegistrations = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const fetchRegistrations = async () => {
    try {
      const res = await api.get('/registrations/my');
      setRegistrations(res.data.registrations || []);
    } catch {
      toast.error('Failed to load your registrations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await api.delete(`/registrations/${cancelTarget._id}`);
      toast.success('Registration cancelled.');
      setCancelTarget(null);
      await fetchRegistrations();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel registration.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <Loader text="Loading your registrations..." />;

  return (
    <div className="my-regs-page">
      <div className="my-regs-header">
        <h1>My Registrations</h1>
        <p>Track your upcoming and past event registrations.</p>
      </div>

      {registrations.length === 0 ? (
        <EmptyState
          title="No registrations yet"
          description="Browse upcoming campus events and register for the ones you like."
          action={
            <Link to="/events" className="btn btn-primary">
              Browse Events
            </Link>
          }
        />
      ) : (
        <div className="card table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Date</th>
                <th>Venue</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((reg) => {
                const ev = reg.event;
                const canCancel =
                  reg.status === 'registered' &&
                  ev &&
                  new Date(ev.registrationDeadline) > new Date();

                return (
                  <tr key={reg._id}>
                    <td>
                      {ev ? (
                        <Link to={`/events/${ev._id}`} className="my-reg-link">
                          {ev.title}
                        </Link>
                      ) : (
                        'Event removed'
                      )}
                    </td>
                    <td>{ev ? new Date(ev.date).toLocaleDateString() : '-'}</td>
                    <td>{ev?.venue || '-'}</td>
                    <td>
                      <span
                        className={`badge ${
                          reg.status === 'registered' ? 'badge-success' : 'badge-danger'
                        }`}
                      >
                        {reg.status}
                      </span>
                    </td>
                    <td>
                      {canCancel ? (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => setCancelTarget(reg)}
                        >
                          Cancel
                        </button>
                      ) : (
                        <span className="my-reg-muted">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        title="Cancel Registration"
        message={`Are you sure you want to cancel your registration for "${cancelTarget?.event?.title}"?`}
        confirmText="Yes, Cancel"
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
        loading={cancelling}
      />
    </div>
  );
};

export default MyRegistrations;
