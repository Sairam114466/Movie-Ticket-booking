import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { payForBooking } from '../api/payments';
import { useToast } from '../context/ToastContext';

const METHODS = [
  { value: 'CREDIT_CARD', label: 'Credit Card' },
  { value: 'DEBIT_CARD', label: 'Debit Card' },
  { value: 'UPI', label: 'UPI' },
  { value: 'NET_BANKING', label: 'Net Banking' },
  { value: 'WALLET', label: 'Wallet' },
];

export default function Payment() {
  const { bookingId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { notify } = useToast();

  const booking = location.state?.booking;
  const [method, setMethod] = useState('CREDIT_CARD');
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);

  const handlePay = async () => {
    setProcessing(true);
    try {
      const res = await payForBooking({ bookingId: Number(bookingId), method });
      setResult(res.data);
      if (res.data.status === 'SUCCESS') {
        notify('Payment successful &mdash; booking confirmed!', 'success');
      } else {
        notify('Payment failed &mdash; seats were released.', 'error');
      }
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="page page--narrow">
      <section className="section">
        <div className="section__header"><h2>Complete payment</h2></div>

        {booking && (
          <div className="ticket-summary">
            <h3>{booking.movieTitle}</h3>
            <p>{booking.theatreName} &middot; {booking.screenName}</p>
            <p>{booking.showDate} at {booking.showTime}</p>
            <p>Seats: {booking.seatNumbers?.join(', ')}</p>
            <p className="ticket-summary__total">Total: &#8377;{booking.totalAmount?.toFixed(0)}</p>
          </div>
        )}

        {!result ? (
          <>
            <div className="payment-methods">
              {METHODS.map((m) => (
                <button
                  key={m.value}
                  className={method === m.value ? 'chip chip--active' : 'chip'}
                  onClick={() => setMethod(m.value)}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <p className="payment-note">This is a simulated gateway &mdash; no real card details are needed.</p>
            <button className="btn btn--primary btn--block" onClick={handlePay} disabled={processing}>
              {processing ? 'Processing&hellip;' : `Pay ${booking ? `₹${booking.totalAmount?.toFixed(0)}` : 'now'}`}
            </button>
          </>
        ) : (
          <div className={`alert ${result.status === 'SUCCESS' ? 'alert--success' : 'alert--error'}`}>
            <p>
              {result.status === 'SUCCESS'
                ? 'Payment successful! Your booking is confirmed.'
                : 'Payment failed. Your seats have been released back into the pool.'}
            </p>
            <div className="alert__actions">
              <button className="btn btn--primary btn--sm" onClick={() => navigate('/my-bookings')}>
                View my tickets
              </button>
              <button className="btn btn--ghost btn--sm" onClick={() => navigate('/')}>
                Back to movies
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
