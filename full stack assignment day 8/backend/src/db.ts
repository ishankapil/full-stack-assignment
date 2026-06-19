import * as fs from 'fs/promises';
import * as path from 'path';
import crypto from 'crypto';
import { Mutex } from 'async-mutex';
import { DatabaseSchema, Show, Seat, Booking, SeatState, SeatCategory } from './types';
import { MQClient, MQChannel } from './mqClient';

const DB_FILE_PATH = path.join(__dirname, '..', 'data.json');
const dbMutex = new Mutex();

let mqChannel: MQChannel | null = null;

async function getMQChannel(): Promise<MQChannel | null> {
  if (mqChannel) return mqChannel;
  try {
    const connection = await MQClient.connect('amqp://localhost:5672');
    mqChannel = await connection.createChannel();
    await mqChannel.assertExchange('booking_exchange', 'topic');
    return mqChannel;
  } catch (error: any) {
    console.error('[Backend MQ] Failed to connect to MQ Broker, events will not be published:', error.message);
    return null;
  }
}

async function publishEvent(routingKey: string, data: any) {
  try {
    const channel = await getMQChannel();
    if (channel) {
      await channel.publish('booking_exchange', routingKey, Buffer.from(JSON.stringify(data)));
      console.log(`[Backend MQ] Event published: ${routingKey}`);
    }
  } catch (error) {
    console.error(`[Backend MQ] Error publishing event ${routingKey}:`, error);
  }
}

const LOCK_DURATION_MS = 5 * 60 * 1000; // 5 minutes in milliseconds

// Initial Seed Data
const INITIAL_SHOWS: Omit<Show, 'priceMatrix'>[] = [
  {
    id: 'show-1',
    movieTitle: 'Interstellar (Sci-Fi / Drama)',
    moviePosterUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=300&auto=format&fit=crop',
    screen: 'Screen 1 (IMAX Laser)',
    time: '14:30',
  },
  {
    id: 'show-2',
    movieTitle: 'Inception (Sci-Fi / Action)',
    moviePosterUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=300&auto=format&fit=crop',
    screen: 'Screen 2 (Dolby Atmos)',
    time: '18:00',
  },
  {
    id: 'show-3',
    movieTitle: 'The Dark Knight (Action / Thriller)',
    moviePosterUrl: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?q=80&w=300&auto=format&fit=crop',
    screen: 'Screen 1 (IMAX Laser)',
    time: '21:00',
  },
];

const PRICE_MATRIX: Record<SeatCategory, number> = {
  STANDARD: 10.0,
  PREMIUM: 15.0,
  VIP: 25.0,
};

// Generates an 8x10 seat layout for a show
function generateSeatLayout(): Seat[] {
  const seats: Seat[] = [];
  const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  
  for (const row of rows) {
    let category: SeatCategory = 'STANDARD';
    if (['D', 'E', 'F'].includes(row)) {
      category = 'PREMIUM';
    } else if (['G', 'H'].includes(row)) {
      category = 'VIP';
    }

    const price = PRICE_MATRIX[category];

    for (let num = 1; num <= 10; num++) {
      seats.push({
        id: `${row}${num}`,
        row,
        number: num,
        category,
        price,
        state: 'AVAILABLE',
      });
    }
  }

  return seats;
}

// Initialize database if file doesn't exist
async function initDb(): Promise<DatabaseSchema> {
  try {
    const data = await fs.readFile(DB_FILE_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    // File not found or invalid, generate seed data
    const shows: Show[] = INITIAL_SHOWS.map((show) => ({
      ...show,
      priceMatrix: PRICE_MATRIX,
    }));

    const seats: Record<string, Seat[]> = {};
    for (const show of shows) {
      seats[show.id] = generateSeatLayout();
    }

    const schema: DatabaseSchema = {
      shows,
      seats,
      bookings: [],
    };

    await fs.writeFile(DB_FILE_PATH, JSON.stringify(schema, null, 2), 'utf-8');
    return schema;
  }
}

// Low-level helper to write data. Must be called inside mutex.
async function writeDb(data: DatabaseSchema): Promise<void> {
  await fs.writeFile(DB_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

// Evaluates and cleans up expired locks on-the-fly. Must be called inside mutex.
function cleanupExpiredLocksInternal(db: DatabaseSchema, now: Date, cancelledList?: Booking[]): boolean {
  let changed = false;

  // 1. Identify expired bookings
  for (const booking of db.bookings) {
    if (booking.status === 'INITIATED') {
      const expiresAt = new Date(booking.expiresAt);
      if (now >= expiresAt) {
        booking.status = 'CANCELLED';
        changed = true;
        if (cancelledList) {
          cancelledList.push(booking);
        }

        // Release associated seats
        const showSeats = db.seats[booking.showId];
        if (showSeats) {
          for (const seat of showSeats) {
            if (seat.bookingId === booking.id && seat.state === 'LOCKED') {
              seat.state = 'AVAILABLE';
              delete seat.bookingId;
              delete seat.lockedUntil;
            }
          }
        }
      }
    }
  }

  // 2. Secondary double-check for seats with expired locks
  for (const showId of Object.keys(db.seats)) {
    for (const seat of db.seats[showId]) {
      if (seat.state === 'LOCKED' && seat.lockedUntil) {
        const lockedUntil = new Date(seat.lockedUntil);
        if (now >= lockedUntil) {
          seat.state = 'AVAILABLE';
          delete seat.bookingId;
          delete seat.lockedUntil;
          changed = true;
        }
      }
    }
  }

  return changed;
}

export class Database {
  // Public cleanup method
  static async cleanupExpiredLocks(): Promise<void> {
    await dbMutex.runExclusive(async () => {
      const db = await initDb();
      const now = new Date();
      const expiredBookings: Booking[] = [];
      if (cleanupExpiredLocksInternal(db, now, expiredBookings)) {
        await writeDb(db);
        for (const booking of expiredBookings) {
          const show = db.shows.find(s => s.id === booking.showId);
          publishEvent('booking.cancelled', {
            bookingId: booking.id,
            showId: booking.showId,
            movieTitle: show ? show.movieTitle : 'Unknown Movie',
            seatIds: booking.seatIds,
            status: 'CANCELLED',
            reason: 'EXPIRED',
            cancelledAt: now.toISOString(),
          });
        }
      }
    });
  }

  static async getShows(): Promise<Show[]> {
    return await dbMutex.runExclusive(async () => {
      const db = await initDb();
      const now = new Date();
      if (cleanupExpiredLocksInternal(db, now)) {
        await writeDb(db);
      }
      return db.shows;
    });
  }

  static async getSeats(showId: string): Promise<Seat[]> {
    return await dbMutex.runExclusive(async () => {
      const db = await initDb();
      const now = new Date();
      if (cleanupExpiredLocksInternal(db, now)) {
        await writeDb(db);
      }
      
      const seats = db.seats[showId];
      if (!seats) {
        throw new Error(`Show with ID ${showId} not found.`);
      }
      return seats;
    });
  }

  // Creates a booking with a temporary lock (Atomic transaction)
  static async createBooking(showId: string, seatIds: string[]): Promise<Booking> {
    return await dbMutex.runExclusive(async () => {
      const db = await initDb();
      const now = new Date();
      
      // Clean up first so we unlock any seats whose timers have expired
      cleanupExpiredLocksInternal(db, now);

      // Verify the show exists
      const show = db.shows.find(s => s.id === showId);
      if (!show) {
        throw new Error(`Show with ID ${showId} not found.`);
      }

      // Fetch show seats
      const showSeats = db.seats[showId];
      if (!showSeats) {
        throw new Error(`Seats for show ID ${showId} not found.`);
      }

      // Check seat availability
      const requestedSeats: Seat[] = [];
      for (const seatId of seatIds) {
        const seat = showSeats.find(s => s.id === seatId);
        if (!seat) {
          throw new Error(`Seat ${seatId} does not exist in this show.`);
        }
        
        // If seat state is not AVAILABLE, it's locked or booked
        if (seat.state !== 'AVAILABLE') {
          throw new Error(`Seat ${seatId} is already locked or booked.`);
        }
        requestedSeats.push(seat);
      }

      // Calculate total amount
      const totalAmount = requestedSeats.reduce((sum, seat) => sum + seat.price, 0);

      // Create Booking object
      const bookingId = crypto.randomUUID();
      const expiresAtDate = new Date(now.getTime() + LOCK_DURATION_MS);
      
      const booking: Booking = {
        id: bookingId,
        showId,
        seatIds,
        status: 'INITIATED',
        totalAmount,
        createdAt: now.toISOString(),
        expiresAt: expiresAtDate.toISOString(),
      };

      // Apply lock to seats
      for (const seat of requestedSeats) {
        seat.state = 'LOCKED';
        seat.bookingId = bookingId;
        seat.lockedUntil = expiresAtDate.toISOString();
      }

      // Save to database
      db.bookings.push(booking);
      await writeDb(db);

      // Async event publish after booking is created/initiated
      publishEvent('booking.created', {
        bookingId: booking.id,
        showId: booking.showId,
        movieTitle: show.movieTitle,
        screen: show.screen,
        time: show.time,
        seatIds: booking.seatIds,
        totalAmount: booking.totalAmount,
        status: booking.status,
        createdAt: booking.createdAt,
        expiresAt: booking.expiresAt,
      });

      return booking;
    });
  }

  // Confirms a booking (marks seats as booked permanently)
  static async confirmBooking(bookingId: string): Promise<Booking> {
    return await dbMutex.runExclusive(async () => {
      const db = await initDb();
      const now = new Date();

      // Clean up first
      cleanupExpiredLocksInternal(db, now);

      const booking = db.bookings.find(b => b.id === bookingId);
      if (!booking) {
        throw new Error(`Booking ${bookingId} not found.`);
      }

      if (booking.status === 'CONFIRMED') {
        return booking; // Already confirmed
      }

      if (booking.status === 'CANCELLED') {
        throw new Error(`Booking ${bookingId} cannot be confirmed because it has expired or been cancelled.`);
      }

      // Transition to CONFIRMED
      booking.status = 'CONFIRMED';

      // Update seats to BOOKED
      const showSeats = db.seats[booking.showId];
      if (showSeats) {
        for (const seat of showSeats) {
          if (seat.bookingId === bookingId) {
            seat.state = 'BOOKED';
            // Keep bookingId for reference, but clear lockedUntil
            delete seat.lockedUntil;
          }
        }
      }

      await writeDb(db);

      // Async event publish after booking is confirmed
      const show = db.shows.find(s => s.id === booking.showId);
      publishEvent('booking.confirmed', {
        bookingId: booking.id,
        showId: booking.showId,
        movieTitle: show ? show.movieTitle : 'Unknown Movie',
        screen: show ? show.screen : 'Unknown Screen',
        time: show ? show.time : 'Unknown Time',
        seatIds: booking.seatIds,
        totalAmount: booking.totalAmount,
        status: booking.status,
        confirmedAt: now.toISOString(),
      });

      return booking;
    });
  }

  // Cancels a booking (releases lock, returns seats to AVAILABLE)
  static async cancelBooking(bookingId: string): Promise<Booking> {
    return await dbMutex.runExclusive(async () => {
      const db = await initDb();
      
      const booking = db.bookings.find(b => b.id === bookingId);
      if (!booking) {
        throw new Error(`Booking ${bookingId} not found.`);
      }

      if (booking.status === 'CANCELLED') {
        return booking; // Already cancelled
      }

      // Transition to CANCELLED
      booking.status = 'CANCELLED';

      // Release seats
      const showSeats = db.seats[booking.showId];
      if (showSeats) {
        for (const seat of showSeats) {
          if (seat.bookingId === bookingId) {
            seat.state = 'AVAILABLE';
            delete seat.bookingId;
            delete seat.lockedUntil;
          }
        }
      }

      await writeDb(db);

      // Async event publish after booking is cancelled manually
      const show = db.shows.find(s => s.id === booking.showId);
      publishEvent('booking.cancelled', {
        bookingId: booking.id,
        showId: booking.showId,
        movieTitle: show ? show.movieTitle : 'Unknown Movie',
        seatIds: booking.seatIds,
        status: booking.status,
        reason: 'MANUAL',
        cancelledAt: new Date().toISOString(),
      });

      return booking;
    });
  }
}
