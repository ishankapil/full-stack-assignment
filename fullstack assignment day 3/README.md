# 🔐 AuthService — Full Stack JWT Authentication

A production-ready authentication service built with **Spring Boot** (backend) and **React** (frontend), featuring JWT authentication and Role-Based Access Control (RBAC).

---

## 📁 Project Structure

```
auth-service-fullstack/
├── auth-service/          # Spring Boot backend
│   └── src/main/java/com/authservice/
│       ├── controller/    # REST controllers
│       ├── service/       # Business logic
│       ├── repository/    # JPA repositories
│       ├── entity/        # JPA entities
│       ├── dto/           # Request/response DTOs
│       ├── security/      # JWT filter & service
│       ├── config/        # Spring Security config
│       └── exception/     # Global error handling
└── frontend/              # React frontend
    └── src/
        ├── pages/         # Login, Register, Dashboard
        ├── components/    # Navbar
        ├── context/       # Auth context
        └── services/      # API calls
```

---

## 🚀 API Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/auth/register` | Public | Register new user + get JWT |
| POST | `/auth/login` | Public | Login and get JWT |
| GET | `/auth/me` | Authenticated | Get current user info |
| GET | `/auth/users` | ADMIN only | Get all users |
| GET | `/auth/admin/dashboard` | ADMIN only | Admin dashboard |
| GET | `/auth/theatre-owner/dashboard` | THEATRE_OWNER + ADMIN | Theatre owner dashboard |
| GET | `/auth/user/dashboard` | Any authenticated user | User dashboard |

---

## 🔑 Roles

| Role | Description |
|------|-------------|
| `USER` | Standard user — basic access |
| `THEATRE_OWNER` | Can manage theatres & bookings |
| `ADMIN` | Full platform access, user management |

---

## ⚙️ Database Configuration

The backend uses **PostgreSQL**. Configure your connection in:

```
auth-service/src/main/resources/application.properties
```

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/authdb
spring.datasource.username=postgres
spring.datasource.password=postgres
```

Create the database before running:
```sql
CREATE DATABASE authdb;
```

---

## 🛠️ Steps to Run

### Prerequisites
- Java 17+
- Maven 3.8+
- PostgreSQL 13+
- Node.js 18+ & npm

---

### Backend

```bash
cd auth-service
mvn clean install
mvn spring-boot:run
```

Backend runs at: `http://localhost:8080`

---

### Frontend

```bash
cd frontend
npm install
npm start
```

Frontend runs at: `http://localhost:3000`

---

## 🧪 Test with Postman

**Register:**
```json
POST http://localhost:8080/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "role": "USER"
}
```

**Login:**
```json
POST http://localhost:8080/auth/login
{
  "email": "john@example.com",
  "password": "secret123"
}
```

**Protected endpoint:**
```
GET http://localhost:8080/auth/me
Authorization: Bearer <your_jwt_token>
```

---

## 🔒 Security Features

- Passwords encrypted with **BCrypt**
- Stateless authentication with **JWT (HS256)**
- Role-based access via **Spring Security + @PreAuthorize**
- Input validation with **Jakarta Validation**
- Global exception handling with meaningful HTTP error responses
- CORS configured for local frontend development

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Spring Boot 3.2, Spring Security, JPA |
| Database | PostgreSQL |
| Auth | JWT (jjwt 0.11.5), BCrypt |
| Frontend | React 18, React Router v6, Axios |
| Build | Maven, npm |
