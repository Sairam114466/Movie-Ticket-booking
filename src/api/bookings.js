import client from './client';

export const createBooking = (payload) => client.post('/bookings', payload);

export const getMyBookings = () => client.get('/bookings/my');

export const cancelBooking = (id) => client.delete(`/bookings/${id}`);
