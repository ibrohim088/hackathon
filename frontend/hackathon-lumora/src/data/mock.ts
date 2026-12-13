// Centralized DEMONSTRATION data for the Boramizmi AI prototype.
// Every value here is simulated. Nothing is a real live feed, real AI result or official rating.

export type Category = 'Resort' | 'Guesthouse' | 'Swimming Pool' | 'Recreation Zone'
export type FacilityStatus = 'OPEN' | 'CLOSED' | 'MAINTENANCE' | 'UNKNOWN'
export type FacilityKey = 'pool' | 'cafe' | 'restaurant' | 'accommodation' | 'parking'
export type CrowdLevel = 'Low' | 'Moderate' | 'High'
export type ReviewLabel = 'Verified Visit' | 'Supporting Evidence' | 'Unverified'

/** A view into one of the reference images. `zoom`/`origin` let one photo stand in for several camera angles. */
export interface Shot {
  src: string
  zoom?: number
  origin?: string
  filter?: string
}

export interface Facility {
  key: FacilityKey
  status: FacilityStatus
  minutesAgo: number
  source: string
  note?: string
}

export interface Camera {
  id: string
  name: string
  zone: 'Swimming pool' | 'Restaurant' | 'Main entrance' | 'Recreation area'
  online: boolean
  shot: Shot
  people: number
  facilityStatus: FacilityStatus
  boxes: { x: number; y: number; w: number; h: number }[]
}

export interface ComparePair {
  id: string
  title: string
  advertised: { shot: Shot; source: string; date: string }
  actual: { shot: Shot; source: string; date: string }
  status: 'Discrepancy found' | 'Consistent' | 'Partially consistent' | 'Under review'
  note: string
}

export interface VrScene {
  id: string
  name: string
  kind: 'Hotel room' | 'Swimming pool' | 'Restaurant' | 'Outdoor area'
  shot: Shot
  captured: string
  capturedBy: string
}

export interface Review {
  id: string
  author: string
  rating: number
  date: string
  label: ReviewLabel
  text: string
}

export interface ScoreBreakdown {
  advertising: number
  availability: number
  cleanliness: number
  price: number
  experience: number
}

export interface Destination {
  id: string
  name: string
  location: string
  region: 'Charvak' | 'Chimgan' | 'Beldersay'
  category: Category
  tagline: string
  description: string
  cover: Shot
  gallery: Shot[]
  hours: string
  phone: string
  website: string
  priceFrom: string
  crowd: { level: CrowdLevel; occupancy: number; minutesAgo: number }
  facilities: Facility[]
  score: ScoreBreakdown
  lastInspection: string
  lastUpdatedMinutes: number
  cameras: Camera[]
  compare: ComparePair[]
  vr: VrScene[]
  reviews: Review[]
}

const IMG = {
  charvak: '/img/cctv-charvak-promenade.jpg',
  chimgan: '/img/cctv-chimgan-pool.jpg',
  terrace: '/img/cctv-amirsoy-terrace.jpg',
  pool: '/img/cctv-amirsoy-pool.jpg',
  room: '/img/vr-room-capture.jpg',
  promo: '/img/vr-phone-pool.jpg',
}

export const REFERENCE_IMAGES = IMG

/** Look used for "advertised" shots: the over-saturated, brightened style common in promo material. */
const PROMO_FILTER = 'saturate(1.55) brightness(1.1) contrast(1.08)'

export const FACILITY_LABELS: Record<FacilityKey, string> = {
  pool: 'Swimming pool',
  cafe: 'Café',
  restaurant: 'Restaurant',
  accommodation: 'Accommodation',
  parking: 'Parking',
}

export const SCORE_LABELS: Record<keyof ScoreBreakdown, string> = {
  advertising: 'Advertising accuracy',
  availability: 'Facility availability',
  cleanliness: 'Cleanliness',
  price: 'Price transparency',
  experience: 'Customer experience',
}

export function totalScore(s: ScoreBreakdown): number {
  return Math.round((s.advertising + s.availability + s.cleanliness + s.price + s.experience) / 5)
}

function cams(prefix: string, people: [number, number, number, number], shots: Shot[], statuses: FacilityStatus[], offline = -1): Camera[] {
  const zones: Camera['zone'][] = ['Swimming pool', 'Restaurant', 'Main entrance', 'Recreation area']
  const boxSets = [
    [{ x: 30, y: 52, w: 5, h: 14 }, { x: 48, y: 60, w: 5, h: 15 }, { x: 64, y: 44, w: 4, h: 12 }],
    [{ x: 18, y: 70, w: 7, h: 20 }, { x: 40, y: 64, w: 6, h: 18 }],
    [{ x: 56, y: 58, w: 6, h: 22 }, { x: 72, y: 62, w: 5, h: 20 }, { x: 22, y: 66, w: 6, h: 20 }],
    [{ x: 44, y: 48, w: 5, h: 14 }, { x: 80, y: 56, w: 5, h: 16 }],
  ]
  return zones.map((zone, i) => ({
    id: `${prefix}-CAM-0${i + 1}`,
    name: `CAM-0${i + 1}`,
    zone,
    online: i !== offline,
    shot: shots[i]!,
    people: people[i]!,
    facilityStatus: statuses[i]!,
    boxes: boxSets[i]!,
  }))
}

function vrScenes(date: string, room: Shot, pool: Shot, restaurant: Shot, outdoor: Shot): VrScene[] {
  return [
    { id: 'room', name: 'Standard double room · field capture', kind: 'Hotel room', shot: room, captured: date, capturedBy: 'Boramizmi field team' },
    { id: 'pool', name: 'Main swimming pool', kind: 'Swimming pool', shot: pool, captured: date, capturedBy: 'Boramizmi field team' },
    { id: 'restaurant', name: 'Terrace restaurant', kind: 'Restaurant', shot: restaurant, captured: date, capturedBy: 'Boramizmi field team' },
    { id: 'outdoor', name: 'Grounds & viewpoints', kind: 'Outdoor area', shot: outdoor, captured: date, capturedBy: 'Boramizmi field team' },
  ]
}

export const destinations: Destination[] = [
  {
    id: 'charvak-lakeside',
    name: 'Charvak Lakeside Resort',
    location: 'Charvak Reservoir, Bostanliq district',
    region: 'Charvak',
    category: 'Resort',
    tagline: 'Lakefront promenade, marina and terrace dining',
    description:
      'A lakefront resort on the Charvak Reservoir with a promenade, a private pier, an outdoor pool and a terrace restaurant overlooking the water.',
    cover: { src: IMG.charvak },
    gallery: [{ src: IMG.charvak }, { src: IMG.charvak, zoom: 1.8, origin: '15% 85%' }, { src: IMG.charvak, zoom: 1.7, origin: '75% 55%' }],
    hours: 'Daily 08:00 – 23:00 · Pool 09:00 – 20:00',
    phone: '+998 71 200 00 01',
    website: 'charvak-lakeside.demo',
    priceFrom: '1 450 000 UZS / night',
    crowd: { level: 'Moderate', occupancy: 58, minutesAgo: 4 },
    facilities: [
      { key: 'pool', status: 'OPEN', minutesAgo: 4, source: 'CCTV analysis (simulated)' },
      { key: 'cafe', status: 'OPEN', minutesAgo: 12, source: 'CCTV analysis (simulated)' },
      { key: 'restaurant', status: 'OPEN', minutesAgo: 4, source: 'CCTV analysis (simulated)' },
      { key: 'accommodation', status: 'OPEN', minutesAgo: 180, source: 'Manager update' },
      { key: 'parking', status: 'OPEN', minutesAgo: 25, source: 'CCTV analysis (simulated)', note: 'About 70% full' },
    ],
    score: { advertising: 86, availability: 92, cleanliness: 84, price: 78, experience: 85 },
    lastInspection: '2026-11-28',
    lastUpdatedMinutes: 4,
    cameras: cams(
      'CHV',
      [34, 21, 9, 27],
      [
        { src: IMG.charvak, zoom: 2.2, origin: '20% 50%' },
        { src: IMG.charvak, zoom: 2, origin: '10% 95%' },
        { src: IMG.charvak, zoom: 1.9, origin: '62% 95%' },
        { src: IMG.charvak, zoom: 1.5, origin: '80% 70%' },
      ],
      ['OPEN', 'OPEN', 'OPEN', 'OPEN'],
    ),
    compare: [
      {
        id: 'c1',
        title: 'Pool area',
        advertised: { shot: { src: IMG.promo, zoom: 1.9, origin: '100% 55%', filter: PROMO_FILTER }, source: 'Instagram promotional post', date: '2025-06-14' },
        actual: { shot: { src: IMG.charvak, zoom: 2.2, origin: '20% 50%' }, source: 'CCTV CAM-01 snapshot (simulated)', date: '2026-12-13' },
        status: 'Partially consistent',
        note: 'Pool shape and loungers match. Promotional photo shows palm trees and much stronger colour grading than observed.',
      },
      {
        id: 'c2',
        title: 'Terrace restaurant',
        advertised: { shot: { src: IMG.charvak, zoom: 1.6, origin: '10% 95%', filter: PROMO_FILTER }, source: 'Booking platform listing', date: '2025-08-02' },
        actual: { shot: { src: IMG.charvak, zoom: 1.6, origin: '10% 95%' }, source: 'Field inspection photo', date: '2026-11-28' },
        status: 'Consistent',
        note: 'Seating layout, view and furniture match the advertised listing.',
      },
    ],
    vr: vrScenes(
      '2026-11-28',
      { src: IMG.room, zoom: 1, origin: '25% 50%' },
      { src: IMG.charvak, zoom: 1, origin: '20% 60%' },
      { src: IMG.charvak, zoom: 1, origin: '10% 90%' },
      { src: IMG.charvak, zoom: 1, origin: '70% 40%' },
    ),
    reviews: [
      { id: 'r1', author: 'Dilnoza K.', rating: 5, date: '2026-12-07', label: 'Verified Visit', text: 'The promenade and pier look exactly like the photos. Pool was clean and open as listed on the platform.' },
      { id: 'r2', author: 'Timur A.', rating: 4, date: '2026-11-30', label: 'Supporting Evidence', text: 'Great view from the restaurant. Rooms were slightly smaller than the booking pictures, attached my photos.' },
      { id: 'r3', author: 'traveler_8812', rating: 5, date: '2026-11-21', label: 'Unverified', text: 'Best resort in all of Uzbekistan!!! Perfect everything, must go!!!' },
    ],
  },
  {
    id: 'chimgan-highland-lodges',
    name: 'Chimgan Highland Lodges',
    location: 'Chimgan valley, Bostanliq district',
    region: 'Chimgan',
    category: 'Guesthouse',
    tagline: 'Wooden lodges with a mountain-view pool',
    description:
      'Family-run timber lodges on the Chimgan slopes with a heated outdoor pool, a small café and hiking trails starting at the gate.',
    cover: { src: IMG.chimgan },
    gallery: [{ src: IMG.chimgan }, { src: IMG.chimgan, zoom: 1.8, origin: '20% 20%' }, { src: IMG.chimgan, zoom: 1.7, origin: '55% 85%' }],
    hours: 'Check-in 14:00 · Check-out 12:00 · Pool 10:00 – 19:00',
    phone: '+998 71 200 00 02',
    website: 'chimgan-lodges.demo',
    priceFrom: '980 000 UZS / night',
    crowd: { level: 'High', occupancy: 81, minutesAgo: 6 },
    facilities: [
      { key: 'pool', status: 'OPEN', minutesAgo: 6, source: 'CCTV analysis (simulated)', note: 'Busy' },
      { key: 'cafe', status: 'OPEN', minutesAgo: 6, source: 'CCTV analysis (simulated)' },
      { key: 'restaurant', status: 'CLOSED', minutesAgo: 95, source: 'Manager update', note: 'Opens for dinner at 18:00' },
      { key: 'accommodation', status: 'OPEN', minutesAgo: 240, source: 'Manager update' },
      { key: 'parking', status: 'UNKNOWN', minutesAgo: 720, source: 'No camera coverage' },
    ],
    score: { advertising: 74, availability: 70, cleanliness: 79, price: 66, experience: 73 },
    lastInspection: '2026-11-15',
    lastUpdatedMinutes: 6,
    cameras: cams(
      'CHM',
      [42, 8, 11, 19],
      [
        { src: IMG.chimgan, zoom: 2, origin: '45% 55%' },
        { src: IMG.chimgan, zoom: 2.2, origin: '10% 90%' },
        { src: IMG.chimgan, zoom: 2.1, origin: '40% 95%' },
        { src: IMG.chimgan, zoom: 1.5, origin: '75% 40%' },
      ],
      ['OPEN', 'CLOSED', 'OPEN', 'OPEN'],
    ),
    compare: [
      {
        id: 'c1',
        title: 'Pool & lodges',
        advertised: { shot: { src: IMG.chimgan, zoom: 1.25, origin: '40% 60%', filter: PROMO_FILTER }, source: 'Telegram channel post', date: '2024-07-03' },
        actual: { shot: { src: IMG.chimgan, zoom: 1.25, origin: '40% 60%' }, source: 'CCTV CAM-01 snapshot (simulated)', date: '2026-12-13' },
        status: 'Partially consistent',
        note: 'Layout matches. The advertised photo is over two years old and does not show current crowd levels during peak hours.',
      },
      {
        id: 'c2',
        title: 'Lodge room',
        advertised: { shot: { src: IMG.promo, zoom: 2.4, origin: '100% 30%', filter: PROMO_FILTER }, source: 'Booking platform listing', date: '2025-01-20' },
        actual: { shot: { src: IMG.room, zoom: 1.7, origin: '0% 60%' }, source: 'Field inspection photo', date: '2026-11-15' },
        status: 'Discrepancy found',
        note: 'Listing uses an image of a different, palm-lined property. Observed room is a standard double room without the advertised balcony view.',
      },
    ],
    vr: vrScenes(
      '2026-11-15',
      { src: IMG.room, zoom: 1, origin: '20% 50%' },
      { src: IMG.chimgan, zoom: 1, origin: '45% 55%' },
      { src: IMG.chimgan, zoom: 1, origin: '15% 85%' },
      { src: IMG.chimgan, zoom: 1, origin: '75% 25%' },
    ),
    reviews: [
      { id: 'r1', author: 'Aziza R.', rating: 4, date: '2026-12-10', label: 'Verified Visit', text: 'Beautiful setting and the pool is warm. It gets very crowded after 14:00, the crowd indicator was accurate.' },
      { id: 'r2', author: 'Bekzod S.', rating: 2, date: '2026-11-26', label: 'Supporting Evidence', text: 'Our room looked nothing like the listing with palm trees. Uploaded photos as evidence.' },
      { id: 'r3', author: 'guest_5521', rating: 5, date: '2026-11-18', label: 'Unverified', text: 'Amazing, luxury 5-star experience, private beach and palm garden.' },
    ],
  },
  {
    id: 'beldersay-aqua-terrace',
    name: 'Beldersay Aqua Terrace',
    location: 'Beldersay, Bostanliq district',
    region: 'Beldersay',
    category: 'Swimming Pool',
    tagline: 'Public mountain pool with sun terrace',
    description:
      'A large open-air pool complex below the Beldersay slopes with a sun terrace, snack café and day-pass access.',
    cover: { src: IMG.pool },
    gallery: [{ src: IMG.pool }, { src: IMG.pool, zoom: 1.8, origin: '35% 55%' }, { src: IMG.pool, zoom: 1.8, origin: '70% 80%' }],
    hours: 'Daily 09:00 – 19:00',
    phone: '+998 71 200 00 03',
    website: 'beldersay-aqua.demo',
    priceFrom: '120 000 UZS / day pass',
    crowd: { level: 'Low', occupancy: 18, minutesAgo: 3 },
    facilities: [
      { key: 'pool', status: 'MAINTENANCE', minutesAgo: 3, source: 'CCTV analysis (simulated)', note: 'Main basin partially drained' },
      { key: 'cafe', status: 'OPEN', minutesAgo: 3, source: 'CCTV analysis (simulated)' },
      { key: 'restaurant', status: 'UNKNOWN', minutesAgo: 1440, source: 'No recent data' },
      { key: 'accommodation', status: 'CLOSED', minutesAgo: 10080, source: 'Staff inspection', note: 'Day-visit facility only' },
      { key: 'parking', status: 'OPEN', minutesAgo: 30, source: 'CCTV analysis (simulated)' },
    ],
    score: { advertising: 52, availability: 48, cleanliness: 70, price: 61, experience: 58 },
    lastInspection: '2026-10-30',
    lastUpdatedMinutes: 3,
    cameras: cams(
      'BLD',
      [6, 3, 2, 4],
      [
        { src: IMG.pool, zoom: 1.8, origin: '35% 55%' },
        { src: IMG.pool, zoom: 2, origin: '5% 85%' },
        { src: IMG.pool, zoom: 2, origin: '90% 85%' },
        { src: IMG.pool, zoom: 1.6, origin: '60% 75%' },
      ],
      ['MAINTENANCE', 'OPEN', 'OPEN', 'OPEN'],
      2,
    ),
    compare: [
      {
        id: 'c1',
        title: 'Main pool',
        advertised: { shot: { src: IMG.promo, zoom: 1.9, origin: '100% 55%', filter: PROMO_FILTER }, source: 'Instagram reel thumbnail', date: '2026-11-02' },
        actual: { shot: { src: IMG.pool, zoom: 1.6, origin: '35% 55%', filter: 'grayscale(0.35) brightness(0.92)' }, source: 'CCTV CAM-01 snapshot (simulated)', date: '2026-12-13' },
        status: 'Discrepancy found',
        note: 'A recent post advertises the pool as open; the simulated CCTV analysis currently classifies it as under maintenance.',
      },
      {
        id: 'c2',
        title: 'Sun terrace',
        advertised: { shot: { src: IMG.pool, zoom: 1.6, origin: '80% 80%', filter: PROMO_FILTER }, source: 'Official website', date: '2025-05-11' },
        actual: { shot: { src: IMG.pool, zoom: 1.6, origin: '80% 80%' }, source: 'Field inspection photo', date: '2026-10-30' },
        status: 'Consistent',
        note: 'Terrace, umbrellas and seating match the website photographs.',
      },
    ],
    vr: vrScenes(
      '2026-10-30',
      { src: IMG.room, zoom: 1, origin: '30% 50%' },
      { src: IMG.pool, zoom: 1, origin: '35% 55%' },
      { src: IMG.pool, zoom: 1, origin: '70% 80%' },
      { src: IMG.pool, zoom: 1, origin: '50% 25%' },
    ),
    reviews: [
      { id: 'r1', author: 'Nodira M.', rating: 2, date: '2026-12-12', label: 'Verified Visit', text: 'Drove from Tashkent and the main pool was being drained. Their Instagram still said open.' },
      { id: 'r2', author: 'Sardor U.', rating: 3, date: '2026-11-19', label: 'Supporting Evidence', text: 'Clean terrace and decent café, but day-pass price at the gate was higher than online.' },
      { id: 'r3', author: 'summer_fan', rating: 5, date: '2026-11-05', label: 'Unverified', text: 'Biggest pool in the region, always open, never crowded!' },
    ],
  },
  {
    id: 'chimgan-cabin-village',
    name: 'Chimgan Cabin Village',
    location: 'Upper Chimgan, near the cable car',
    region: 'Chimgan',
    category: 'Resort',
    tagline: 'Ski-in cabins, heated pool and terrace bar',
    description:
      'A year-round cabin village next to the cable car with a heated pool, terrace bar and ski access in winter.',
    cover: { src: IMG.terrace },
    gallery: [{ src: IMG.terrace }, { src: IMG.terrace, zoom: 1.8, origin: '35% 60%' }, { src: IMG.terrace, zoom: 1.7, origin: '85% 30%' }],
    hours: 'Daily 00:00 – 24:00 · Pool 08:00 – 21:00',
    phone: '+998 71 200 00 04',
    website: 'chimgan-cabins.demo',
    priceFrom: '2 100 000 UZS / night',
    crowd: { level: 'Moderate', occupancy: 47, minutesAgo: 2 },
    facilities: [
      { key: 'pool', status: 'OPEN', minutesAgo: 2, source: 'CCTV analysis (simulated)', note: 'Heated' },
      { key: 'cafe', status: 'OPEN', minutesAgo: 2, source: 'CCTV analysis (simulated)' },
      { key: 'restaurant', status: 'OPEN', minutesAgo: 15, source: 'CCTV analysis (simulated)' },
      { key: 'accommodation', status: 'OPEN', minutesAgo: 120, source: 'Manager update' },
      { key: 'parking', status: 'OPEN', minutesAgo: 40, source: 'Staff inspection' },
    ],
    score: { advertising: 91, availability: 94, cleanliness: 90, price: 82, experience: 89 },
    lastInspection: '2026-12-05',
    lastUpdatedMinutes: 2,
    cameras: cams(
      'CCV',
      [16, 12, 7, 22],
      [
        { src: IMG.terrace, zoom: 2, origin: '35% 60%' },
        { src: IMG.terrace, zoom: 2.2, origin: '25% 45%' },
        { src: IMG.terrace, zoom: 2, origin: '45% 100%' },
        { src: IMG.terrace, zoom: 1.6, origin: '85% 35%' },
      ],
      ['OPEN', 'OPEN', 'OPEN', 'OPEN'],
    ),
    compare: [
      {
        id: 'c1',
        title: 'Heated pool',
        advertised: { shot: { src: IMG.terrace, zoom: 1.6, origin: '35% 60%', filter: PROMO_FILTER }, source: 'Official website', date: '2026-01-15' },
        actual: { shot: { src: IMG.terrace, zoom: 1.6, origin: '35% 60%' }, source: 'CCTV CAM-01 snapshot (simulated)', date: '2026-12-13' },
        status: 'Consistent',
        note: 'Only colour grading differs. Pool, cabins and terrace match the observed footage.',
      },
      {
        id: 'c2',
        title: 'Cabin interior',
        advertised: { shot: { src: IMG.room, zoom: 1.7, origin: '0% 50%', filter: PROMO_FILTER }, source: 'Booking platform listing', date: '2026-02-01' },
        actual: { shot: { src: IMG.room, zoom: 1.7, origin: '0% 50%' }, source: 'Field 3D capture', date: '2026-12-05' },
        status: 'Consistent',
        note: 'Room furniture, layout and balcony match the 3D capture.',
      },
    ],
    vr: vrScenes(
      '2026-12-05',
      { src: IMG.room, zoom: 1, origin: '25% 50%' },
      { src: IMG.terrace, zoom: 1, origin: '35% 60%' },
      { src: IMG.terrace, zoom: 1, origin: '25% 45%' },
      { src: IMG.terrace, zoom: 1, origin: '85% 30%' },
    ),
    reviews: [
      { id: 'r1', author: 'Kamola T.', rating: 5, date: '2026-12-11', label: 'Verified Visit', text: 'Heated pool in the snow was incredible. Everything looked like the 3D tour.' },
      { id: 'r2', author: 'Jasur N.', rating: 4, date: '2026-12-02', label: 'Verified Visit', text: 'Pricey but transparent, no hidden fees. Terrace bar closes earlier than listed on weekdays.' },
      { id: 'r3', author: 'ski_lover', rating: 4, date: '2026-11-27', label: 'Supporting Evidence', text: 'Good cable car access. Shared a short video of the slope conditions.' },
    ],
  },
  {
    id: 'charvak-shore-park',
    name: 'Charvak Shore Park',
    location: 'Northern shore, Charvak Reservoir',
    region: 'Charvak',
    category: 'Recreation Zone',
    tagline: 'Public beach promenade, boat rides and picnic zones',
    description:
      'A public recreation zone along the reservoir with a beach promenade, boat rentals, picnic lawns and food stalls.',
    cover: { src: IMG.charvak, zoom: 1.4, origin: '75% 60%' },
    gallery: [{ src: IMG.charvak, zoom: 1.4, origin: '75% 60%' }, { src: IMG.charvak, zoom: 1.9, origin: '85% 75%' }, { src: IMG.charvak, zoom: 1.8, origin: '55% 40%' }],
    hours: 'Daily 07:00 – 22:00',
    phone: '+998 71 200 00 05',
    website: 'charvak-shore.demo',
    priceFrom: '30 000 UZS / entry',
    crowd: { level: 'High', occupancy: 76, minutesAgo: 8 },
    facilities: [
      { key: 'pool', status: 'CLOSED', minutesAgo: 60, source: 'Staff inspection', note: 'Closed for the winter season' },
      { key: 'cafe', status: 'OPEN', minutesAgo: 8, source: 'CCTV analysis (simulated)' },
      { key: 'restaurant', status: 'OPEN', minutesAgo: 35, source: 'Customer reports' },
      { key: 'accommodation', status: 'UNKNOWN', minutesAgo: 4320, source: 'No recent data' },
      { key: 'parking', status: 'OPEN', minutesAgo: 8, source: 'CCTV analysis (simulated)', note: 'Nearly full' },
    ],
    score: { advertising: 63, availability: 69, cleanliness: 60, price: 72, experience: 66 },
    lastInspection: '2026-11-08',
    lastUpdatedMinutes: 8,
    cameras: cams(
      'CSP',
      [9, 14, 23, 38],
      [
        { src: IMG.charvak, zoom: 2.4, origin: '25% 45%', filter: 'grayscale(0.2)' },
        { src: IMG.charvak, zoom: 2, origin: '30% 95%' },
        { src: IMG.charvak, zoom: 2, origin: '60% 90%' },
        { src: IMG.charvak, zoom: 1.7, origin: '90% 60%' },
      ],
      ['CLOSED', 'OPEN', 'OPEN', 'OPEN'],
    ),
    compare: [
      {
        id: 'c1',
        title: 'Beach promenade',
        advertised: { shot: { src: IMG.charvak, zoom: 1.5, origin: '75% 60%', filter: PROMO_FILTER }, source: 'Telegram channel post', date: '2025-07-21' },
        actual: { shot: { src: IMG.charvak, zoom: 1.5, origin: '75% 60%' }, source: 'CCTV CAM-04 snapshot (simulated)', date: '2026-12-13' },
        status: 'Under review',
        note: 'A customer reported that the advertised sandy beach area is now a paved promenade. Investigation in progress.',
      },
      {
        id: 'c2',
        title: 'Pier & boats',
        advertised: { shot: { src: IMG.charvak, zoom: 1.9, origin: '85% 70%', filter: PROMO_FILTER }, source: 'Instagram promotional post', date: '2026-04-10' },
        actual: { shot: { src: IMG.charvak, zoom: 1.9, origin: '85% 70%' }, source: 'Field inspection photo', date: '2026-11-08' },
        status: 'Consistent',
        note: 'Pier and boat rental point match the promotional post.',
      },
    ],
    vr: vrScenes(
      '2026-11-08',
      { src: IMG.room, zoom: 1, origin: '30% 50%' },
      { src: IMG.charvak, zoom: 1, origin: '20% 55%' },
      { src: IMG.charvak, zoom: 1, origin: '20% 90%' },
      { src: IMG.charvak, zoom: 1, origin: '85% 60%' },
    ),
    reviews: [
      { id: 'r1', author: 'Malika Y.', rating: 3, date: '2026-12-08', label: 'Verified Visit', text: 'Nice promenade but very busy on weekends. Parking fills up by noon.' },
      { id: 'r2', author: 'Otabek H.', rating: 2, date: '2026-11-22', label: 'Supporting Evidence', text: 'The sandy beach from their Telegram posts no longer exists, it is all paved now.' },
      { id: 'r3', author: 'anon_traveler', rating: 4, date: '2026-11-14', label: 'Unverified', text: 'Good place for a family picnic.' },
    ],
  },
]

export function findDestination(id: string): Destination | undefined {
  return destinations.find((d) => d.id === id)
}

/** Loose name match used by the AI Checker to "identify" a destination. */
export function matchDestination(query: string): Destination | undefined {
  const q = query.trim().toLowerCase()
  if (!q) return undefined
  return (
    destinations.find((d) => d.name.toLowerCase() === q) ??
    destinations.find((d) => d.name.toLowerCase().includes(q) || q.includes(d.name.toLowerCase())) ??
    destinations.find((d) => q.split(/\s+/).filter((w) => w.length > 3).some((w) => d.name.toLowerCase().includes(w)))
  )
}

export const CATEGORY_FILTERS: { label: string; value: Category | 'All' }[] = [
  { label: 'All', value: 'All' },
  { label: 'Resorts', value: 'Resort' },
  { label: 'Guesthouses', value: 'Guesthouse' },
  { label: 'Swimming Pools', value: 'Swimming Pool' },
  { label: 'Recreation Zones', value: 'Recreation Zone' },
]

export const REPORT_CATEGORIES = [
  'Incorrect facility availability',
  'Misleading photographs or videos',
  'Incorrect prices',
  'Incorrect working hours',
  'Suspicious reviews',
  'Other discrepancies',
] as const
export type ReportCategory = (typeof REPORT_CATEGORIES)[number]
