import React from "react";

function EmployeeRoomList({ rooms, loading, onBook }) {
  if (loading) {
    return <div className="empty-message"><p>Loading meeting rooms...</p></div>;
  }

  return (
    <section className="room-list-section">
      <div className="section-heading list-heading">
        <div>
          <p className="eyebrow">FIND YOUR SPACE</p>
          <h2>Meeting rooms</h2>
          <p>Choose a room to start a reservation.</p>
        </div>
        <span className="count-pill">{rooms.length} available to browse</span>
      </div>
      {rooms.length === 0 ? (
        <div className="empty-message">
          <div className="empty-icon">▦</div>
          <h3>No rooms available</h3>
          <p>There are no registered meeting rooms yet. Please contact your administrator.</p>
        </div>
      ) : (
        <div className="room-grid">
          {rooms.map((room) => (
            <article className="room-card" key={room.id}>
              <div className="room-card-top">
                <div className="room-icon">▦</div>
                <span className="room-status">Meeting space</span>
              </div>
              <h3>{room.name}</h3>
              <p className="room-location">⌖ {room.location}</p>
              <div className="room-meta"><span>Capacity</span><strong>{room.capacity} people</strong></div>
              <div className="facility-block">
                <span>Facilities</span>
                <p>{room.facilities?.length ? room.facilities.join(" · ") : "Not specified"}</p>
              </div>
              <button className="primary-button full-width" type="button" onClick={() => onBook(room)}>Book this room</button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default EmployeeRoomList;
