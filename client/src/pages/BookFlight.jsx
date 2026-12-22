import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import SeatMap from "./SeatMap";
import { API_URL } from "../api";

export default function BookFlight() {
  const { id } = useParams();
  const { state } = useLocation();

  return (
    <BookingForm
      key={id}
      flightId={id}
      initialName={state?.passengerName ?? ""}
    />
  );
}
// SeatMap renders buttons. BookFlight owns the selection and sends the POST. After a refresh, its GET request reads bookedSeats from the server and passes them back to SeatMap.
function BookingForm({ flightId, initialName }) {
  const [flight, setFlight] = useState(null);
  const [passengerName, setPassengerName] = useState(initialName);
  const [selectedSeat, setSelectedSeat] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  const flightUrl = `${API_URL}/flights/${encodeURIComponent(flightId)}`;

  useEffect(() => {
    const controller = new AbortController();

    async function loadFlight() {
      try {
        const response = await fetch(flightUrl, {
          signal: controller.signal,
        });
        const data = await response.json();

        if (!response.ok) throw new Error(data.message || "Could not load flight.");

        setFlight(data);
      } catch (error) {
        if (error.name !== "AbortError") setMessage(error.message);
      }
    }

    loadFlight();
    return () => controller.abort();
  }, [flightUrl]);

  async function confirmBooking(event) {
    event.preventDefault();
    if (!selectedSeat || !passengerName.trim() || saving || confirmation) return;

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(`${flightUrl}/bookings`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passengerName, seat: selectedSeat }),
      });
      const data = await response.json();

      if (response.ok || response.status === 409) {
        setFlight((current) => ({
          ...current,
          bookedSeats: [...current.bookedSeats, selectedSeat],
        }));
        setSelectedSeat("");
      }

      if (!response.ok) throw new Error(data.message || "Booking failed.");

      setConfirmation(data);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  if (!flight) return <p role="status">{message || "Loading flight…"}</p>;

  return (
    <section className="panel">
      <h1>{flight.origin} → {flight.destination}</h1>
      <h3>{flight.flightNumber}</h3>
      <form onSubmit={confirmBooking}>
        <label>
          Passenger name{" "}
          <input
            value={passengerName}
            onChange={(event) => setPassengerName(event.target.value)}
            required
            disabled={saving || Boolean(confirmation)}
          />
        </label>

        <SeatMap
          seatRows={flight.seatRows}
          bookedSeats={flight.bookedSeats}
          selectedSeat={selectedSeat}
          onSelect={setSelectedSeat}
          disabled={saving || Boolean(confirmation)}
        />

        <p role="status">
          {confirmation
            ? `Seat ${confirmation.seat} confirmed. Booking ID: ${confirmation.bookingId}`
            : `Selected seat: ${selectedSeat || "none"}`}
        </p>

        {message && <p role="alert">{message}</p>}

        <button
          className="button"
          type="submit"
          disabled={!selectedSeat || !passengerName.trim() || saving || Boolean(confirmation)}
        >
          {saving ? "Confirming…" : "Confirm booking"}
        </button>
      </form>
    </section>
  );
}