import { useEffect, useReducer, useState } from "react";
import FlightCard from "../components/FlightCard";
import { API_URL } from "../api";
import { useSearchParams } from "react-router-dom"

function savedFlightsReducer(ids,action) {
  if (action.type === "toggle") {
    const id = action.id;

    if (ids.includes(id)) {
      return ids.filter((savedId) => savedId !== id);
    }

    return [...ids, id];
  }
  if (action.type === "clear-all") {
    return [];
  }
  return ids;
}


export default function Flights() {
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // const [savedIds, setSavedIds] = useState([]);
  const [savedIds, dispatch] = useReducer(savedFlightsReducer, []);

  const [params] = useSearchParams();
  const origin = (params.get("origin") ?? "").trim().toLowerCase();
  const destination = (params.get("destination") ?? "").trim().toLowerCase();

  const matches = flights.filter((flight) =>
    (!origin || flight.origin.toLowerCase() === origin) &&
    (!destination || flight.destination.toLowerCase() === destination)
  );

  const visibleFlights = matches.length ? matches : flights;

  function handleClear() {
    dispatch({ type: "clear-all" });
  }

  useEffect(() => {
    // console.log("from flights page component", savedIds);
    const controller = new AbortController();
    async function loadFlights() {
      try {
        const response = await fetch(`${API_URL}/flights`, {
          signal: controller.signal,
        });
        if (!response.ok)
          throw new Error("Could not load flights. Please try again.");
        const data = await response.json();
        setFlights(data);
      } catch (error) {
        if (error.name !== "AbortError")
          setError(
            "Unable to load flights. Check that the server is running and refresh the page.",
          );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadFlights();
    // Cancel a pending request when this page unmounts.
    return () => controller.abort();
  },[]);

  return (
    <section>
      {console.log('flights page re0rendered')}
      {/* <div className="fixed-div">{savedIds.length}</div>
      <button onClick={handleClear} className="clear button">
        ClearAll
      </button> */}
      <div className="page-heading">
        <span className="eyebrow">FIND YOUR NEXT DESTINATION</span>
        <h1>Explore flights</h1>
        <p>
          Simple routes. New possibilities. All times are local to each airport.
        </p>
      </div>
      {loading && (
        <p className="panel" role="status">
          Loading flights…
        </p>
      )}
      {error && (
        <p className="panel error" role="alert">
          {error}
        </p>
      )}
      {!loading && !error && flights.length === 0 && (
        <p className="panel">No flights available right now.</p>
      )}
      {!loading && !error && (
        <div className="flight-grid">
          {/* <span>{visibleFlights.length}</span> */}
          {visibleFlights.map((flight) => (
            // <FlightCard  ids = {savedIds} setIds = {setSavedIds} key={flight.id} flight={flight} />
            <FlightCard
              key={flight.id}
              flight={flight}
              ids={savedIds }
              dispatch={dispatch}
            />
          ))}
        </div>
      )}
    </section>
  );
}
