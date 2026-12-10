import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
// export default function FlightCard({ flight, ids, setIds }) {
export default function FlightCard({ flight, ids, dispatch }) {
  
  
  function handleSave(id) {
    dispatch({ type: "toggle", id });
  }

  // function handleSave(id) {
  //   // console.log("Flight saved with id:", id);

  //   ids.includes(id)
  //     ? setIds(ids.filter((flight) => flight !== id))
  //     : setIds([...ids, id]);

  //   // console.log(ids)
  // }

  // useEffect(() => {
  //     console.log("Updated array:", ids);
  //     console.log("Updated length:", ids.length);
  // }, [ids]);

  return (
    <article className="flight-card">
      <div className="card-top">
        <span className="badge">Non-stop</span>
        <span>{flight.flightNumber}</span>
      </div>
      <h2>
        {flight.origin} <span className="arrow">→</span> {flight.destination}
      </h2>
      <p>
        {flight.airline} · {flight.duration}
      </p>
      <div className="times">
        <strong>{flight.departure}</strong>
        <span>→</span>
        <strong>{flight.arrival}</strong>
      </div>
      <div className="card-bottom">
        <div>
          <small>One-way from</small>
          <strong>₹{flight.price.toLocaleString("en-IN")}</strong>
        </div>
        <button onClick={() => handleSave(flight.id)} className="button ">
          {ids.includes(flight.id) ? "Remove" : "Save"}
        </button>
        <Link className="button secondary" to={`/flights/${flight.id}`}>
          View details
        </Link>
      </div>
    </article>
  );
}
