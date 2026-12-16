# CampusMeet

A college event directory and registration system. Guests can browse events, students can reserve and release seats, organizers manage their own events, and admins manage all events through the same dashboard.

## For mentor only — evaluation guide

**[Open the mentor sign-in page](http://127.0.0.1:5182/login)** after starting the demo below. These credentials work only in the local mentor demo. It runs the built React app and Express API against a fresh temporary MongoDB database. No Atlas account, private `.env` file or manual seeding is needed.

| Role | Login ID (email) | Demo password | What to check |
| --- | --- | --- | --- |
| Admin | `admin@demo.example` | `ReviewAdmin26!` | Manage all eight events, including events owned by the organizer |
| Organizer | `organizer@demo.example` | `ReviewEvents26!` | Manage seven owned events and search their student rosters |
| Student | `student@demo.example` | `ReviewStudent26!` | Browse, register, view and cancel personal registrations |

### Start the demo

Install Node.js 22.18 or newer with npm. Extract the ZIP and open a terminal in the folder containing this README. Run these commands in order in **one terminal**. The first run needs internet access for dependencies and the MongoDB binary.

```sh
cd client
npm ci
npm run build
cd ../server
npm ci
npm run mentor
```

Wait for **Mentor demo ready**. Keep the terminal open and use [http://127.0.0.1:5182/login](http://127.0.0.1:5182/login). Use **Sign out** in the account menu to switch roles. All times are in India Standard Time (IST).

### Suggested five-minute review

1. **Student** — Search for `Generative AI Workshop` and select **Register**. Check **My Registrations**. The workshop should show 99 of 100 seats left. Leave the registration active for the next step.
2. **Organizer** — Open **Manage Events → Generative AI Workshop → Students**. Search for `student@demo.example`. Expect one registration and 99 available seats. The admin-owned **Campus Club Meetup** is visible in the public directory but absent from this organizer’s management list.
3. **Admin** — Under **Manage Events**, confirm that both events are listed. Use **Create event** to publish a test event with capacity 1, a deadline tomorrow and an event date the following day. Use the row menu to edit the venue.
4. **Student** — Register for the one-seat event. Check that no second reservation is offered. Under **My Registrations**, cancel it and confirm that one seat becomes available again. Use **Past** to check that **Open Mic Evening** cannot be booked.
5. **Admin** — Cancel the test event from its row menu. Confirm that it remains listed as **Cancelled**. To check public sign-up, sign out and select **Sign up**. New accounts have the student role.

**Reset the demo** by pressing Ctrl+C and running `npm run mentor` again from `server`. Each run starts with fresh accounts, seven upcoming events and one past event. Close the previous browser tab and reopen the sign-in link. Demo changes are discarded on shutdown.

**Troubleshooting** — If the MongoDB binary download is blocked, set `MONGOMS_SYSTEM_BINARY` to the full path of an installed `mongod` executable and retry. If port 5182 is occupied, close the previous demo first. These logins are separate from the regular development server on port 5173.

**Automated checks** — Run `npm test` in `server` to exercise authentication, permissions, event validation, seat limits, concurrent bookings and cancellations. See the [verification report](VERIFICATION.md) for coverage and the [API reference](#http-api) for endpoints.

## Run locally for development

Use Node.js 22.18+ and npm. The client uses React, Vite, Tailwind CSS, customized shadcn/ui components with Radix primitives, Lucide, React Router, Axios and Sonner. The API uses Express, MongoDB, Mongoose, bcrypt, JWT, CORS and dotenv.

From the project root, open two terminals. In the first one run

```powershell
cd server
npm ci
# Only on a fresh checkout without server/.env
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Configure `server/.env` before starting the regular server. Keep that file private and out of archives and version control. The mentor demo above skips this setup.

| Variable | Use |
| --- | --- |
| PORT | API port, set to 3000. If changed, update the Vite proxy in client/vite.config.js. |
| MONGO_URI | Atlas connection string with a database name, or mongodb://127.0.0.1:27017/campusmeet for a running local MongoDB. For Atlas, allow your IP and use a database user with read/write access to this database. |
| JWT_SECRET | Random secret, e.g. generate one with `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` |
| JWT_EXPIRES_IN | Token lifetime, default 1d |
| CLIENT_URL | Allowed browser origin, default http://localhost:5173 |
| ORGANIZER_EMAIL, ORGANIZER_PASSWORD | Seed organizer credentials |
| ADMIN_EMAIL, ADMIN_PASSWORD | Seed administrator credentials |

The server uses the collections `campusmeet_users` and `campusmeet_events`. Staff emails must be different. Passwords need at least eight characters and no more than 72 UTF-8 bytes. Staff creation preserves existing accounts and never promotes a student. Changing seed values does not reset an existing password.

```powershell
# In server, optionally seed a new database once
npm run seed
# Alternatively, include seven upcoming events and one past event
npm run seed -- --events

npm start
# For automatic server restarts, use npm run dev instead
```

In the second terminal run

```powershell
cd client
npm ci
npm run dev
```

Open [CampusMeet](http://localhost:5173). Sign up for a student account or sign in using a seeded email and password. For an organizer, choose **Manage Events** and use the row menu to edit or cancel an event. **Students** opens its roster. The admin sees every organizer’s events.

## HTTP API

The Vite server proxies `/api` to port 3000. Send JSON bodies with `Content-Type: application/json`. Authentication returns `{ user, token }`. Pass `Authorization: Bearer <token>` to protected routes. Errors return `{ message }`. A student’s event data includes their own active `registrationId` when applicable.

| Method | Path | Access and behavior |
| --- | --- | --- |
| POST | /api/auth/register | Public student sign-up with name, email and password |
| POST | /api/auth/login | Public sign-in with email and password |
| GET | /api/events | Public list. Optional search, category, date (YYYY-MM-DD), period (upcoming, past or all). Add manage=1 for the signed-in staff member’s scope. |
| GET | /api/events/:id | Public details and seat counts |
| POST | /api/events | Staff create an event. The authenticated account owns it. |
| PUT | /api/events/:id | Owner or admin updates fields or sends `{"status":"cancelled"}` |
| POST | /api/events/:id/register | Student reserves one seat |
| GET | /api/registrations/my | Student sees their current registrations including past and cancelled events |
| DELETE | /api/registrations/:id | Student cancels their own active registration by registration ID |
| GET | /api/events/:id/registrations | Owner or admin sees active registrations. Optional search matches name or email. |

An event uses `title`, `description`, `category`, `venue`, `date`, `registrationDeadline` and integer `capacity`. Categories are Workshop, Technical, Cultural, Competition, Talk / Seminar, Sports and Other. Supply ISO timestamps with Z or an explicit offset. The UI and calendar day filters use India Standard Time.

Each registration is embedded in its event. MongoDB conditionally updates one document to reserve a seat, preventing simultaneous requests from overselling or duplicating a registration. Only active entries count. Students can cancel before the deadline while the event is active and upcoming. Event cancellation retains the roster and blocks changes and new reservations.

## Verification

Run `npm test` in server. The tests start a temporary MongoDB process and do not use the Atlas credentials. The first run downloads a MongoDB binary if needed. To use an installed binary on Windows, set `$env:MONGOMS_SYSTEM_BINARY` to the full path to mongod.exe first. Run `npm run build` in client for the production build. See [verification report](VERIFICATION.md) for coverage.

## Photography

The [banner](client/public/campus.jpg) and [category sheet](client/public/categories.jpg) are local JPEG assets made with the built-in image generation tool. Categories select a fixed region of the sheet using CSS. [Generation prompts](PHOTO-PROMPTS.md).
