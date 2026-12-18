import React, { useState } from "react";

function getToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function BookingForm({ room, onSubmit, onClose }) {
  const [form, setForm] = useState({ date: getToday(), startTime: "09:00", endTime: "10:00", purpose: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.date || !form.startTime || !form.endTime || !form.purpose.trim()) {
      setError("Complete all booking fields.");
      return;
    }

    if (form.date < getToday()) {
      setError("Choose today or a future date.");
      return;
    }

    if (form.startTime >= form.endTime) {
      setError("The end time must be later than the start time.");
      return;
    }

    try {
      setSaving(true);
      await onSubmit({
        roomId: room.id,
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        purpose: form.purpose.trim()
      });
    } catch (submitError) {
      setError(submitError.message || "Unable to create this booking.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title">
        <div className="modal-heading">
          <div>
            <p className="eyebrow">NEW RESERVATION</p>
            <h2 id="booking-title">Book {room.name}</h2>
            <p>{room.location} · Capacity {room.capacity}</p>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close">×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="field full-span">
              <label htmlFor="booking-date">Booking date</label>
              <input id="booking-date" name="date" type="date" min={getToday()} value={form.date} onChange={handleChange} required />
            </div>
            <div className="field">
              <label htmlFor="booking-start">Start time</label>
              <input id="booking-start" name="startTime" type="time" value={form.startTime} onChange={handleChange} required />
            </div>
            <div className="field">
              <label htmlFor="booking-end">End time</label>
              <input id="booking-end" name="endTime" type="time" value={form.endTime} onChange={handleChange} required />
            </div>
            <div className="field full-span">
              <label htmlFor="booking-purpose">Meeting purpose</label>
              <textarea id="booking-purpose" name="purpose" rows="3" maxLength="180" placeholder="Briefly describe the meeting" value={form.purpose} onChange={handleChange} required />
            </div>
          </div>
          {error && <p className="error-message" role="alert">{error}</p>}
          <div className="modal-actions">
            <button className="secondary-button" type="button" onClick={onClose}>Cancel</button>
            <button className="primary-button" type="submit" disabled={saving}>{saving ? "Checking..." : "Confirm booking"}</button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default BookingForm;
