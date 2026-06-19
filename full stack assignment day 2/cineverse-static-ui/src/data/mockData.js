export const movies = [
  {
    id: 1,
    title: 'Interstellar Voyage',
    genre: 'Sci-Fi',
    duration: '2h 28m',
    rating: '8.9',
    language: 'English',
    format: ['2D', 'IMAX'],
    poster:
      'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=900&q=80',
    banner:
      'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1400&q=80',
    description:
      'A visually immersive space drama about time, sacrifice, and humanity’s search for a new home.',
  },
  {
    id: 2,
    title: 'Midnight Chase',
    genre: 'Action / Thriller',
    duration: '2h 05m',
    rating: '7.8',
    language: 'English',
    format: ['2D', '4DX'],
    poster:
      'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=900&q=80',
    banner:
      'https://images.unsplash.com/photo-1513106580091-1d82408b8cd6?auto=format&fit=crop&w=1400&q=80',
    description:
      'An undercover officer races through one dangerous night to stop a city-wide cybercrime attack.',
  },
  {
    id: 3,
    title: 'Laughing Matters',
    genre: 'Comedy / Family',
    duration: '1h 48m',
    rating: '7.1',
    language: 'English',
    format: ['2D'],
    poster:
      'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?auto=format&fit=crop&w=900&q=80',
    banner:
      'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1400&q=80',
    description:
      'A feel-good comedy where three unlikely friends turn a disastrous film festival into a viral sensation.',
  },
  {
    id: 4,
    title: 'Echoes of Eternity',
    genre: 'Drama / Romance',
    duration: '2h 12m',
    rating: '8.2',
    language: 'English',
    format: ['2D', 'Dolby Atmos'],
    poster:
      'https://images.unsplash.com/photo-1518929458119-e5bf444c30f4?auto=format&fit=crop&w=900&q=80',
    banner:
      'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=1400&q=80',
    description:
      'A heartfelt story of two artists reconnecting across decades through unfinished music and old letters.',
  },
];

export const locations = [
  { id: 1, city: 'Bengaluru', state: 'Karnataka' },
  { id: 2, city: 'Hyderabad', state: 'Telangana' },
  { id: 3, city: 'Chennai', state: 'Tamil Nadu' },
  { id: 4, city: 'Pune', state: 'Maharashtra' },
];

export const theatres = [
  { id: 1, name: 'CineVerse Orion Mall', locationId: 1, screens: [1, 2], owner: 'Vision Cinemas', status: 'Approved' },
  { id: 2, name: 'Skyline Multiplex', locationId: 1, screens: [3], owner: 'Skyline Entertainment', status: 'Approved' },
  { id: 3, name: 'Galaxy Screens', locationId: 2, screens: [4, 5], owner: 'Galaxy Group', status: 'Pending' },
  { id: 4, name: 'Marina Movie Hub', locationId: 3, screens: [6], owner: 'BlueWave Media', status: 'Approved' },
];

export const screens = [
  { id: 1, theatreId: 1, name: 'Audi 1', type: 'IMAX', capacity: 72 },
  { id: 2, theatreId: 1, name: 'Audi 2', type: '2D', capacity: 64 },
  { id: 3, theatreId: 2, name: 'Audi A', type: '4DX', capacity: 48 },
  { id: 4, theatreId: 3, name: 'Screen Gold', type: 'Dolby Atmos', capacity: 60 },
  { id: 5, theatreId: 3, name: 'Screen Silver', type: '2D', capacity: 54 },
  { id: 6, theatreId: 4, name: 'Marina Prime', type: '2D', capacity: 50 },
];

export const shows = [
  { id: 1, movieId: 1, theatreId: 1, screenId: 1, date: '2026-06-10', time: '10:00 AM', price: 250 },
  { id: 2, movieId: 1, theatreId: 1, screenId: 2, date: '2026-06-10', time: '01:30 PM', price: 180 },
  { id: 3, movieId: 1, theatreId: 2, screenId: 3, date: '2026-06-10', time: '06:30 PM', price: 320 },
  { id: 4, movieId: 2, theatreId: 1, screenId: 2, date: '2026-06-10', time: '04:15 PM', price: 200 },
  { id: 5, movieId: 2, theatreId: 2, screenId: 3, date: '2026-06-10', time: '09:10 PM', price: 340 },
  { id: 6, movieId: 3, theatreId: 4, screenId: 6, date: '2026-06-10', time: '11:45 AM', price: 160 },
  { id: 7, movieId: 4, theatreId: 4, screenId: 6, date: '2026-06-10', time: '07:15 PM', price: 220 },
];

export const users = [
  { id: 1, name: 'Aarav Mehta', email: 'aarav@cineverse.dev', role: 'user', status: 'Active' },
  { id: 2, name: 'Isha Rao', email: 'isha@cineverse.dev', role: 'owner', status: 'Active' },
  { id: 3, name: 'Admin Team', email: 'admin@cineverse.dev', role: 'admin', status: 'Active' },
];

export const bookingHistory = [
  {
    id: 'BK-1001',
    movie: 'Interstellar Voyage',
    theatre: 'CineVerse Orion Mall',
    showtime: '10 Jun 2026 • 10:00 AM',
    seats: ['B4', 'B5'],
    total: 500,
    status: 'Confirmed',
  },
  {
    id: 'BK-1002',
    movie: 'Echoes of Eternity',
    theatre: 'Marina Movie Hub',
    showtime: '08 Jun 2026 • 07:15 PM',
    seats: ['C6'],
    total: 220,
    status: 'Confirmed',
  },
];

export const ownerStats = [
  { label: 'Active Movies', value: 12 },
  { label: 'Today Shows', value: 28 },
  { label: 'Seats Booked', value: 614 },
  { label: 'Revenue', value: '₹1.24L' },
];

export const adminStats = [
  { label: 'Platform Users', value: 1240 },
  { label: 'Theatres', value: 36 },
  { label: 'Pending Approvals', value: 4 },
  { label: 'Daily Bookings', value: 892 },
];

export const theatreRequests = [
  { id: 'REQ-201', theatre: 'Galaxy Screens', owner: 'Galaxy Group', city: 'Hyderabad', status: 'Pending' },
  { id: 'REQ-202', theatre: 'Sunset Arena', owner: 'Sunset Entertainment', city: 'Pune', status: 'Pending' },
];

export const reports = [
  { title: 'Peak Booking Window', value: '6 PM - 9 PM', trend: '+18%' },
  { title: 'Most Popular Format', value: 'IMAX', trend: '+9%' },
  { title: 'Avg. Ticket Value', value: '₹236', trend: '+6%' },
  { title: 'Conversion Rate', value: '4.8%', trend: '+0.7%' },
];

export const seatRows = ['A', 'B', 'C', 'D', 'E', 'F'];
export const seatNumbers = [1, 2, 3, 4, 5, 6, 7, 8];
export const occupiedSeats = ['A3', 'A4', 'B2', 'C5', 'D6', 'E4', 'F1'];

export const dashboardLinks = {
  user: [
    { label: 'Dashboard', path: '/user/dashboard' },
    { label: 'Movies', path: '/movies' },
    { label: 'Booking History', path: '/user/bookings' },
    { label: 'Profile', path: '/user/profile' },
    { label: 'Settings', path: '/user/settings' },
  ],
  owner: [
    { label: 'Owner Dashboard', path: '/owner/dashboard' },
    { label: 'Add / Edit Movie', path: '/owner/movies' },
    { label: 'Manage Shows', path: '/owner/shows' },
    { label: 'View Bookings', path: '/owner/bookings' },
    { label: 'Screens', path: '/owner/screens' },
    { label: 'Seat Layout', path: '/owner/seat-layout' },
  ],
  admin: [
    { label: 'Admin Dashboard', path: '/admin/dashboard' },
    { label: 'Manage Users', path: '/admin/users' },
    { label: 'Manage Theatres', path: '/admin/theatres' },
    { label: 'Approvals', path: '/admin/approvals' },
    { label: 'Reports', path: '/admin/reports' },
  ],
};
