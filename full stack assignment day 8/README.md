# CinePass | Full-Stack Movie Seat Booking & Scheduling Service

A high-fidelity, premium movie seat booking system designed to handle show scheduling, interactive seat selection, temporary seat locking with countdown timers, and robust prevention of double-booking under concurrent user requests.

---

## 🎬 Booking Flow State Machine

The seat states and booking lifecycle follow a strict state machine to prevent double-booking:

```mermaid
stateDiagram-v2
    [*] --> AVAILABLE : Initial Seed
    AVAILABLE --> LOCKED : POST /api/bookings (Starts 5-min Lock)
    LOCKED --> CONFIRMED : POST /api/bookings/:id/confirm (Completed Payment)
    LOCKED --> CANCELLED : POST /api/bookings/:id/cancel (User Cancels)
    LOCKED --> CANCELLED : Timer Expired (Lazy / Background Cleanup)
    CANCELLED --> AVAILABLE : Release Seats
    CONFIRMED --> BOOKED : Permanent State
```

1. **AVAILABLE**: Seats are open for booking.
2. **LOCKED (Temporary Lock)**: When a user selects seats and clicks "Reserve", the backend places a **5-minute lock** on the seats. The booking status transitions to `INITIATED`. A frontend countdown timer starts.
3. **CONFIRMED (Booked)**: If the user completes the payment within 5 minutes, the booking status transitions to `CONFIRMED` and the seats transition to `BOOKED` permanently.
4. **CANCELLED (Released)**: If the user cancels manually, or the 5-minute timer expires, the booking transitions to `CANCELLED`, the seat state resets to `AVAILABLE`, and they immediately reappear on other users' layouts.

---

## 🔒 Seat Locking & Concurrency Prevention Logic

To eliminate double-booking under concurrent users, we implement a **Serialized Transaction Queue**:

* **The Problem:** In a typical database system, if two requests check seat availability at the exact same millisecond, they both find it "Available", proceed to update it, and double-book the seat.
* **The Solution:** 
  1. We utilize an `async-mutex` lock queue on the database.
  2. All operations that write or read seat statuses (especially reservations) must run inside the Mutex's `runExclusive` block.
  3. When Request A and Request B arrive concurrently, the Mutex forces them to execute sequentially.
  4. Request A enters, checks seat status (finds them `AVAILABLE`), updates them to `LOCKED` with an expiration timestamp (`lockedUntil = now + 5 mins`), writes to database, and releases the Mutex.
  5. Request B enters, checks the seat status, and immediately sees that the seats are already `LOCKED`. Request B is rejected with an HTTP 400 Bad Request error.
* **Lock Expirations:** Expirations are handled in two ways to avoid cron reliance:
  * **Lazy Evaluation**: Any read request (`GET /api/shows` or `GET /api/shows/:id/seats`) first triggers a lock checker that cleans up expired locks on-the-fly.
  * **Background Worker**: An Express background interval runs every 10 seconds to sweep the database for expired locks and release them.

---

## 🚀 APIs Implemented

The API is fully documented and structured as follows:

| Endpoint | Method | Payload | Description |
| :--- | :--- | :--- | :--- |
| `/api/shows` | `GET` | *None* | Fetches all available shows including movie title, screen, timing, and pricing. |
| `/api/shows/:id/seats` | `GET` | *None* | Fetches the real-time seat layout (80 seats) and seat states (`AVAILABLE`, `LOCKED`, `BOOKED`) for the given show. |
| `/api/bookings` | `POST` | `{ "showId": "string", "seatIds": ["A1", "A2"] }` | Initiates a temporary booking. Locks seats for 5 mins and returns booking details with `expiresAt`. |
| `/api/bookings/:id/confirm` | `POST` | *None* | Confirms a pending booking. Marks the seats as `BOOKED` permanently. |
| `/api/bookings/:id/cancel` | `POST` | *None* | Cancels a pending booking and releases the locks immediately. |
| `/api/health` | `GET` | *None* | Server health diagnostic indicator. |

---

## 🛠️ Quick Start Guide

### Prerequisites
- Node.js (v18 or higher recommended)
- npm

### Installation & Launch

You can install and run the full project with simple commands from the root directory:

1. **Install all dependencies** (for both frontend and backend):
   ```bash
   npm run install:all
   ```

2. **Start the application** (runs both the Express backend on port `5000` and Vite dev server on port `5173` concurrently):
   ```bash
   npm start
   ```

3. Open your browser and navigate to: **[http://localhost:5173](http://localhost:5173)**.

### Running Concurrency Tests
To run the automated concurrency check verifying that double-bookings are fully blocked:
1. Compile the backend:
   ```bash
   npm run build --prefix backend
   ```
2. Run the test:
   ```bash
   node backend/concurrency_test.js
   ```
   *This will dispatch 20 parallel requests for the same seats at the same millisecond and verify that exactly 1 succeeds.*
