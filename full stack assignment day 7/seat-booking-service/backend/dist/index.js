"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const db_1 = require("./db");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Background lock clean up every 10 seconds
const lockCleanupInterval = setInterval(async () => {
    try {
        await db_1.Database.cleanupExpiredLocks();
    }
    catch (error) {
        console.error('Error during background lock cleanup:', error);
    }
}, 10000);
// Graceful shutdown
process.on('SIGTERM', () => {
    clearInterval(lockCleanupInterval);
});
// Routes
// 1. Show Management - Fetch all shows
app.get('/api/shows', async (req, res, next) => {
    try {
        const shows = await db_1.Database.getShows();
        res.json(shows);
    }
    catch (error) {
        next(error);
    }
});
// 2. Seat Availability - Fetch seat layout for a show
app.get('/api/shows/:id/seats', async (req, res, next) => {
    try {
        const showId = req.params.id;
        const seats = await db_1.Database.getSeats(showId);
        res.json(seats);
    }
    catch (error) {
        if (error.message && error.message.includes('not found')) {
            return res.status(404).json({ error: error.message });
        }
        next(error);
    }
});
// 3. Booking API - Create booking with selected seats (Initiate locking)
app.post('/api/bookings', async (req, res, next) => {
    try {
        const { showId, seatIds } = req.body;
        if (!showId || !seatIds || !Array.isArray(seatIds) || seatIds.length === 0) {
            return res.status(400).json({ error: 'Invalid request. "showId" and a non-empty array of "seatIds" are required.' });
        }
        const booking = await db_1.Database.createBooking(showId, seatIds);
        res.status(201).json(booking);
    }
    catch (error) {
        res.status(400).json({ error: error.message || 'Seat reservation failed.' });
    }
});
// 4. Booking API - Confirm booking status
app.post('/api/bookings/:id/confirm', async (req, res, next) => {
    try {
        const bookingId = req.params.id;
        const booking = await db_1.Database.confirmBooking(bookingId);
        res.json(booking);
    }
    catch (error) {
        res.status(400).json({ error: error.message || 'Booking confirmation failed.' });
    }
});
// 5. Booking API - Cancel booking / Release locks
app.post('/api/bookings/:id/cancel', async (req, res, next) => {
    try {
        const bookingId = req.params.id;
        const booking = await db_1.Database.cancelBooking(bookingId);
        res.json(booking);
    }
    catch (error) {
        res.status(400).json({ error: error.message || 'Booking cancellation failed.' });
    }
});
// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});
// Global Error Handler
app.use((err, req, res, next) => {
    console.error('Unhandled Error:', err);
    res.status(500).json({ error: 'Internal server error occurred.' });
});
// Start Server
app.listen(PORT, () => {
    console.log(`Booking service running on port ${PORT}`);
});
