import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import EventCard from '../components/EventCard';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const { role } = useAuth();
  const [events, setEvents] = useState([]);
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registeringId, setRegisteringId] = useState(null);

  const fetchData = async () => {
    try {
      const requests = [api.get('/events?type=upcoming&limit=6')];
      if (role === 'student') {
        requests.push(api.get('/registrations/my'));
      }
      const [eventsRes, regRes] = await Promise.all(requests);
      setEvents(eventsRes.data.events || []);
      if (regRes) {
        setMyRegistrations(regRes.data.registrations || []);
      }
    } catch {
      toast.error('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [role]);

  const activeRegs = myRegistrations.filter((r) => r.status === 'registered');
  const registeredEventIds = new Set(activeRegs.map((r) => r.event?._id));
  const now = new Date();
  const completedCount = activeRegs.filter(
    (r) => r.event && new Date(r.event.date) < now
  ).length;
  const upcomingRegCount = activeRegs.filter(
    (r) => r.event && new Date(r.event.date) >= now
  ).length;

  const handleRegister = async (eventId) => {
    setRegisteringId(eventId);
    try {
      await api.post(`/events/${eventId}/register`);
      toast.success('Successfully registered!');
      await fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally {
      setRegisteringId(null);
    }
  };

  if (loading) return <Loader text="Loading dashboard..." />;

  return (
    <div className="dashboard">
      {role === 'student' && (
        <div className="dashboard-stats">
          <StatCard label="Registered Events" value={activeRegs.length} icon="🎟️" accent="primary" />
          <StatCard label="Completed Events" value={completedCount} icon="🏆" accent="success" />
          <StatCard label="Upcoming Events" value={upcomingRegCount} icon="📅" accent="warning" />
        </div>
      )}

      <div className="dashboard-banner">
        <div>
          <h2>Discover Amazing Events!</h2>
          <p>Expand your knowledge, build skills, and connect with fellow students across campus.</p>
        </div>
        <Link to="/events" className="btn btn-secondary">
          Browse All Events
        </Link>
      </div>

      <section className="dashboard-section">
        <div className="dashboard-section-header">
          <h3>Featured Upcoming Events</h3>
          <Link to="/events" className="dashboard-view-all">
            View all →
          </Link>
        </div>

        {events.length === 0 ? (
          <EmptyState
            title="No upcoming events"
            description="Check back soon for new workshops, seminars, and campus activities."
          />
        ) : (
          <div className="events-grid">
            {events.map((ev) => (
              <EventCard
                key={ev._id}
                event={ev}
                isRegistered={registeredEventIds.has(ev._id)}
                onRegister={handleRegister}
                registering={registeringId === ev._id}
                showRegisterButton={role === 'student'}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
