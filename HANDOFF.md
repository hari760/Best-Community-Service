# Handoff note: Best Community Service (functional prototype)

**Status as of 2 Dec 2026:** a functional prototype, live at https://best-community-service-bay.vercel.app. It is not production-ready. The full details are in [README.md](README.md) and [TESTING.md](TESTING.md).

## 1. Purpose and scope
A course prototype (SE 3290) of the Best Community Service website: Rooms & Events, Classes, Transportation, Home Care and Donations, plus accounts, My Bookings and notifications. It is built from the team's Figma prototype. Payments, emails and volunteer checks are simulated, and the layout is desktop only.

## 2. Commands (verified with Node 24.14 / npm 11.9)
`npm install` · `npm run dev` · `npm test` (92 passing) · `npm run lint` · `npm run build` · `npm run preview` · `npm run check` (all three together).
Demo sign-in: `demo@bcs.test` / `demo1234`.

## 3. Live site, redeploying and rolling back
- **Hosting:** Vercel Hobby (free), personal account, public. Every `git push` to `main` redeploys automatically.
- **Rollback:** Vercel → Deployments → choose an earlier deployment → ⋯ → **Promote to Production**. Alternatively, `git revert` the change and push.

## 4. What's complete
- **Requirements:** all SRS requirements REQ-1-1 to REQ-7-4, and proposed items P-01 to P-11.
- **WBS:** packages 1.x–6.x, plus 7.1 and 7.3.1–7.3.2.
- **Work packages:** WP0–WP20 built.
- **Journeys:** all 10 user journeys pass in the automated tests.
- **Browser runs:** journeys 1 and 9 were also run in Edge, both locally and on the live site.

## 5. Mocked, known bugs, not yet tested
- **Mocked:**
  - Payments, emails and background checks.
  - Accounts and data are stored in each person's browser (`localStorage`).
  - The shuttle timetable is sample data.
- **Known bugs:** none open. Two bugs found in QA were fixed and have regression tests.
- **Still to do (team):**
  - Check the site in Chrome, Firefox and Safari.
  - Have a person do a keyboard-only run of journey 7.
  - Click through journeys 2–8 and 10 by hand.
  - Write the final lab report; the source notes are in the team's `docs/` folder, which isn't in this repo.

## 6. What a real product would still need
- **Backend and security:** a real backend and database, real authentication and roles, and encryption of personal data.
- **Outside services:** a payment provider, email sending and genuine volunteer vetting.
- **Admin dashboard.**
- **Layouts and accessibility:** mobile layouts and a full accessibility audit.
- **Display options:** dark mode and multiple languages.
- **Operations:** monitoring, and load and performance testing against the SRS targets.
