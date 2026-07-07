import client from './client';

export const getAllMovies = () => client.get('/movies');

export const getMovieById = (id) => client.get(`/movies/${id}`);

export const searchMoviesByTitle = (title) =>
  client.get('/movies/search', { params: { title } });

export const getMoviesByGenre = (genre) => client.get(`/movies/genre/${genre}`);

export const createMovie = (payload) => client.post('/movies', payload);

export const updateMovie = (id, payload) => client.put(`/movies/${id}`, payload);

export const deleteMovie = (id) => client.delete(`/movies/${id}`);
