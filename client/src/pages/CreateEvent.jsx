import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import EventForm from '../components/EventForm';

const CreateEvent = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (data) => {
    setSubmitting(true);
    try {
      await api.post('/events', data);
      toast.success('Event created successfully!');
      navigate('/organizer');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create event.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Create New Event</h1>
        <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
          Fill in the details below to publish a new campus event.
        </p>
      </div>
      <EventForm onSubmit={handleCreate} submitting={submitting} submitLabel="Create Event" />
    </div>
  );
};

export default CreateEvent;
