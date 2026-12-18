import React, { useEffect, useState } from "react";
import db from "./db/database";
import AuthPage from "./components/AuthPage";
import RoomForm from "./components/RoomForm";
import RoomList from "./components/RoomList";
import EmployeeRoomList from "./components/EmployeeRoomList";
import BookingForm from "./components/BookingForm";
import BookingList from "./components/BookingList";

function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [activeView, setActiveView] = useState("rooms");
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [busyRoomId, setBusyRoomId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [pageError, setPageError] = useState("");

  useEffect(() => {
    async function restoreSession() {
      try {
        const savedId = localStorage.getItem("roomeaseUserId");
        if (savedId) {
          const savedUser = await db.users.get(Number(savedId));
          if (savedUser) {
            setUser({
              id: savedUser.id,
              name: savedUser.name,
              email: savedUser.email,
              role: savedUser.role
            });
          } else {
            localStorage.removeItem("roomeaseUserId");
          }
        }
      } catch (error) {
        console.error("Session restore failed:", error);
      } finally {
        setAuthLoading(false);
      }
    }

    restoreSession();
  }, []);

  async function loadData() {
    setDataLoading(true);
    setPageError("");
    try {
      const [roomRecords, bookingRecords, userRecords] = await Promise.all([
        db.rooms.toArray(),
        db.bookings.toArray(),
        db.users.toArray()
      ]);

      const roomMap = new Map(roomRecords.map((room) => [room.id, room]));
      const userMap = new Map(userRecords.map((account) => [account.id, account]));

      const joinedBookings = bookingRecords.map((booking) => {
        const room = roomMap.get(booking.roomId);
        const account = userMap.get(booking.userId);
        return {
          ...booking,
          roomName: room?.name || "Room removed",
          location: room?.location || "",
          userName: account?.name || "Unknown user",
          userEmail: account?.email || ""
        };
      });

      setRooms(roomRecords.sort((a, b) => a.name.localeCompare(b.name)));
      setBookings(joinedBookings);
    } catch (error) {
      console.error("Unable to load RoomEase data:", error);
      setPageError("Unable to load the local database. Refresh the page and try again.");
    } finally {
      setDataLoading(false);
    }
  }

  useEffect(() => {
    if (user) {
      loadData();
      setActiveView("rooms");
      setSelectedRoom(null);
    } else {
      setRooms([]);
      setBookings([]);
    }
  }, [user]);

  function handleAuthSuccess(account) {
    localStorage.setItem("roomeaseUserId", String(account.id));
    setUser(account);
  }

  function handleLogout() {
    localStorage.removeItem("roomeaseUserId");
    setUser(null);
    setRooms([]);
    setBookings([]);
    setSelectedRoom(null);
    setPageError("");
  }

  async function handleAddRoom(newRoom) {
    await db.rooms.add(newRoom);
    await loadData();
  }

  async function handleDeleteRoom(roomId) {
    const activeBookings = await db.bookings
      .where("roomId")
      .equals(roomId)
      .filter((booking) => booking.status === "confirmed")
      .toArray();

    if (activeBookings.length > 0) {
      window.alert("This room has confirmed bookings. Cancel those bookings before deleting the room.");
      return;
    }

    const confirmed = window.confirm("Delete this meeting room?");
    if (!confirmed) return;

    try {
      setBusyRoomId(roomId);
      await db.rooms.delete(roomId);
      await loadData();
    } catch (error) {
      console.error("Unable to delete room:", error);
      window.alert("Unable to delete this room.");
    } finally {
      setBusyRoomId(null);
    }
  }

  async function handleCreateBooking(details) {
    if (!user || user.role !== "employee") {
      throw new Error("Only employees can create room bookings.");
    }

    const room = await db.rooms.get(details.roomId);
    if (!room) throw new Error("This room no longer exists.");

    if (details.date < getToday()) {
      throw new Error("Choose today or a future date.");
    }

    if (details.startTime >= details.endTime) {
      throw new Error("The end time must be later than the start time.");
    }

    await db.transaction("rw", db.bookings, async () => {
      const sameDayBookings = await db.bookings
        .where("roomId")
        .equals(details.roomId)
        .filter((booking) => booking.date === details.date && booking.status === "confirmed")
        .toArray();

      const hasConflict = sameDayBookings.some((booking) =>
        details.startTime < booking.endTime && details.endTime > booking.startTime
      );

      if (hasConflict) {
        throw new Error("This room is already booked during the selected time. Choose another time.");
      }

      await db.bookings.add({
        ...details,
        userId: user.id,
        status: "confirmed",
        createdAt: new Date().toISOString()
      });
    });

    setSelectedRoom(null);
    await loadData();
    setActiveView("my-bookings");
  }

  async function handleCancelBooking(bookingId) {
    const booking = await db.bookings.get(bookingId);
    if (!booking) {
      window.alert("Booking not found.");
      return;
    }

    if (user.role !== "admin" && booking.userId !== user.id) {
      window.alert("You can only cancel your own bookings.");
      return;
    }

    if (booking.status !== "confirmed") return;

    const confirmed = window.confirm("Are you sure you want to cancel this booking?");
    if (!confirmed) return;

    try {
      setCancellingId(bookingId);
      await db.bookings.update(bookingId, {
        status: "cancelled",
        cancelledAt: new Date().toISOString()
      });
      await loadData();
    } catch (error) {
      console.error("Unable to cancel booking:", error);
      window.alert("Unable to cancel this booking.");
    } finally {
      setCancellingId(null);
    }
  }

  if (authLoading) {
    return <div className="auth-loading">Loading RoomEase...</div>;
  }

  if (!user) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  const isAdmin = user.role === "admin";
  const confirmedBookings = bookings.filter((booking) => booking.status === "confirmed");
  const myBookings = bookings.filter((booking) => booking.userId === user.id);

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="brand-area">
          <div className="brand-mark small-mark">R</div>
          <div>
            <h1>RoomEase</h1>
            <p>Meeting Room Management System</p>
          </div>
        </div>
        <div className="nav-actions">
          <span className="admin-label">{isAdmin ? "Admin Workspace" : "Employee Workspace"}</span>
          <span className="user-name">Hello, {user.name}</span>
          <button className="logout-btn" type="button" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="container">
        {pageError && <div className="page-error" role="alert">{pageError}</div>}

        <section className="page-intro">
          <div>
            <p className="eyebrow">WORKSPACE / {isAdmin ? "ADMINISTRATION" : "EMPLOYEE"}</p>
            <h2>{isAdmin ? "Manage your meeting spaces" : `Welcome, ${user.name}`}</h2>
            <p>{isAdmin ? "Manage rooms and keep track of organization reservations." : "Find a suitable meeting room and manage your reservations."}</p>
          </div>
        </section>

        <nav className="workspace-nav" aria-label="Workspace navigation">
          {isAdmin ? (
            <>
              <button className={activeView === "rooms" ? "nav-tab active" : "nav-tab"} onClick={() => setActiveView("rooms")}>Manage rooms</button>
              <button className={activeView === "bookings" ? "nav-tab active" : "nav-tab"} onClick={() => setActiveView("bookings")}>All bookings <span>{confirmedBookings.length}</span></button>
            </>
          ) : (
            <>
              <button className={activeView === "rooms" ? "nav-tab active" : "nav-tab"} onClick={() => { setActiveView("rooms"); setSelectedRoom(null); }}>Find a room</button>
              <button className={activeView === "my-bookings" ? "nav-tab active" : "nav-tab"} onClick={() => { setActiveView("my-bookings"); setSelectedRoom(null); }}>My bookings <span>{myBookings.filter((booking) => booking.status === "confirmed").length}</span></button>
            </>
          )}
        </nav>

        {dataLoading && <div className="loading-strip">Updating workspace...</div>}

        {isAdmin && activeView === "rooms" && (
          <>
            <div className="stats-grid">
              <div className="stat-card"><span>Registered rooms</span><strong>{rooms.length}</strong></div>
              <div className="stat-card"><span>Confirmed bookings</span><strong>{confirmedBookings.length}</strong></div>
              <div className="stat-card"><span>Registered users</span><strong>{"—"}</strong></div>
            </div>
            <RoomForm onAddRoom={handleAddRoom} />
            <RoomList rooms={rooms} onDeleteRoom={handleDeleteRoom} busyRoomId={busyRoomId} />
          </>
        )}

        {isAdmin && activeView === "bookings" && (
          <BookingList bookings={bookings} mode="admin" currentUserId={user.id} onCancel={handleCancelBooking} cancellingId={cancellingId} />
        )}

        {!isAdmin && activeView === "rooms" && (
          <>
            <div className="employee-welcome compact-welcome">
              <div><span className="welcome-icon">✦</span></div>
              <div><h3>Plan your next meeting</h3><p>Browse the rooms below and choose a time that works for your team.</p></div>
            </div>
            <EmployeeRoomList rooms={rooms} loading={dataLoading} onBook={setSelectedRoom} />
            {selectedRoom && <BookingForm room={selectedRoom} onSubmit={handleCreateBooking} onClose={() => setSelectedRoom(null)} />}
          </>
        )}

        {!isAdmin && activeView === "my-bookings" && (
          <BookingList bookings={bookings} mode="employee" currentUserId={user.id} onCancel={handleCancelBooking} cancellingId={cancellingId} />
        )}
      </main>
      <footer className="app-footer">RoomEase · Meeting room reservations made simple</footer>
    </div>
  );
}

function getToday() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export default App;
