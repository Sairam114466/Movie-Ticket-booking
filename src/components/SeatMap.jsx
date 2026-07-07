function groupByRow(seats) {
  const rows = new Map();
  for (const seat of seats) {
    const rowLetter = seat.seatNumber.match(/^[A-Za-z]+/)?.[0] || '?';
    if (!rows.has(rowLetter)) rows.set(rowLetter, []);
    rows.get(rowLetter).push(seat);
  }
  const sortByCol = (a, b) => {
    const na = parseInt(a.seatNumber.replace(/^[A-Za-z]+/, ''), 10) || 0;
    const nb = parseInt(b.seatNumber.replace(/^[A-Za-z]+/, ''), 10) || 0;
    return na - nb;
  };
  return [...rows.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([row, list]) => [row, list.sort(sortByCol)]);
}

export default function SeatMap({ seats, selected, onToggle }) {
  const rows = groupByRow(seats);

  return (
    <div className="seatmap">
      <div className="seatmap__screen">
        <div className="seatmap__screen-curve" />
        <span>SCREEN</span>
      </div>

      <div className="seatmap__rows">
        {rows.map(([row, rowSeats]) => (
          <div className="seatmap__row" key={row}>
            <span className="seatmap__row-label">{row}</span>
            <div className="seatmap__seats">
              {rowSeats.map((seat) => {
                const isBooked = seat.status !== 'AVAILABLE';
                const isSelected = selected.includes(seat.showSeatId);
                return (
                  <button
                    key={seat.showSeatId}
                    type="button"
                    disabled={isBooked}
                    className={[
                      'seat',
                      `seat--${(seat.seatType || 'REGULAR').toLowerCase()}`,
                      isBooked ? 'seat--taken' : '',
                      isSelected ? 'seat--selected' : '',
                    ].join(' ').trim()}
                    title={`${seat.seatNumber} · ${seat.seatType} · ₹${seat.price.toFixed(0)}`}
                    onClick={() => onToggle(seat)}
                  >
                    {seat.seatNumber.replace(/^[A-Za-z]+/, '')}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="seatmap__legend">
        <span><i className="seat-swatch seat-swatch--available" /> Available</span>
        <span><i className="seat-swatch seat-swatch--selected" /> Selected</span>
        <span><i className="seat-swatch seat-swatch--taken" /> Taken</span>
        <span><i className="seat-swatch seat-swatch--premium" /> Premium</span>
        <span><i className="seat-swatch seat-swatch--recliner" /> Recliner</span>
      </div>
    </div>
  );
}
