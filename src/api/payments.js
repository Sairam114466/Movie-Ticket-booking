import client from './client';

export const payForBooking = (payload) => client.post('/payments', payload);
