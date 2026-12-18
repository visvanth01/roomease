import Dexie from "dexie";

const db = new Dexie("RoomEaseDB");

db.version(1).stores({
  rooms: "++id, name, location, capacity"
});

db.version(2).stores({
  rooms: "++id, name, location, capacity",
  users: "++id, &email, role"
});

db.version(3).stores({
  rooms: "++id, name, location, capacity",
  users: "++id, &email, role",
  bookings: "++id, roomId, userId, date, status, [roomId+date], [userId+date]"
});

export default db;
