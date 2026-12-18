import mongoose from "mongoose";
import Flight from "./Model/Flight.js";
import flights from "./data/flights.js";

await mongoose.connect(process.env.MONGO_URL);

try {
  await Flight.init();

  for (const flight of flights) {
    await Flight.updateOne(
      { id: flight.id },
      { $set: { ...flight, seatRows: 3 } },
      { upsert: true, runValidators: true }
    );
  }

  console.log("Sample flights seeded.");
} finally {
  await mongoose.disconnect();
}