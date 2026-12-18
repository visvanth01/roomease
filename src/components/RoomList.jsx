import React from "react";

function RoomList({ rooms, onDeleteRoom, busyRoomId }) {
  return (
    <section className="room-list-section">
      <div className="section-heading list-heading">
        <div>
          <p className="eyebrow">WORKSPACE INVENTORY</p>
          <h2>Meeting rooms</h2>
          <p>{rooms.length} {rooms.length === 1 ? "room" : "rooms"} registered</p>
        </div>
      </div>
      {rooms.length === 0 ? (
        <div className="empty-message">
          <div className="empty-icon">▦</div>
          <h3>No rooms added yet</h3>
          <p>Use the form above to add your first meeting room.</p>
        </div>
      ) : (
        <div className="room-grid">
          {rooms.map((room) => (
            <article className="room-card" key={room.id}>
              <div className="room-card-top">
                <div className="room-icon">▦</div>
                <span className="room-status">Registered</span>
              </div>
              <h3>{room.name}</h3>
              <p className="room-location">⌖ {room.location}</p>
              <div className="room-meta"><span>Capacity</span><strong>{room.capacity} people</strong></div>
              <div className="facility-block">
                <span>Facilities</span>
                <p>{room.facilities?.length ? room.facilities.join(" · ") : "Not specified"}</p>
              </div>
              <button className="danger-button" type="button" onClick={() => onDeleteRoom(room.id)} disabled={busyRoomId === room.id}>
                {busyRoomId === room.id ? "Checking..." : "Delete room"}
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default RoomList;
