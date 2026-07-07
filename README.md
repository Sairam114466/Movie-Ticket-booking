# Marquee — Movie Ticket Booking Frontend

A React (Vite) frontend for the `movie-booking-backend` Spring Boot API. Built to match
its exact endpoints, DTOs and auth model (JWT bearer, role-based admin routes).

## Stack

- React 18 + Vite
- React Router v6
- Axios (with a JWT-attaching interceptor)
- Plain CSS with a small design-token system (no UI framework) — see `src/styles/global.css`

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Point the frontend at your backend (defaults to http://localhost:8080/api)
cp .env.example .env
# edit .env if your backend runs somewhere else

# 3. Run the backend (in the sibling movie-booking-backend project)
#    mvn spring-boot:run   →  starts on port 8080

# 4. Run the frontend
npm run dev
#    → http://localhost:5173
```

## What's implemented

| Area | Pages | Backend endpoints used |
|---|---|---|
| Auth | Login, Register (with genre picker) | `POST /api/auth/login`, `POST /api/auth/register` |
| Catalog | Home (search + genre filter), Movie detail | `GET /api/movies*`, `GET /api/reviews/movie/:id`, `POST /api/reviews` |
| Theatres | Theatre directory by city | `GET /api/theatres*` |
| Showtimes & seats | Showtimes on movie detail, seat map & selection | `GET /api/shows/movie/:id`, `GET /api/shows/:id/seats` |
| Booking | Lock seats → pay → confirmation | `POST /api/bookings`, `GET /api/bookings/my`, `DELETE /api/bookings/:id`, `POST /api/payments` |
| Recommendations | "For You" page, "You might also like" on movie detail | `GET /api/recommendations/for-me`, `GET /api/recommendations/similar/:id` |
| Admin (role `ROLE_ADMIN`) | Movies CRUD-ish, theatres/screens, show scheduling | `POST/PUT/DELETE /api/movies`, `POST /api/theatres`, `POST /api/theatres/screens`, `POST /api/shows` |

### One backend quirk this frontend works around

`Screen.theatre` is annotated `@JsonIgnore` on the backend (to avoid infinite JSON
recursion), so a `Show` payload never carries its theatre's name directly — only its
`screen` (id, name, type). `src/api/theatres.js` exports `buildScreenTheatreMap()`,
which walks `GET /api/theatres` → `GET /api/theatres/:id/screens` once and builds a
`screenId → { theatreName, city }` lookup so showtimes can still be grouped and
labelled by cinema.

## Project structure

```
src/
  api/            one file per backend resource (auth, movies, theatres, shows,
                   bookings, payments, reviews, recommendations) + the shared axios client
  context/         AuthContext (JWT/session) and ToastContext (notifications)
  components/      Navbar, Footer, MovieCard, SeatMap, StarRating, ProtectedRoute, Loader
  pages/           one file per route, plus pages/Admin/* for the admin console
  styles/          global.css — the whole design system lives in one file
```

## Notes

- The seat map polls nothing automatically; refresh the seat page if another user
  might be booking concurrently. `POST /api/bookings` will surface a clear error if a
  seat you picked gets taken between you loading the page and confirming.
- Admin routes are hidden from the nav and redirect home unless the logged-in user's
  role is `ROLE_ADMIN` (seed one via the backend's `DataSeeder`, or promote a user
  directly in the H2 console at `/h2-console`).
- Payment is a simulated gateway per the backend — no real card details are collected.
