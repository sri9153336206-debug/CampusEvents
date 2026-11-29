import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import EventCard from '../components/EventCard';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import '../styles/BrowseEvents.css';

const CATEGORIES = ['All', 'Technology', 'Cultural', 'Workshop', 'Competition', 'Sports', 'Seminar'];

const BrowseEvents = () => {
  const { role } = useAuth();
  const [events, setEvents] = useState([]);
  const [registeredIds, setRegisteredIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [registeringId, setRegisteringId] = useState(null);

  const [type, setType] = useState('upcoming');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        type,
        page: String(page),
        limit: '9',
      });
      if (debouncedSearch.trim()) params.append('search', debouncedSearch.trim());
      if (category !== 'All') params.append('category', category);
      if (date) params.append('date', date);

      const requests = [api.get(`/events?${params.toString()}`)];
      if (role === 'student') {
        requests.push(api.get('/registrations/my'));
      }

      const [evRes, regRes] = await Promise.all(requests);
      setEvents(evRes.data.events || []);
      setTotalPages(evRes.data.pagination?.totalPages || 1);

      if (regRes) {
        const ids = new Set(
          (regRes.data.registrations || [])
            .filter((r) => r.status === 'registered')
            .map((r) => r.event?._id)
        );
        setRegisteredIds(ids);
      }
    } catch {
      toast.error('Failed to load events.');
    } finally {
      setLoading(false);
    }
  }, [type, debouncedSearch, category, date, page, role]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleRegister = async (eventId) => {
    setRegisteringId(eventId);
    try {
      await api.post(`/events/${eventId}/register`);
      toast.success('Successfully registered!');
      await fetchEvents();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally {
      setRegisteringId(null);
    }
  };

  return (
    <div className="browse-page">
      <div className="browse-header">
        <div>
          <h1>Browse Events</h1>
          <p>Find workshops, competitions, seminars, and cultural events.</p>
        </div>

        <div className="browse-type-toggle">
          <button
            type="button"
            className={`btn btn-sm ${type === 'upcoming' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setType('upcoming');
              setPage(1);
            }}
          >
            Upcoming
          </button>
          <button
            type="button"
            className={`btn btn-sm ${type === 'past' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setType('past');
              setPage(1);
            }}
          >
            Past
          </button>
        </div>
      </div>

      <div className="browse-filters card">
        <input
          type="text"
          className="input"
          placeholder="Search events by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="input"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <input
          type="date"
          className="input"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setPage(1);
          }}
        />

        {(search || category !== 'All' || date) && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setDate('');
              setPage(1);
            }}
          >
            Clear
          </button>
        )}
      </div>

      {loading ? (
        <Loader text="Fetching events..." />
      ) : events.length === 0 ? (
        <EmptyState
          title="No events found"
          description="Try adjusting your search or filter criteria."
        />
      ) : (
        <>
          <div className="events-grid">
            {events.map((ev) => (
              <EventCard
                key={ev._id}
                event={ev}
                isRegistered={registeredIds.has(ev._id)}
                onRegister={handleRegister}
                registering={registeringId === ev._id}
                showRegisterButton={role === 'student'}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <span className="pagination-info">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default BrowseEvents;
