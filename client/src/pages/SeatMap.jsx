import "../SeatMap.css";

const letters = ["A", "B", "C", "", "D", "E", "F"];

export default function SeatMap({
  seatRows = 20,
  bookedSeats = [],
  selectedSeat = "",
  onSelect,
  disabled = false,
}) {
  return (
    <div className="seat-map-scroll">
      <div className="seat-map">
        {Array.from({ length: seatRows }, (_, index) => {
          const row = index + 1;

          return (
            <div className="seat-row" key={row}>
              {letters.map((letter) => {
                if (!letter) {
                  return <div className="aisle" key="aisle">{row}</div>;
                }

                const seat = `${row}${letter}`;
                const booked = bookedSeats.includes(seat);

                if (!onSelect) {
                  return <div className="seat" key={seat}>{seat}</div>;
                }

                return (
                  <button
                    key={seat}
                    type="button"
                    className="seat"
                    disabled={booked || disabled}
                    data-booked={booked}
                    aria-pressed={!booked && selectedSeat === seat}
                    onClick={() => onSelect(seat)}
                  >
                    {seat}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}