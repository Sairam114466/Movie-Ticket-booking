import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cancelBooking, getMyBookings } from '../api/bookings';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';

const STATUS_LABEL = {
  PENDING: 'Awaiting payment',
  CONFIRMED: 'Confirmed',
  CANCELLED: 'Cancelled',
  EXPIRED: 'Expired',
};

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { notify } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const res = await getMyBookings();
      setBookings(res.data || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking and release the seats?')) return;
    try {
      await cancelBooking(id);
      notify('Booking cancelled.', 'success');
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  if (loading) return <div className="page"><Loader label="Pulling your tickets" /></div>;

  return (
    <div className="page">
      <section className="section">
        <div className="section__header"><h2>My Tickets</h2></div>

        {bookings.length === 0 ? (
          <p className="empty-state">No bookings yet &mdash; go find something to watch.</p>
        ) : (
          <div className="booking-grid">
            {bookings.map((b) => (
              <div className="ticket-card" key={b.bookingId}>
                <div className="ticket-card__main">
                  <div className={`status-badge status-badge--${b.status.toLowerCase()}`}>
                    {STATUS_LABEL[b.status] || b.status}
                  </div>
                  <h3>{b.movieTitle}</h3>
                  <p>{b.theatreName} &middot; {b.screenName}</p>
                  <p>{b.showDate} at {b.showTime}</p>
                  <p>Seats: {b.seatNumbers?.join(', ')}</p>
                  <p className="ticket-card__ref">Ref: {b.bookingReference}</p>
                </div>
                <div className="ticket-card__perforation" aria-hidden="true" />
                <div className="ticket-card__side">
                  <span className="ticket-card__amount">&#8377;{b.totalAmount?.toFixed(0)}</span>
                  {b.status === 'PENDING' && (
                    <Link className="btn btn--primary btn--sm" to={`/payment/${b.bookingId}`} state={{ booking: b }}>
                      Pay now
                    </Link>
                  )}
                  {(b.status === 'PENDING' || b.status === 'CONFIRMED') && (
                    <button className="btn btn--ghost btn--sm" onClick={() => handleCancel(b.bookingId)}>
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
