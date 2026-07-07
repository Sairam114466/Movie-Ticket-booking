import client from './client';

export const getReviewsForMovie = (movieId) => client.get(`/reviews/movie/${movieId}`);

export const addReview = (payload) => client.post('/reviews', payload);
