export type SeatState = 'AVAILABLE' | 'LOCKED' | 'BOOKED';

export type SeatCategory = 'STANDARD' | 'PREMIUM' | 'VIP';

export interface Seat {
  id: string;
  row: string;
  number: number;
  category: SeatCategory;
  price: number;
  state: SeatState;
  lockedUntil?: string; // ISO string
  bookingId?: string;   // Refers to the booking holding the lock/booking
}

export interface Show {
  id: string;
  movieTitle: string;
  moviePosterUrl?: string;
  screen: string;
  time: string;
  priceMatrix: Record<SeatCategory, number>;
}

export type BookingStatus = 'INITIATED' | 'CONFIRMED' | 'CANCELLED';

export interface Booking {
  id: string;
  showId: string;
  seatIds: string[];
  status: BookingStatus;
  totalAmount: number;
  createdAt: string;
  expiresAt: string; // ISO string (e.g. createdAt + 5 mins)
}

export interface DatabaseSchema {
  shows: Show[];
  seats: Record<string, Seat[]>; // Keyed by showId
  bookings: Booking[];
}
