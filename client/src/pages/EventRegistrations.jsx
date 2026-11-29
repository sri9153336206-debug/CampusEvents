import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import StatCard from '../components/StatCard';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import '../styles/EventRegistrations.css';

const EventRegistrations = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [eventInfo, setEventInfo] = useState(null);
  const [summary, setSummary] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchRegistrations = useCallback(async () => {
    try {
      const params = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
      const res = await api.get(`/events/${id}/registrations${params}`);
      setEventInfo(res.data.event);
      setSummary(res.data.summary);
      setRegistrations(res.data.registrations || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load registrations.');
      navigate('/organizer');
    } finally {
      setLoading(false);
    }
  }, [id, search, navigate]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRegistrations();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchRegistrations]);

  if (loading) return <Loader text="Loading attendees..." />;

  return (
    <div className="ev-regs-page">
      <div className="ev-regs-top">
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate('/organizer')}>
          ← Back to Organizer Panel
        </button>
        <h1>{eventInfo?.title} — Registrations</h1>
      </div>

      {summary && (
        <div className="ev-regs-stats">
          <StatCard
            label="Total Registered"
            value={`${summary.totalRegistrations} / ${summary.maxCapacity}`}
            icon="👥"
            accent="primary"
          />
          <StatCard
            label="Available Seats"
            value={summary.availableSeats}
            icon="💺"
            accent="success"
          />
          <StatCard
            label="Status"
            value={summary.registrationStatus.toUpperCase()}
            icon="📌"
            accent="warning"
          />
        </div>
      )}

      <div className="ev-regs-search card">
        <input
          type="text"
          className="input"
          placeholder="Search registered students by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {registrations.length === 0 ? (
        <EmptyState
          title="No matching registrations"
          description="No students have registered yet or none match your search."
        />
      ) : (
        <div className="card table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Email</th>
                <th>Status</th>
                <th>Registered At</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((r) => (
                <tr key={r._id}>
                  <td>{r.user?.name || 'Unknown'}</td>
                  <td>{r.user?.email || '-'}</td>
                  <td>
                    <span
                      className={`badge ${
                        r.status === 'registered' ? 'badge-success' : 'badge-danger'
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td>{new Date(r.registeredAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default EventRegistrations;
