import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { API_URL } from "../api";

export default function FlightDetails() {
  const { id } = useParams();
  const [flight, setFlight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [passenger, setPassenger] = useState({
    name: "",
    lastname: "",
    email: "",
    phone: 0,
  });

  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();
    if (!flight) return;

    const passengerName = `${passenger.name} ${passenger.lastname}`.trim();
    if (!passengerName) return;

    navigate(`/flights/${flight.id}/book`, {
      state: { passengerName },
    });
  }
  // Why: The URL tells the booking page which flight to load. Navigation state prefills the passenger name. This first booking saves the name, seat, user, flight, and fare.

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    setFlight(null);
    async function loadFlight() {
      try {
        const response = await fetch(`${API_URL}/flights/${id}`, {
          signal: controller.signal,
        });
        if (response.status === 404)
          throw new Error("Flight not found. Choose another flight.");
        if (!response.ok)
          throw new Error("Could not load this flight. Please try again.");
        setFlight(await response.json());
      } catch (error) {
        if (error.name !== "AbortError")
          setError(error.message || "Unable to load flight.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadFlight();
    return () => controller.abort();
  }, [id]);

  return (
    <section className="details-page" style={{ display: "flex" }}>
      <div>
        <Link className="back-link" to="/flights">
          ← All flights
        </Link>
        {loading && (
          <p className="panel" role="status">
            Loading flight details…
          </p>
        )}
        {error && (
          <p className="panel error" role="alert">
            {error}
          </p>
        )}
        {!loading && !error && !flight && (
          <p className="panel">No flight details available.</p>
        )}
        {!loading && !error && flight && (
          <article className="panel details">
            <span className="badge">Non-stop · {flight.flightNumber}</span>
            <h1>
              {flight.origin} → {flight.destination}
            </h1>
            <p>
              {flight.airline} · {flight.route}
            </p>
            <div className="detail-times">
              <div>
                <small>Departure</small>
                <strong>{flight.departure}</strong>
                <span>{flight.origin}</span>
              </div>
              <span>{flight.duration}</span>
              <div>
                <small>Arrival</small>
                <strong>{flight.arrival}</strong>
                <span>{flight.destination}</span>
              </div>
            </div>
            <dl>
              <div>
                <dt>Aircraft</dt>
                <dd>{flight.aircraft}</dd>
              </div>
              <div>
                <dt>Baggage allowance</dt>
                <dd>{flight.baggage}</dd>
              </div>
              <div>
                <dt>Sample one-way fare</dt>
                <dd>₹{flight.price.toLocaleString("en-IN")}</dd>
              </div>
            </dl>
            <div className="book-btn">
              {/* <button className='button' onClick={handleBook}>Continue</button> */}
              {/* <Link className="button" to={`/flights/${flight.id}/book`}>Book</Link> */}
              {/* <p className="muted">Fictional flight data for practice. Booking will be added in a future class.</p> */}
            </div>
          </article>
        )}
      </div>
      <section style={{ marginTop: "40px" }} className="login-page panel">
        <span className="eyebrow">WELCOME ABOARD</span>
        <h2>Passenger Details</h2>
        <p>Your journey continues here.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="name">First Name</label>
          <input
            id="name"
            type="text"
            value={passenger.name}
            onChange={(e) =>
              setPassenger({ ...passenger, name: e.target.value })
            }
            placeholder="first & middle name"
            required
          />
          <label htmlFor="lname">Last Name</label>
          <input
            id="lname"
            type="text"
            value={passenger.lastname}
            onChange={(e) =>
              setPassenger({ ...passenger, lastname: e.target.value })
            }
            placeholder="last name"
            required
          />
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            value={passenger.email}
            onChange={(e) =>
              setPassenger({ ...passenger, email: e.target.value })
            }
            placeholder="you@example.com"
            autoComplete="email"
            // required
          />
          <label htmlFor="phone">Phone Number</label>
          <input
            id="phone"
            type="number"
            value={passenger.phone}
            onChange={(e) =>
              setPassenger({ ...passenger, phone: e.target.value })
            }
            placeholder="Enter your phone number"
            required
          />

          <button className="button" type="submit">
            continue
          </button>
        </form>

        {/* {message && <p role="status">{message}</p>} */}
      </section>
    </section>
  );
}
