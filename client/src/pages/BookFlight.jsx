import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { API_URL } from "../api";

const letters = ["A", "B", "C", "D", "E", "F"];

export default function BookFlight() {
  const { id } = useParams();
  return <SeatMap key={id} flightId={id} />;
}

function SeatMap({ flightId }) {
  const [seatMap, setSeatMap] = useState(null);
  const [selectedSeat, setSelectedSeat] = useState("");
  const [message, setMessage] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const [saving, setSaving] = useState(false);

  const flightUrl = `${API_URL}/flights/${flightId}`;

  useEffect(() => {
    const controller = new AbortController();

    async function loadSeats() {
      try {
        const response = await fetch(`${flightUrl}/seats`, {
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Could not load seats.");
        setSeatMap(data);
      } catch (error) {
        if (error.name !== "AbortError") setMessage(error.message);
      }
    }

    loadSeats();
    return () => controller.abort();
  }, [flightUrl]);

  async function confirmSeat() {
    if (!selectedSeat || saving || confirmation) return;
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(`${flightUrl}/bookings`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seat: selectedSeat }),
      });

      const data = await response.json();
      if (response.status === 409) {
        setSeatMap((map) => ({
          ...map,
          bookedSeats: [...map.bookedSeats, selectedSeat],
        }));
        setSelectedSeat("");
      }
      if (!response.ok) throw new Error(data.message || "Could not book the seat.");

      setSeatMap((map) => ({
        ...map,
        bookedSeats: [...map.bookedSeats, data.seat],
      }));
      setConfirmation(data);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  if (!seatMap) return <p role="status">{message || "Loading seats…"}</p>;

  return (
    <section className="panel">
      <h1>Choose a seat</h1>
      {Array.from({ length: seatMap.seatRows }, (_, index) => (
        <div className="seat-row" key={index + 1}>
          {letters.map((letter) => {
            const seat = `${index + 1}${letter}`;
            const booked = seatMap.bookedSeats.includes(seat);

            return (
              <button
                className="seat"
                key={seat}
                type="button"
                disabled={booked || saving || Boolean(confirmation)}
                aria-pressed={!booked && seat === selectedSeat}
                onClick={() => setSelectedSeat(seat)}
              >
                {seat}{booked ? " ×" : ""}
              </button>
            );
          })}
        </div>
      ))}
      <p>× Booked</p>
      <p role="status">
        {confirmation
          ? `Seat ${confirmation.seat} confirmed. Booking ID: ${confirmation.bookingId}`
          : `Selected seat: ${selectedSeat || "none"}`}
      </p>
      {message && <p role="alert">{message}</p>}
      <button
        className="button"
        type="button"
        disabled={!selectedSeat || saving || Boolean(confirmation)}
        onClick={confirmSeat}
      >
        {saving ? "Confirming…" : "Confirm seat"}
      </button>
    </section>
  );
}