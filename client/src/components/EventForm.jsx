import { useState, useEffect } from 'react';
import '../styles/EventForm.css';

const CATEGORIES = ['Technology', 'Cultural', 'Workshop', 'Competition', 'Sports', 'Seminar'];

const toLocalInput = (isoString) => {
  if (!isoString) return '';
  const d = new Date(isoString);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const EventForm = ({ initialData = null, onSubmit, submitting = false, submitLabel = 'Save Event' }) => {
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Technology',
    venue: '',
    date: '',
    registrationDeadline: '',
    maxCapacity: 50,
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setForm({
        title: initialData.title || '',
        description: initialData.description || '',
        category: initialData.category || 'Technology',
        venue: initialData.venue || '',
        date: toLocalInput(initialData.date),
        registrationDeadline: toLocalInput(initialData.registrationDeadline),
        maxCapacity: initialData.maxCapacity || 50,
      });
    }
  }, [initialData]);

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.description.trim()) errs.description = 'Description is required';
    if (!form.venue.trim()) errs.venue = 'Venue is required';
    if (!form.date) errs.date = 'Event date is required';
    if (!form.registrationDeadline) errs.registrationDeadline = 'Deadline is required';
    if (form.date && form.registrationDeadline && new Date(form.registrationDeadline) >= new Date(form.date)) {
      errs.registrationDeadline = 'Deadline must be before the event date';
    }
    if (!form.maxCapacity || Number(form.maxCapacity) < 1) {
      errs.maxCapacity = 'Capacity must be at least 1';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      maxCapacity: Number(form.maxCapacity),
    });
  };

  return (
    <form className="event-form card" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="title">Event Title</label>
        <input
          id="title"
          name="title"
          className="input"
          value={form.title}
          onChange={handleChange}
          placeholder="e.g. AI & Machine Learning Bootcamp"
        />
        {errors.title && <span className="form-error">{errors.title}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          className="input event-form-textarea"
          rows={4}
          value={form.description}
          onChange={handleChange}
          placeholder="Describe what attendees will learn or experience..."
        />
        {errors.description && <span className="form-error">{errors.description}</span>}
      </div>

      <div className="event-form-row">
        <div className="form-group">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            name="category"
            className="input"
            value={form.category}
            onChange={handleChange}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="venue">Venue</label>
          <input
            id="venue"
            name="venue"
            className="input"
            value={form.venue}
            onChange={handleChange}
            placeholder="e.g. Main Auditorium"
          />
          {errors.venue && <span className="form-error">{errors.venue}</span>}
        </div>
      </div>

      <div className="event-form-row">
        <div className="form-group">
          <label htmlFor="date">Event Date &amp; Time</label>
          <input
            id="date"
            name="date"
            type="datetime-local"
            className="input"
            value={form.date}
            onChange={handleChange}
          />
          {errors.date && <span className="form-error">{errors.date}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="registrationDeadline">Registration Deadline</label>
          <input
            id="registrationDeadline"
            name="registrationDeadline"
            type="datetime-local"
            className="input"
            value={form.registrationDeadline}
            onChange={handleChange}
          />
          {errors.registrationDeadline && (
            <span className="form-error">{errors.registrationDeadline}</span>
          )}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="maxCapacity">Maximum Capacity</label>
        <input
          id="maxCapacity"
          name="maxCapacity"
          type="number"
          min="1"
          className="input"
          value={form.maxCapacity}
          onChange={handleChange}
        />
        {errors.maxCapacity && <span className="form-error">{errors.maxCapacity}</span>}
      </div>

      <div className="event-form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default EventForm;
