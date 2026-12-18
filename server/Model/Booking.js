import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    flightId: { type: String, required: true },
    passengerName: { type: String, required: true, trim: true },
    totalPrice: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Booking", bookingSchema);