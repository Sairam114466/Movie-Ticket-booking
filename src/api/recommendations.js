import client from './client';

export const getRecommendationsForMe = (limit = 10) =>
  client.get('/recommendations/for-me', { params: { limit } });

export const getSimilarMovies = (movieId, limit = 6) =>
  client.get(`/recommendations/similar/${movieId}`, { params: { limit } });
