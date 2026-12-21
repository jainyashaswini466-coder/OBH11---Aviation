import "../SeatMap.css";

function SeatMap() {
  const rows = [];
  const seatLetters = ["A", "B", "C", "", "D", "E", "F"];

  for (let i = 1; i <= 20; i++) {
    const seats = [];

    for (let s = 1; s <= 7; s++) {
      if (s === 4) {
        seats.push(
          <div className="aisle" key={s}>
            {i}
          </div>
        );
      } else {
        seats.push(
          <div className="seat" key={s}>
            {i}{seatLetters[s - 1]}
          </div>
        );
      }
    }

    rows.push(
      <div className="seat-row" key={i}>
        {seats}
      </div>
    );
  }

  return <div className="seat-map">{rows}</div>;
}

export default SeatMap;