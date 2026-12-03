# Best Community Service

This is a web app for a local non-profit community centre, built as a course prototype for SE 3290. It covers room and event booking, classes, transportation, home care and donations, and it's designed from the team's Figma prototype.

> **This is a demo.** Payments, emails and volunteer background checks are simulated. All data is fictional and is stored only in your browser (localStorage). Don't enter real personal details or real passwords.

## Try it
- **Demo account:** `demo@bcs.test` / `demo1234`, or create your own account; it's simulated.
- **Card payments:** any card number with 12–19 digits works. Numbers ending in `0000` are declined, so you can see the error screen.
- **Start over:** "Reset demo data" in the footer clears all bookings and signs you out.
- **Volunteer flow:** run it in the same browser. Cover a slot as a volunteer, then book it as a user.

## What you can do
- **Rooms & Events:** search rooms, then book a time slot with equipment and catering.
- **Classes:** register for a class ($10), or volunteer to teach a new one.
- **Transportation:** view the shuttle map and timetable, book a ride ($5 per leg), or volunteer to drive.
- **Home Care:** book an elderly or disability care visit ($15), or volunteer as a caregiver.
- **Donations:** give anonymously, or as a signed-in donor.
- **Your account:** My Bookings, Profile, and notifications in the bell.

Volunteers cover time slots, and people can book only covered slots.

## Run locally
Requires Node 20 or newer.

```
npm install
npm run dev        # http://localhost:5173
npm run check      # lint + tests + production build
```

See [TESTING.md](TESTING.md) for what the 91 automated tests cover and the manual walkthrough of all 10 user journeys.

## How it's built
- **Stack:** Vite, React and React Router, with plain CSS Modules. The design colours and sizes come from Figma (see `src/index.css`).
- **`src/services/`:** a mock backend. Every page calls these async functions instead of touching storage directly, so a real API could replace this folder later.
  - `seed.js`: demo data and prices.
  - `slots.js`: calendars and checkout holds.
  - `bookings.js`, `payments.js`, `auth.js` and `notify.js`.
- **`src/components/`:** the shared layout, form kit, week calendar and checkout.
- **`src/pages/`:** one folder per service.
- **Hosting:** deployed on Vercel. `vercel.json` sends every path to the app so page refreshes work.
