# Event Registration System

Node.js + Express + MongoDB (Mongoose), with a static HTML/CSS/JS frontend.

## Features
- **Admin:** add, view, update and delete events (title, date, venue, seat limit).
- **User:** register, log in and out, view events, register for an event and cancel.
- **Seats:** seats left go down and up automatically, and a full event can't be booked (atomic MongoDB update).
- **Access:** only the admin can change events; a user sees only their own registrations.
- **Validation:** HTML5 checks in the browser and checks on the server.

## Structure
```
backend/   server.js, models/ (User, Event), routes/ (auth, events), middleware/auth.js
docs/      index, login, register, my, admin pages + js/ + css/   (GitHub Pages)
```

## Database (2 collections)
| Collection | Fields |
|---|---|
| users | name, email (unique), password (bcrypt hash), role (`user`/`admin`) |
| events | title, date, venue, seatLimit, seatsLeft, attendees [userId] |

## API routes (base `/api`)
| Method | URL | Access | Purpose |
|---|---|---|---|
| POST | /auth/register | public | Create a user account |
| POST | /auth/login | public | Log in, returns JWT (1 h) |
| GET | /events | public | List events |
| POST | /events | admin | Add event |
| PUT | /events/:id | admin | Update event |
| DELETE | /events/:id | admin | Delete event |
| POST | /events/:id/register | user | Register for event |
| DELETE | /events/:id/register | user | Cancel registration |
| GET | /my-registrations | user | Own registrations only |

Logout happens in the browser: the token is removed from `localStorage`.

## Security threats addressed
| Threat | Where it could happen | Fix in code |
|---|---|---|
| Weak authentication | Login, stored passwords | bcrypt hashing (`routes/auth.js`); JWT `expiresIn: '1h'` |
| Broken access control | Admin routes, other users' data | `auth` + `adminOnly` middleware (`middleware/auth.js`); `/my-registrations` filters by the token's user id |
| Missing input validation | All forms | HTML5 `required/min/minlength/type`; server checks in `routes/*.js` + Mongoose schema |
| XSS | Event titles/venues | Frontend renders data with `textContent`, never `innerHTML` |
| NoSQL injection | Login query | Inputs cast with `String()`, so `{"$ne":null}` objects can't be used |
| Exposed secrets | Git | `.env` is in `.gitignore`; secrets live in Render environment variables |

## Run locally (optional)
```bash
cd backend
cp .env.example .env
npm install
npm start
```
Then open `docs/index.html` with a local server (e.g. the VS Code Live Server extension). `docs/js/config.js` already points to `localhost:5000`.
