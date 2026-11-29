import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import EventForm from '../components/EventForm';
import Loader from '../components/Loader';

const EditEvent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await api.get(`/events/${id}`);
        setEvent(res.data.event);
      } catch {
        toast.error('Failed to load event.');
        navigate('/organizer');
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id, navigate]);

  const handleUpdate = async (data) => {
    setSubmitting(true);
    try {
      await api.put(`/events/${id}`, data);
      toast.success('Event updated successfully!');
      navigate('/organizer');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update event.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader text="Loading event..." />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Edit Event</h1>
        <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
          Update event details, schedule, or capacity.
        </p>
      </div>
      <EventForm
        initialData={event}
        onSubmit={handleUpdate}
        submitting={submitting}
        submitLabel="Update Event"
      />
    </div>
  );
};

export default EditEvent;
