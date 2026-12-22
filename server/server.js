import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import multer from "multer";
import path from "node:path";
import mongoose from "mongoose";

import authRouter, { verifyToken } from "./Routes/auth.routes.js";
import flights from "./data/flights.js";
import User from "./Model/User.js";
import Booking from "./Model/Booking.js";

const app = express();
const port = process.env.PORT || 5000;
const mongoUrl = process.env.MONGO_URL;

if (!mongoUrl || !process.env.JWT_SECRET) {
  throw new Error("Set MONGO_URL and JWT_SECRET in server/.env.");
}

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

// Mount signup, login, logout, and profile.
app.use(authRouter);

// Avatar upload
const uploadDir = path.resolve("uploads");
const upload = multer({ dest: uploadDir });

app.use("/uploads", express.static(uploadDir));

// app.post("/edit", upload.single("avatar"), (req, res) => {
//   if (!req.file) {
//     return res.status(400).json({ error: "Choose a profile photo." });
//   }

//   return res.json({ avatarUrl: `/uploads/${req.file.filename}` });
// });

// Flight routes

app.post("/edit", verifyToken, upload.single("avatar"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Choose a profile photo." });
  }

  const avatarUrl = `/uploads/${req.file.filename}`;

  req.user.avatarUrl = avatarUrl;
  await req.user.save();

  return res.json({ avatarUrl });
});

app.get("/api/flights", (req, res) => {
  return res.json(flights);
});















const SEAT_ROWS = 20;

app.get("/api/flights/:id", async (req, res) => {
  console.log("Updated flight details handler hit")
  //check if Flight model is supposed to be considered.
  const flight = flights.find((item) => item.id === req.params.id);

  if (!flight) {
    return res.status(404).json({ message: "Flight not found." });
  }
  
  // study
  {  const bookings = await Booking.find({ flightId: flight.id }).select("seat");

  return res.json({
    ...flight,
    seatRows: 20,
    bookedSeats: bookings.map((booking) => booking.seat),
  });}
});



app.post("/api/flights/:id/bookings", verifyToken, async (req, res) => {
  const flight = flights.find((item) => item.id === req.params.id);
  //search on the flight model instead of server flights file
  if (!flight) {
    return res.status(404).json({ message: "Flight not found." });
  }
  const { passengerName, seat } = req.body ?? {};
  try {
    const booking = await Booking.create({
      flightId: flight.id,
      userId: req.user._id,
      passengerName: passengerName.trim(),
      seat,
      totalPrice: flight.price,
    });


    return res.status(201).json({
      bookingId: booking._id,
      seat: booking.seat,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "That seat is already booked. Choose another.",
      });
    }

    throw error;
  }
});




















app.get("/users", async (req, res) => {
  const users = await User.find({});

  res.json(users);
});

app.use((req, res) => {
  return res.status(404).json({ message: "Route not found." });
});

// Send JSON for errors forwarded by routes or middleware.
app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof multer.MulterError) {
    return res.status(400).json({ error: error.message });
  }

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON request." });
  }

  console.error("Request failed:", error.name);
  return res
    .status(500)
    .json({ message: "Something went wrong on the server." });
});

await mongoose.connect(mongoUrl);
console.log("MongoDB connected");

await Booking.createIndexes();

app.listen(port, () => {
  console.log(`Flight API running on http://localhost:${port}`);
});
