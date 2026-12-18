import React, { useState } from "react";

const initialForm = {
  name: "",
  location: "",
  capacity: "",
  facilities: ""
};

function RoomForm({ onAddRoom }) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const capacity = Number(form.capacity);

    if (!form.name.trim() || !form.location.trim() || !form.capacity) {
      setError("Please fill in the room name, location and capacity.");
      return;
    }

    if (!Number.isInteger(capacity) || capacity <= 0) {
      setError("Capacity must be a whole number greater than zero.");
      return;
    }

    const newRoom = {
      name: form.name.trim(),
      location: form.location.trim(),
      capacity,
      facilities: form.facilities.split(",").map((facility) => facility.trim()).filter(Boolean),
      createdAt: new Date().toISOString()
    };

    try {
      setIsSaving(true);
      await onAddRoom(newRoom);
      setForm(initialForm);
    } catch (saveError) {
      console.error("Unable to add room:", saveError);
      setError("The room could not be saved. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="panel form-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">ROOM CONFIGURATION</p>
          <h2>Add a meeting room</h2>
          <p>Enter the details of a room you want to manage.</p>
        </div>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="room-name">Room name <span>*</span></label>
            <input id="room-name" name="name" type="text" placeholder="e.g. Conference Room A" value={form.name} onChange={handleChange} maxLength={60} required />
          </div>
          <div className="field">
            <label htmlFor="room-location">Location <span>*</span></label>
            <input id="room-location" name="location" type="text" placeholder="e.g. First floor" value={form.location} onChange={handleChange} maxLength={80} required />
          </div>
          <div className="field">
            <label htmlFor="room-capacity">Capacity <span>*</span></label>
            <input id="room-capacity" name="capacity" type="number" min="1" step="1" placeholder="Number of people" value={form.capacity} onChange={handleChange} required />
          </div>
          <div className="field">
            <label htmlFor="room-facilities">Facilities</label>
            <input id="room-facilities" name="facilities" type="text" placeholder="Projector, Wi-Fi, Whiteboard" value={form.facilities} onChange={handleChange} />
            <small>Separate each facility with a comma.</small>
          </div>
        </div>
        {error && <p className="error-message" role="alert">{error}</p>}
        <button className="primary-button" type="submit" disabled={isSaving}>{isSaving ? "Saving..." : "+ Add room"}</button>
      </form>
    </section>
  );
}

export default RoomForm;
