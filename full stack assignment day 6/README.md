# CinePass Movie Booking System

This project is a complete Microservices-based Movie Booking application built for the **Day 04 Assignment**. It features a centralized API Gateway, JWT token authentication, synchronous inter-service communication using `RestTemplate`, and a premium Glassmorphism frontend UI.

---

## Architecture Overview

The system consists of the following components:

```mermaid
graph TD
  Client[Frontend / Client] -->|HTTP Port 8080| Gateway[API Gateway]
  
  Gateway -->|Route /auth/**| AuthService[Auth Service :8081]
  Gateway -->|Route /movies/** + JWT Validation| MovieService[Movie Service :8082]
  Gateway -->|Route /booking/** + JWT Validation| BookingService[Booking Service :8083]
  
  BookingService -->|Sync REST Call /movies/{id}| MovieService
```

1. **API Gateway (`api-gateway`)**: Listens on port `8080`. Routes client requests to backend services. Implements CORS configuration, request logging, and a global `JwtValidationFilter` that secures the `/movies/**` and `/booking/**` routes, while allowing public access to `/auth/**`.
2. **Auth Service (`auth-service`)**: Listens on port `8081`. Manages user registration, login, and generates HS256-signed JWT tokens using a shared secret.
3. **Movie Service (`movie-service`)**: Listens on port `8082`. Maintains the movie catalog.
4. **Booking Service (`booking-service`)**: Listens on port `8083`. Handles ticket bookings. It establishes synchronous communication with the Movie Service using `RestTemplate` to fetch movie information and calculate ticket prices before finalizing a booking.
5. **Frontend**: A premium dark-mode, glassmorphism web application built with HTML5, CSS3, and Vanilla JavaScript. It communicates with all microservices through the Gateway.

---

## Route Configuration

The API Gateway routes are configured in `api-gateway/src/main/resources/application.yml` as follows:

| Route Path | Target Service | Port | Authentication | Description |
| :--- | :--- | :--- | :--- | :--- |
| `/auth/**` | `auth-service` | `8081` | **Public** | Handles registration and login. |
| `/movies/**` | `movie-service` | `8082` | **Requires JWT** | Fetches lists and details of movies. |
| `/booking/**` | `booking-service` | `8083` | **Requires JWT** | Handles booking creation and retrieval. |

---

## Port Assignment

- **API Gateway**: `8080`
- **Auth Service**: `8081`
- **Movie Service**: `8082`
- **Booking Service**: `8083`

---

## Step-by-Step Guide to Run All Services

### Prerequisites
- **Java 17 or Java 21+** installed (tested on Java 23).
- **PowerShell** (for execution scripts).

### 1. Download Local Apache Maven
Since Maven may not be installed globally on your machine, we provide an automated script to fetch it locally inside the workspace:
```powershell
# In the project root folder (movie-booking-app)
powershell -ExecutionPolicy Bypass -File .\download-maven.ps1
```

### 2. Build and Start All Services
The following script compiles all four microservices and runs them in the background. It will redirect their outputs to log files (`auth-service.log`, `api-gateway.log`, etc.):
```powershell
powershell -ExecutionPolicy Bypass -File .\run-all.ps1
```
This script will:
- Run Maven compiler (`mvn clean package -DskipTests`) on all services.
- Launch all four service JAR files concurrently.
- Monitor ports until they are actively listening.

### 3. Open the Frontend
Once the services are running, locate the `frontend` folder and open the `index.html` file in any modern web browser:
- Path: `frontend/index.html`
- Double-click to open it or run it via a local static web server.

### 4. Stop All Services
To shut down the background microservice processes, run the stop script:
```powershell
powershell -ExecutionPolicy Bypass -File .\stop-all.ps1
```
This script scans ports `8080`-`8083`, identifies the Java Process IDs, and terminates them.

---

## API Documentation (Postman Collection Info)

All requests **MUST** pass through the API Gateway on port `8080`.

### 1. Public Authentication Route
- **Register User**:
  - `POST http://localhost:8080/auth/register`
  - Body: `{"username": "john_doe", "name": "John Doe", "password": "securepassword"}`
- **Login User**:
  - `POST http://localhost:8080/auth/login`
  - Body: `{"username": "john_doe", "password": "securepassword"}`
  - Response: `{"token": "JWT_TOKEN_HERE", "username": "john_doe", "name": "John Doe"}`

### 2. Protected Routes (Pass header `Authorization: Bearer <JWT_TOKEN_HERE>`)
- **Get All Movies**:
  - `GET http://localhost:8080/movies`
- **Get Movie by ID**:
  - `GET http://localhost:8080/movies/1`
- **Create Booking**:
  - `POST http://localhost:8080/booking/create`
  - Body: `{"username": "john_doe", "movieId": 1, "seats": 3}`
- **Get Bookings by User**:
  - `GET http://localhost:8080/booking/user/john_doe`

---

## Redis Caching & Performance Optimization

This assignment introduces Redis-based caching to improve performance for high-read operations like movies, theatres, and seat availability.

### 1. Redis Configuration
- **Redis Server**: Runs locally on the default port `6379`.
- **Spring Boot Config**: Managed through `spring-boot-starter-data-redis` and Lettuce connection pool. Enabled globally via `@EnableCaching` on `MovieApplication.java`.
- **Properties**: Defined in `movie-service/src/main/resources/application.yml`:
  ```yaml
  spring:
    data:
      redis:
        host: localhost
        port: 6379
    cache:
      type: redis
  ```

### 2. APIs Cached (Redis Integration)
All read operations simulate a **500ms database latency** to demonstrate caching efficiency:
- **Movies**:
  - `GET /movies` (Cached: `movies`)
  - `GET /movies/{id}` (Cached: `movie`, key = `#id`)
- **Theatres**:
  - `GET /theatres` (Cached: `theatres`)
  - `GET /theatres/{id}` (Cached: `theatre`, key = `#id`)
- **Shows / Seat Availability**:
  - `GET /shows` (Cached: `shows`)
  - `GET /shows/{id}` (Cached: `show`, key = `#id`)
  - `GET /shows/{id}/availability` (Cached: `showAvailability`, key = `#id`)

### 3. Cache Eviction (Consistency Logic)
Caches are evicted upon updates/bookings to maintain cache consistency:
- **Movie Updates (`PUT /movies/{id}`)**: Evicts `movies` (all entries) and `movie` (for specific ID).
- **Theatre Updates (`PUT /theatres/{id}`)**: Evicts `theatres` (all entries) and `theatre` (for specific ID).
- **Show Updates (`PUT /shows/{id}`)**: Evicts `shows`, `show`, and `showAvailability`.
- **New Bookings (`POST /shows/{id}/book?seats={n}`)**: Triggered by Booking Service during checkout. Evicts `shows`, `show`, and `showAvailability` caches to ensure fresh seat availability counts are reflected.

### 4. Running the Caching Performance Benchmark
To run the automated caching benchmark:
1. Make sure all microservices and Redis are active (`.\run-all.ps1`).
2. Run the performance script:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\test-cache-performance.ps1
   ```
This script will register a temporary user, log in, request seat availability for the first time (takes ~500ms), then perform subsequent calls (takes ~5-15ms), demonstrating the Redis speedup factor.
