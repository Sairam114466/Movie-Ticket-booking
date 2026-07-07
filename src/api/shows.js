import client from './client';

export const getShowsForMovie = (movieId) => client.get(`/shows/movie/${movieId}`);

export const getSeatMap = (showId) => client.get(`/shows/${showId}/seats`);

export const createShow = (payload) => client.post('/shows', payload);
