import client from './client';

export const getAllTheatres = () => client.get('/theatres');

export const getTheatresByCity = (city) => client.get(`/theatres/city/${city}`);

export const getScreensForTheatre = (theatreId) =>
  client.get(`/theatres/${theatreId}/screens`);

export const createTheatre = (payload) => client.post('/theatres', payload);

export const createScreen = (payload) => client.post('/theatres/screens', payload);

// The backend hides Screen.theatre with @JsonIgnore (to avoid infinite
// recursion), so a Show's JSON never carries its theatre's name directly.
// This walks theatres -> screens once and builds a screenId -> theatre map
// so the UI can still show "which cinema" a show belongs to.
export const buildScreenTheatreMap = async () => {
  const theatresRes = await getAllTheatres();
  const theatres = theatresRes.data || [];
  const screenLists = await Promise.all(
    theatres.map((t) => getScreensForTheatre(t.id).then((r) => r.data || []).catch(() => []))
  );
  const map = new Map();
  theatres.forEach((theatre, idx) => {
    (screenLists[idx] || []).forEach((screen) => {
      map.set(screen.id, { theatreName: theatre.name, city: theatre.city, screenName: screen.name, screenType: screen.screenType });
    });
  });
  return map;
};
