# Testing: Best Community Service

There are two layers of testing:
- **Automated tests** run with one command and check the business rules and every user journey.
- **A manual walkthrough** is done in a real browser on the deployed site, before a demo or a hand-in.

## 1. Automated tests

```
npm run check     # lint + all tests + production build
npm test          # tests only
```

**Last result:** 14 test files and 92 tests, all passing, with lint clean and the build OK. The suite was run three times in a row to confirm it's stable.

The tests use a fixed date, Sunday 8 Nov 2026 (the same week as the Figma frames), and the mock services with no artificial delay. Each test starts from fresh demo data.

| Test file | What it checks | Requirements |
|---|---|---|
| `src/services/services.test.js` | Mock backend rules: accounts, pricing (Figma $910 example), room search, slot holds and the 30-minute expiry, volunteers covering slots, classes, payments (decline, never storing card data), donations | P-01..03, REQ-2-5/2-6, 3-1/3-2/3-5, 5-2/5-4/5-6, 6-5, 7-2/7-3, SRS 5.1.2, 5.3.3 |
| `src/components/layout/Layout.test.jsx` | Nav bar and footer on every page, active link, not-found page, Back button, static controls labelled | REQ-1-2, 1-3, 1-4, P-11 |
| `src/pages/Home.test.jsx` | Home intro and the 5 service cards' links | REQ-1-1 |
| `src/components/form/form.test.jsx` | Inline errors, focus on the first error, the +/− stepper, busy buttons | REQ-2-8 |
| `src/components/calendar/WeekCalendar.test.jsx` | One week, single vs multiple selection, locked slots, "No service", week navigation, loading and empty states | REQ-2-1..2-4 |
| `src/components/checkout/Checkout.test.jsx` | Terms box gates Pay, card validation, declined card, session expiry, slot taken by someone else, confirmation card | REQ-2-5..2-7, SRS 5.1.2, 5.3.3, 5.5.2 |
| `src/pages/auth/auth.test.jsx` | Sign-in redirect and return, wrong password, sign-up validation, sign out | P-01..03, P-05 |
| `src/pages/rooms/rooms.test.jsx` | **Journey 1:** search, sort and filter; book Main Hall with add-ons, signing in on the way, total $910 | REQ-3-1..3-6, P-08 |
| `src/pages/classes/classes.test.jsx` | **Journeys 2 and 3:** register for a class ($10); volunteer to teach and see the new class on the calendar | REQ-4-1..4-4, P-09 |
| `src/pages/transport/transport.test.jsx` | **Journeys 4–6:** shuttle page, round-trip ride ($10) and one-way ($5), volunteer driver with masked licence | REQ-5-1..5-6 |
| `src/pages/homecare/homecare.test.jsx` | **Journeys 7 and 8:** book a $15 visit; volunteer caregiver; caregiver alert when booked | REQ-6-1..6-5, 6.3.2 |
| `src/pages/donations/donations.test.jsx` | **Journeys 9 and 10:** anonymous gift (not stored); registered gift (sign-in, shows in My Bookings) | REQ-7-1..7-4 |
| `src/pages/account/account.test.jsx` | My Bookings list, filters and empty state; profile editing; notification bell | P-04, P-06, P-07 |
| `src/test/states-and-a11y.test.jsx` | Load error with retry, crash screen, lost-draft recovery; **every route** has exactly one main heading and only named controls; skip link; focus moves on page change | P-10, REQ-6-6, SRS 5.4.1 |

## 2. Manual walkthrough (on the Vercel site)

Use one browser, and press **Reset demo data** in the footer first. Sign in as `demo@bcs.test` / `demo1234` when asked. Tick each step when the expected result appears.

| # | Journey | Steps | Expected result |
|---|---|---|---|
| 1 | Book a room | Rooms & Events → View room (Main Hall) → pick an evening slot → event type and details → Extra chairs + 80 catering guests → Continue → sign in → Paypal → tick terms → Pay Now | "Booking confirmed", BCS-RM-…, $910 if the slot is $250 |
| 2 | Register for a class | Classes → Browse classes → click a class → Continue → REGISTER → Google Pay → Pay Now | "Registration confirmed", Fee paid $10 |
| 3 | Volunteer to teach | Classes → Apply to teach → fill in the form → Next → pick 2 open slots → Submit | "Application submitted", BCS-VT-…, Slot 1 and Slot 2; the class appears on the class calendar |
| 4 | Book a ride | Transportation → Explore services → Book a ride → pick a slot → addresses and times → Continue → Wallet → Pay Now | "Ride booked", $10 for a round trip (switch to One-way and it shows $5) |
| 5 | View the shuttle | Transportation → Explore services → View schedule | CyRide map and the sample timetable; no payment button |
| 6 | Volunteer to drive | Transportation → Apply to drive → pick windows → Continue → driver details → Submit | "Application submitted", licence shown as ••••last 4 digits; that window becomes bookable in journey 4 |
| 7 | Book home care | Home Care → Book a visit → Elderly / Disability toggle → pick a visit → recipient details → Continue → Gift card (8+ characters) → Pay Now | "Visit booked", $15, notes shown |
| 8 | Volunteer to give care | Home Care → Apply to volunteer → care type → visits → Continue → qualifications → Submit | "Application submitted", BCS-CG-…; booking that visit later adds a caregiver alert to the bell |
| 9 | Donate anonymously | Sign out → Donations → Donate anonymously → Other → $40 → card → Donate | "Thank you…", Donor: Anonymous; nothing added to My Bookings |
| 10 | Donate as a registered donor | Donations → Donate with profile → sign in → $50 → Donate | Donor: your name · Registered donor; appears in My Bookings |

**Error states worth showing in a demo:**
- **Declined payment:** use a card number ending in `0000`.
- **Inline validation:** submit any form while it's empty.
- **Empty room search:** filter Rooms by Kitchen access + Stage & sound + Up to $100.
- **Page not found:** visit `/anything`.

### Browser and keyboard check
- **Browsers:** run journeys 1 and 9 in each of Chrome, Edge, Firefox and Safari (SRS 2.4). Desktop width only; mobile is out of scope.
- **Keyboard only:** complete journey 7 without a mouse. Tab and Shift+Tab move between controls, Enter and Space activate them, and Escape closes the notifications panel. Focus should always be visible. "Skip to content" should appear on the first Tab.
