// Hardcoded demo data. Everything here is fictional.
// Values marked "Figma" are copied from the prototype; the rest are invented to fill out the demo.

export const PRICES = {
  classSession: 10, // Figma: $10 per session
  rideLeg: 5, // Figma: $5 outbound, $5 return
  careVisit: 15, // Figma: "Every visit is $15"
  equipment: { chairs: 20, tables: 30, sound: 60 }, // Figma add-ons
  cateringPerGuest: 8, // derived from Figma: $660 add-ons = $20 chairs + 80 guests x $8
}

export const DONATION_AMOUNTS = [10, 25, 50, 100] // Figma

// Room time periods (Figma: Morning 8AM–12PM, Afternoon 12PM–5PM, Evening 5PM–11PM).
export const ROOM_PERIODS = [
  { id: 'morning', label: 'Morning', start: 8, end: 12, share: 0.33 },
  { id: 'afternoon', label: 'Afternoon', start: 12, end: 17, share: 0.45 },
  { id: 'evening', label: 'Evening', start: 17, end: 23, share: 0.55 },
]

// First 7 rooms are from Figma Room-Results; the other 11 are invented so the
// "Total 18 rooms" list and its pagination work.
export const ROOMS = [
  { id: 'art-studio', name: 'Art Studio', category: 'Workshops', guests: 45, sqft: 450, pricePerDay: 60, rating: 4.5, location: 'First floor · Studio 1', amenities: ['tables', 'wifi'] },
  { id: 'conference-room', name: 'Conference Room', category: 'Meetings', guests: 40, sqft: 600, pricePerDay: 90, rating: 4.6, location: 'First floor · Room 104', amenities: ['tables', 'wifi'] },
  { id: 'community-lounge', name: 'Community Lounge', category: 'Meetings', guests: 60, sqft: 900, pricePerDay: 150, rating: 4.8, location: 'Ground floor · Lounge', amenities: ['tables', 'wifi', 'kitchen'] },
  { id: 'chapel-room', name: 'Chapel Room', category: 'Funerals', guests: 80, sqft: 1100, pricePerDay: 200, rating: 4.7, location: 'Ground floor · Chapel', amenities: ['tables', 'stage'] },
  { id: 'garden-room', name: 'Garden Room', category: 'Weddings', guests: 120, sqft: 1800, pricePerDay: 300, rating: 4.9, location: 'Ground floor · Garden wing', amenities: ['tables', 'wifi', 'catering', 'kitchen'] },
  { id: 'rooftop-terrace', name: 'Rooftop Terrace', category: 'Outdoor', guests: 150, sqft: 2400, pricePerDay: 380, rating: 4.6, location: 'Roof level', amenities: ['tables', 'catering', 'stage'] },
  { id: 'main-hall', name: 'Main Hall', category: 'Weddings', guests: 200, sqft: 3200, pricePerDay: 450, rating: 4.8, location: 'Ground floor · Hall A', amenities: ['tables', 'wifi', 'catering', 'stage'] },
  { id: 'study-room', name: 'Study Room', category: 'Meetings', guests: 12, sqft: 220, pricePerDay: 40, rating: 4.3, location: 'Second floor · Room 201', amenities: ['wifi'] },
  { id: 'board-room', name: 'Board Room', category: 'Meetings', guests: 20, sqft: 380, pricePerDay: 70, rating: 4.4, location: 'Second floor · Room 210', amenities: ['tables', 'wifi'] },
  { id: 'craft-room', name: 'Craft Room', category: 'Workshops', guests: 25, sqft: 400, pricePerDay: 55, rating: 4.5, location: 'First floor · Studio 2', amenities: ['tables', 'kitchen'] },
  { id: 'music-room', name: 'Music Room', category: 'Workshops', guests: 30, sqft: 500, pricePerDay: 75, rating: 4.6, location: 'Basement · Room B2', amenities: ['stage'] },
  { id: 'memorial-room', name: 'Memorial Room', category: 'Funerals', guests: 50, sqft: 700, pricePerDay: 120, rating: 4.7, location: 'Ground floor · Room 110', amenities: ['tables'] },
  { id: 'reception-hall', name: 'Reception Hall', category: 'Weddings', guests: 100, sqft: 1500, pricePerDay: 260, rating: 4.7, location: 'Ground floor · Hall B', amenities: ['tables', 'wifi', 'catering'] },
  { id: 'courtyard', name: 'Courtyard', category: 'Outdoor', guests: 90, sqft: 1600, pricePerDay: 180, rating: 4.5, location: 'Ground level · Courtyard', amenities: ['tables'] },
  { id: 'patio', name: 'Patio', category: 'Outdoor', guests: 40, sqft: 650, pricePerDay: 85, rating: 4.4, location: 'Ground level · East patio', amenities: ['tables'] },
  { id: 'gym-hall', name: 'Gym Hall', category: 'Meetings', guests: 250, sqft: 4000, pricePerDay: 400, rating: 4.3, location: 'Ground floor · Gym', amenities: ['stage', 'wifi'] },
  { id: 'family-room', name: 'Family Room', category: 'Funerals', guests: 35, sqft: 480, pricePerDay: 65, rating: 4.6, location: 'First floor · Room 120', amenities: ['tables', 'kitchen'] },
  { id: 'banquet-hall', name: 'Banquet Hall', category: 'Weddings', guests: 180, sqft: 2800, pricePerDay: 420, rating: 4.8, location: 'Ground floor · Hall C', amenities: ['tables', 'wifi', 'catering', 'stage', 'kitchen'] },
]

export const AMENITY_LABELS = {
  tables: 'Tables & chairs',
  wifi: 'Wifi',
  catering: 'Catering',
  stage: 'Stage & sound',
  kitchen: 'Kitchen access',
}

export const EVENT_TYPES = ['Wedding', 'Community meeting', 'Funeral', 'Workshop', 'Other']

export const CLASS_CATEGORIES = [
  { id: 'spanish', label: 'Spanish' },
  { id: 'arts', label: 'Arts & crafts' },
  { id: 'painting', label: 'Painting' },
]

// Weekly class timetable (Figma Classes-Calendar). weekday 0 = Sunday. Hours are decimals.
export const CLASS_TEMPLATES = [
  { id: 'open-studio', title: 'Open Studio', category: 'painting', weekday: 0, start: 10, end: 12, room: 'Art Room 1', level: 'All levels', instructor: 'Priya N.', rating: 4.7, capacity: 12, full: false, description: 'Bring your own project and paint alongside neighbors. A volunteer is on hand for tips.' },
  { id: 'spanish-101', title: 'Spanish 101', category: 'spanish', weekday: 1, start: 18, end: 19.5, room: 'Classroom 2', level: 'Beginner', instructor: 'Diego R.', rating: 4.8, capacity: 15, full: false, description: 'Everyday Spanish for complete beginners: greetings, numbers and simple conversations.' },
  { id: 'paper-crafts', title: 'Paper Crafts', category: 'arts', weekday: 2, start: 10, end: 11.5, room: 'Craft Room', level: 'Beginner', instructor: 'Sam K.', rating: 4.6, capacity: 10, full: false, description: 'Folding, cutting and collage. Take home a set of handmade cards.' },
  { id: 'watercolor-basics', title: 'Watercolor Basics', category: 'painting', weekday: 2, start: 18, end: 20, room: 'Art Room 2', level: 'Beginner', instructor: 'Maria L.', rating: 4.8, capacity: 12, full: false, description: 'A relaxed, beginner-friendly introduction to watercolor. You’ll learn washes, blending and simple layering while painting a small landscape to take home. No experience needed — all paints, brushes and paper are provided.' },
  { id: 'spanish-201', title: 'Spanish 201', category: 'spanish', weekday: 3, start: 18, end: 19.5, room: 'Classroom 2', level: 'Intermediate', instructor: 'Diego R.', rating: 4.7, capacity: 15, full: true, description: 'Build on the basics with past tense and longer conversations.' },
  { id: 'kids-crafts', title: 'Kids Crafts', category: 'arts', weekday: 4, start: 16, end: 17, room: 'Craft Room', level: 'Ages 6–12', instructor: 'Sam K.', rating: 4.9, capacity: 10, full: false, description: 'Colourful after-school crafts for kids. A parent or guardian should stay nearby.' },
  { id: 'acrylic-landscapes', title: 'Acrylic Landscapes', category: 'painting', weekday: 5, start: 18, end: 20, room: 'Art Room 2', level: 'Intermediate', instructor: 'Priya N.', rating: 4.7, capacity: 12, full: false, description: 'Paint a sunset landscape step by step with acrylics on canvas.' },
  { id: 'spanish-chat', title: 'Spanish Chat', category: 'spanish', weekday: 6, start: 10, end: 11.5, room: 'Lounge', level: 'All levels', instructor: 'Ana M.', rating: 4.6, capacity: 15, full: false, description: 'Informal conversation practice over coffee. All levels welcome.' },
  { id: 'pottery-intro', title: 'Pottery Intro', category: 'arts', weekday: 6, start: 13, end: 15, room: 'Craft Room', level: 'Beginner', instructor: 'Lee T.', rating: 4.8, capacity: 8, full: true, description: 'Hand-building basics: pinch pots and coil bowls.' },
]

// Volunteer-covered time windows. `days` lists the weekdays the service runs.
export const SCHEDULES = {
  // Figma Teach-Availability: 10–12, 2–4, 6–8, every day.
  teach: { days: [0, 1, 2, 3, 4, 5, 6], windows: [[10, 12], [14, 16], [18, 20]] },
  // Figma Ride-Details / Drive-Availability: two-hour windows Mon–Sat, no service Sunday.
  rides: { days: [1, 2, 3, 4, 5, 6], windows: [[8, 10], [10, 12], [12, 14], [14, 16], [16, 18]] },
  // Figma Care-Slots: 3-hour visits.
  care: { days: [0, 1, 2, 3, 4, 5, 6], windows: [[9, 12], [13, 16], [17, 20]] },
}

export const CARE_TYPES = [
  { id: 'elderly', label: 'Elderly care' },
  { id: 'disability', label: 'Disability support' },
]

// Demo account so the app can be tried without signing up.
export const DEMO_USERS = [
  {
    id: 'u-demo',
    name: 'Jordan Rivera',
    email: 'demo@bcs.test',
    phone: '(555) 010-2030',
    password: 'demo1234',
  },
]
