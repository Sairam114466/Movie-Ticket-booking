import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getSeatMap } from '../api/shows';
import { createBooking } from '../api/bookings';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';
import SeatMap from '../components/SeatMap';

const MAX_SEATS = 8;

export default function SeatSelection() {
  const { showId } = useParams();
  const navigate = useNavigate();
  const { notify } = useToast();

  const [seats, setSeats] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  const loadSeats = async () => {
    setLoading(true);
    try {
      const res = await getSeatMap(showId);
      setSeats(res.data || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadSeats(); }, [showId]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedSeats = useMemo(
    () => seats.filter((s) => selectedIds.includes(s.showSeatId)),
    [seats, selectedIds]
  );

  const total = selectedSeats.reduce((sum, s) => sum + s.price, 0);

  const toggleSeat = (seat) => {
    if (seat.status !== 'AVAILABLE') return;
    setSelectedIds((prev) => {
      if (prev.includes(seat.showSeatId)) return prev.filter((id) => id !== seat.showSeatId);
      if (prev.length >= MAX_SEATS) {
        notify(`You can select up to ${MAX_SEATS} seats per booking.`, 'info');
        return prev;
      }
      return [...prev, seat.showSeatId];
    });
  };

  const handleConfirm = async () => {
    if (selectedIds.length === 0) {
      notify('Select at least one seat first.', 'info');
      return;
    }
    setBooking(true);
    try {
      const res = await createBooking({ showId: Number(showId), showSeatIds: selectedIds });
      notify('Seats locked! Complete payment within 5 minutes.', 'success');
      navigate(`/payment/${res.data.bookingId}`, { state: { booking: res.data } });
    } catch (err) {
      notify(err.message, 'error');
      loadSeats();
      setSelectedIds([]);
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <div className="page"><Loader label="Mapping the theatre" /></div>;

  return (
    <div className="page">
      <section className="section">
        <div className="section__header"><h2>Pick your seats</h2></div>

        {seats.length === 0 ? (
          <p className="empty-state">This show has no seat layout yet.</p>
        ) : (
          <>
            <SeatMap seats={seats} selected={selectedIds} onToggle={toggleSeat} />

            <div className="booking-bar">
              <div className="booking-bar__summary">
                <strong>{selectedSeats.length}</strong> seat{selectedSeats.length === 1 ? '' : 's'} selected
                {selectedSeats.length > 0 && (
                  <span className="booking-bar__seats">
                    {selectedSeats.map((s) => s.seatNumber).join(', ')}
                  </span>
                )}
              </div>
              <div className="booking-bar__total">Total: &#8377;{total.toFixed(0)}</div>
              <button
                className="btn btn--primary"
                disabled={selectedIds.length === 0 || booking}
                onClick={handleConfirm}
              >
                {booking ? 'Locking seats&hellip;' : 'Continue to payment'}
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
