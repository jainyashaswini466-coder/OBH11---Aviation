import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    flightId: { type: String, required: true },
    seat: { type: String, required: true },
    passengerName: { type: String, required: true, trim: true },
    totalPrice: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);
bookingSchema.index({ flightId: 1, seat: 1 }, { unique: true });
// Why: 2A can be booked on different flights. MongoDB allows only one booking for the same flight and seat together.

export default mongoose.model("Booking", bookingSchema);