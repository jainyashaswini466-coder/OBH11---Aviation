import mongoose from "mongoose";

const flightSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  flightNumber: { type: String, required: true },
  airline: String,
  origin: { type: String, required: true },
  destination: { type: String, required: true },
  departure: String,
  arrival: String,
  duration: String,
  route: String,
  aircraft: String,
  baggage: String,
  price: { type: Number, required: true, min: 0 },
  seatRows: { type: Number, default: 3, min: 1 },
});

export default mongoose.model("Flight", flightSchema);