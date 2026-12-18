import React from "react";

function formatDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function BookingList({ bookings, mode, currentUserId, onCancel, cancellingId }) {
  const visibleBookings = mode === "employee"
    ? bookings.filter((booking) => booking.userId === currentUserId)
    : bookings;

  const orderedBookings = [...visibleBookings].sort((a, b) => {
    const aKey = `${a.date}T${a.startTime}`;
    const bKey = `${b.date}T${b.startTime}`;
    return aKey.localeCompare(bKey);
  });

  return (
    <section className="booking-list-section">
      <div className="section-heading list-heading">
        <div>
          <p className="eyebrow">RESERVATION RECORDS</p>
          <h2>{mode === "employee" ? "My bookings" : "All bookings"}</h2>
          <p>{visibleBookings.length} {visibleBookings.length === 1 ? "reservation" : "reservations"}</p>
        </div>
      </div>
      {orderedBookings.length === 0 ? (
        <div className="empty-message">
          <div className="empty-icon">▤</div>
          <h3>No bookings found</h3>
          <p>{mode === "employee" ? "Your meeting room reservations will appear here." : "Employee reservations will appear here."}</p>
        </div>
      ) : (
        <div className="booking-table-wrap">
          <table className="booking-table">
            <thead>
              <tr>
                <th>Room</th>
                {mode === "admin" && <th>Booked by</th>}
                <th>Date</th>
                <th>Time</th>
                <th>Purpose</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {orderedBookings.map((booking) => (
                <tr key={booking.id}>
                  <td><strong>{booking.roomName || "Room removed"}</strong><span className="table-subtext">{booking.location || ""}</span></td>
                  {mode === "admin" && <td>{booking.userName || "Unknown user"}<span className="table-subtext">{booking.userEmail || ""}</span></td>}
                  <td>{formatDate(booking.date)}</td>
                  <td>{booking.startTime}–{booking.endTime}</td>
                  <td className="purpose-cell">{booking.purpose}</td>
                  <td><span className={booking.status === "confirmed" ? "status-badge confirmed" : "status-badge cancelled"}>{booking.status}</span></td>
                  <td>
                    {booking.status === "confirmed" ? (
                      <button className="table-cancel-button" type="button" onClick={() => onCancel(booking.id)} disabled={cancellingId === booking.id}>
                        {cancellingId === booking.id ? "Cancelling..." : "Cancel"}
                      </button>
                    ) : <span className="muted-text">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default BookingList;
