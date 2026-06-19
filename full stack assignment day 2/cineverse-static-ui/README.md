# CineVerse - React Frontend Development (Static UI Implementation)

A fully navigable static React frontend for a movie booking platform built for the **Day 02 Assignment**. The project simulates a real-world multi-role booking platform using mocked data only.

## Project Overview

CineVerse demonstrates:
- Component-based architecture
- React Router navigation
- Role-based protected routes (conceptual)
- Static/mock data driven UI
- Reusable dashboards and booking flow screens
- Separate modules for Customer, Theatre Owner, and Admin

## Tech Stack

- React + Vite
- React Router DOM
- CSS (custom styling)
- useState + useContext for local/app state

## Screens Implemented

### Authentication
- Login Page
- Signup / Register Page

### User Module
- User Dashboard
- Movie Catalog / Home Page
- Movie Details Page
- Location Selection Page
- Theatre Selection Page
- Screen (Audi) Selection Page
- Showtime Selection Page
- Seat Selection Page
- Booking Summary Page
- Booking Confirmation Page
- User Profile Page
- User Settings Page
- Booking History Page

### Theatre Owner Module
- Theatre Owner Dashboard
- Add / Edit Movie Page
- Manage Shows Page
- View Bookings Page
- Screen Management Page
- Seat Layout Configuration Page

### Admin Module
- Admin Dashboard
- Manage Users Page
- Manage Theatres Page
- Approve / Reject Theatre Requests Page
- System Overview / Reports Page

### Reusable Components
- Navbar / Header
- Sidebar
- Movie Card
- Seat Component
- Seat Layout Grid
- Modal / Popup
- Form Inputs and Buttons
- Stat Cards

## Navigation Flow

Customer flow implemented:

`Login -> User Dashboard -> Movie Catalog -> Movie Details -> Location -> Theatre -> Screen -> Showtime -> Seats -> Booking Summary -> Booking Confirmation`

## Folder Structure

```bash
src/
├── components/
│   ├── DashboardLayout.jsx
│   ├── FormInput.jsx
│   ├── Modal.jsx
│   ├── MovieCard.jsx
│   ├── Navbar.jsx
│   ├── ProtectedRoute.jsx
│   ├── Seat.jsx
│   ├── SeatGrid.jsx
│   ├── Sidebar.jsx
│   └── StatCards.jsx
├── context/
│   ├── AuthContext.jsx
│   └── BookingContext.jsx
├── data/
│   └── mockData.js
├── pages/
│   ├── admin/
│   ├── auth/
│   ├── owner/
│   └── user/
├── App.jsx
├── index.css
└── main.jsx
```

## Demo Login Notes

Use the login page buttons to access different modules:
- **Login as Customer**
- **Demo Owner**
- **Demo Admin**

## Run the Project

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
```

## Suggested GitHub Submission Checklist

- Push this project to a GitHub repository
- Add screenshots if required by your faculty
- Verify all routes load without errors
- Make sure README is included

## Possible Future Enhancements

- Backend/API integration
- Real authentication
- Payment gateway integration
- Dynamic seat locking
- Search and filters
- Responsive refinement
