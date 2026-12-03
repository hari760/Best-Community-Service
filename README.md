# Best Community Service: functional prototype

**Live:** https://best-community-service-bay.vercel.app

> This is a **functional prototype** for a course project (SE 3290), not a production-ready product.
> Payments, emails and volunteer checks are simulated. All data is fictional and is stored only in your own browser.
> Please don't enter real personal details or real passwords.

## 1. Purpose and scope

A web app for "Best Community Service", a local non-profit community centre, built from the team's Figma prototype and the Project Scope Baseline. It brings the centre's services into one place, and people can use them without contacting staff.

**In scope (built):**
- **Rooms & Events:** search, filter and sort 18 rooms. Book a time slot with equipment (chairs $20, tables $30, sound $60) and catering ($8 per guest) add-ons, plus an event type and description.
- **Classes:** a weekly calendar of Spanish, arts & crafts and painting classes. Register and pay $10, or volunteer to teach, which adds your class to the calendar.
- **Transportation:** a weekday shuttle route map with a sample timetable (pay on board, no booking). Book a ride at $5 per leg, or volunteer as a driver.
- **Home Care:** book a 3-hour elderly or disability care visit ($15), or volunteer as a caregiver.
- **Donations:** anonymous (no account, nothing recorded) or as a signed-in donor ($10 / $25 / $50 / $100 / other amount).
- **Accounts:** sign up, sign in, profile, My Bookings, and a notifications bell that stands in for emails.

**How slots work:**
1. An admin creates time slots. These are hardcoded for now.
2. Volunteers cover slots.
3. People can book only covered slots.

During checkout the chosen slot is held for 30 minutes.

**Out of scope (by decision):**
- **Layouts:** mobile and tablet. The prototype is desktop only.
- **Admin dashboard.**
- **Display options:** dark mode and other languages. The controls are shown but don't work.
- **Pages without designs:** footer pages (About, Careers and so on), and the Reviews and Schedule tabs on a class.
- **Production targets:** performance, uptime and load targets.

## 2. Setup, run, test and build

Verified on 2 Dec 2026 with **Node 24.14** and **npm 11.9** on Windows.

Vite requires **Node 20.19+ or 22.12+**.

```
npm install        # install dependencies (0 vulnerabilities reported)
npm run dev        # dev server at http://localhost:5173
npm test           # 92 automated tests (Vitest + Testing Library): all passing
npm run lint       # oxlint: no warnings
npm run build      # production build into dist/
npm run preview    # serve the production build locally
npm run check      # lint + tests + build in one go
```

- **One dev server at a time:** Vite runs only one dev server per project folder. If `npm run dev` says another Vite process is running, stop the old one first.
- **Test environment:** the tests use a fixed date (Sunday 8 Nov 2026, the week shown in Figma) and fresh demo data each time.
- **What the tests cover:** see [TESTING.md](TESTING.md) for what each test file covers and the manual walkthrough.

**Trying the app:**
- **Demo account:** `demo@bcs.test` / `demo1234`, or create your own account (simulated).
- **Card payments:** any card number with 12–19 digits works.
- **Start over:** **Reset demo data** in the footer clears all bookings and signs you out.
- **Volunteer flow:** run it in one browser. Cover a slot as a volunteer, then book it.

## 3. Live URL, redeploying and rolling back

- **Live:** https://best-community-service-bay.vercel.app
- **Hosting:** Vercel, free Hobby plan, personal account, $0. The live URL and this GitHub repo are both **public**.
- **Vercel settings:**
  - Framework preset: **Vite**.
  - Build command: `npm run build`. Output folder: `dist`.
  - No environment variables.
  - [vercel.json](vercel.json) sends every path to `index.html`, so refreshing inner pages works.

**Redeploy:**
1. Run `npm run check` and make sure it's all green.
2. Run `git push` to `main`. Vercel builds and publishes automatically in about a minute.
3. In the Vercel **Deployments** tab, check the new deployment shows **Ready**, then open the live URL.

**Roll back:**
- **Instant:** Vercel → **Deployments** → choose an earlier deployment → **⋯ → Promote to Production**. This doesn't change the code.
- **Through code:** `git revert <commit>` then `git push`. Vercel redeploys the reverted version.
- **Take it offline:** Vercel → Project → **Settings → Advanced → Delete Project**. The repo and local copy are untouched.

## 4. Requirements and WBS packages completed

Built and tested against the team's SRS (REQ IDs) and the Scope Baseline WBS.

| Area | Requirements | WBS | Status |
|---|---|---|---|
| Home page, navigation, back buttons, footer | REQ-1-1 to REQ-1-4 | 7.1.1 | Done |
| Mock accounts: sign-up, sign-in, sign-out, profile, sign-in required to book or volunteer | P-01 to P-05 (proposed) | 1.1.1–1.3.1, 1.2.1–1.2.2 | Done (simulated accounts) |
| Shared calendar, checkout and confirmation | REQ-2-1 to REQ-2-8 | 2.3.2, 3.2.2–3.2.3, 4.1.1, 6.2.1 | Done (mock payments) |
| Rooms & Events, with add-ons and event details | REQ-3-1 to REQ-3-6, P-08 | 4.1.1–4.3.3 | Done |
| Classes: register and teach | REQ-4-1 to REQ-4-4, P-09 | 2.1.1–2.3.3 | Done |
| Transportation: shuttle, rides, drivers | REQ-5-1 to REQ-5-6 | 3.1.1–3.2.3 | Done (shuttle timetable is sample data) |
| Home Care: book and provide | REQ-6-1 to REQ-6-6 | 6.1.1–6.3.2 | Done (volunteer email is simulated) |
| Donations | REQ-7-1 to REQ-7-4 | 5.1.1–5.2.3 | Done (mock payments) |
| My Bookings, notifications | P-06, P-07 | 1.2.1, 6.3.2 | Done |
| Empty, error and loading states | P-10 | 7.2.2 | Done |
| Checkout hold and session timeout, terms acceptance | SRS 5.1.2, 5.3.3, 5.5.2 | 7.2.3 | Done |
| Integration | — | 7.1.1, 7.1.2 | Done |
| Testing | — | 7.2.1–7.2.5 | 92 automated tests; journeys 1 and 9 also run in Edge (see section 5) |
| Deployment | — | 7.3.1, 7.3.2 | Done (Vercel) |
| Documentation | — | 7.3.3 | This README, TESTING.md and the handoff note; the final lab report is still to be written |

**Work packages:** all 20 planned packages (WP0–WP20) were built.

## 5. Mocked features, known bugs and tests run

**Mocked (simulated):**
- **Payments:** all 7 methods. Card details are format-checked and then discarded. Nothing is charged, and card numbers are never stored.
- **Emails:** confirmations, tax receipts and volunteer alerts appear only as on-screen messages and in the notifications bell.
- **Licence, certificate and background checks:** volunteers are approved instantly.
- **Accounts:** stored in the browser with plain-text demo passwords. This is not real security.
- **Data:** kept in the browser's localStorage behind a mock API (`src/services/`), so it isn't shared between devices or people.
- **Hardcoded data:** rooms, classes, prices and starting slots.
- **Shuttle timetable:** sample data.

**Known bugs:**
- **None open.** Two bugs were found during testing and fixed, each with a regression test:
  1. Calendar slots could be clicked while a new week or care type was still loading.
  2. Rapid clicks on the catering "+" button were lost.

**Known limitations (accepted):**
- **Small screens:** below about 1200px wide the page scrolls sideways; there are no mobile layouts.
- **Calendars:** show the current week plus 3 weeks ahead.
- **Differences from Figma:**
  - "Up to $X" price buttons instead of a slider.
  - No scroll arrows on the payment tabs.
  - Text added to the empty left column on Class Details and to the Donations landing cards.
  - One care type per caregiver application.
  - Sign-in/sign-up, Profile, My Bookings and the bell had no Figma frames, so they were built in the app's existing style.

**Tests run:**
- **Automated suite:** 92 tests in 14 files (see [TESTING.md](TESTING.md)). They cover the business rules, all 10 user journeys end to end, empty and error states, and an accessibility check on every page (one main heading, every control named).
- **Browser runs in Microsoft Edge, on the local build and on the live site:**
  - **Journeys:** journey 1 (book a room, signing in partway) and journey 9 (anonymous donation).
  - **Error states:** form validation, empty room search, page not found, $0 donation and declined card.
  - **Keyboard:** skip link, picking a calendar slot with Tab and Space, and Escape on notifications.
  - **Clean pages:** no console errors or broken images on 21 pages.
  - **Links and refresh:** 28 internal links, and refreshing an inner page.
- **Other checks:** screenshot comparison with the Figma frames at 1400px, and a secrets scan of the source, build and git history.

## 6. What a real product would still need

- **Backend and data:**
  - A real backend and database instead of browser storage, so bookings are shared and slots can't be double-booked across devices.
  - Encrypted storage of personal data, plus backups.
- **Accounts and security:**
  - Real authentication: hashed passwords, email verification, password reset.
  - Roles for users, volunteers and staff.
- **Outside services:**
  - A real payment provider (for example Stripe or PayPal), with receipts and refunds.
  - Real email sending for confirmations, tax receipts and volunteer alerts.
  - Genuine licence and background checks, with a review step before volunteers are approved.
- **Admin tools:** an admin dashboard to create slots, rooms, classes and prices, and to manage bookings and volunteers.
- **Layout and accessibility:**
  - Responsive layouts for phones and tablets.
  - A full accessibility audit (WCAG), including screen-reader testing.
- **Display options:** dark mode and multi-language support (SRS 6.1).
- **Policies and content:** a privacy policy, terms, cancellation rules and the footer pages.
- **Operations:** monitoring, error reporting, and load testing against the SRS targets (250 concurrent users, 5-second page loads).
