import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BookingProvider } from './context/BookingContext';
import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import ApproveRequestsPage from './pages/admin/ApproveRequestsPage';
import ManageTheatresPage from './pages/admin/ManageTheatresPage';
import ManageUsersPage from './pages/admin/ManageUsersPage';
import ReportsPage from './pages/admin/ReportsPage';
import MovieFormPage from './pages/owner/MovieFormPage';
import ManageShowsPage from './pages/owner/ManageShowsPage';
import OwnerDashboard from './pages/owner/OwnerDashboard';
import ScreenManagementPage from './pages/owner/ScreenManagementPage';
import SeatLayoutConfigurationPage from './pages/owner/SeatLayoutConfigurationPage';
import ViewBookingsPage from './pages/owner/ViewBookingsPage';
import BookingConfirmationPage from './pages/user/BookingConfirmationPage';
import BookingHistoryPage from './pages/user/BookingHistoryPage';
import BookingSummaryPage from './pages/user/BookingSummaryPage';
import LocationSelectionPage from './pages/user/LocationSelectionPage';
import MovieCatalogPage from './pages/user/MovieCatalogPage';
import MovieDetailsPage from './pages/user/MovieDetailsPage';
import ScreenSelectionPage from './pages/user/ScreenSelectionPage';
import SeatSelectionPage from './pages/user/SeatSelectionPage';
import ShowtimeSelectionPage from './pages/user/ShowtimeSelectionPage';
import TheatreSelectionPage from './pages/user/TheatreSelectionPage';
import UserDashboard from './pages/user/UserDashboard';
import UserProfilePage from './pages/user/UserProfilePage';
import UserSettingsPage from './pages/user/UserSettingsPage';

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'owner') return <Navigate to="/owner/dashboard" replace />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  return <Navigate to="/user/dashboard" replace />;
}

function AppShell() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <BookingProvider>
          <Navbar />
          <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            <Route path="/movies" element={<ProtectedRoute><MovieCatalogPage /></ProtectedRoute>} />
            <Route path="/movies/:movieId" element={<ProtectedRoute><MovieDetailsPage /></ProtectedRoute>} />

            <Route path="/booking/location" element={<ProtectedRoute allowRoles={['user']}><LocationSelectionPage /></ProtectedRoute>} />
            <Route path="/booking/theatre" element={<ProtectedRoute allowRoles={['user']}><TheatreSelectionPage /></ProtectedRoute>} />
            <Route path="/booking/screen" element={<ProtectedRoute allowRoles={['user']}><ScreenSelectionPage /></ProtectedRoute>} />
            <Route path="/booking/showtime" element={<ProtectedRoute allowRoles={['user']}><ShowtimeSelectionPage /></ProtectedRoute>} />
            <Route path="/booking/seats" element={<ProtectedRoute allowRoles={['user']}><SeatSelectionPage /></ProtectedRoute>} />
            <Route path="/booking/summary" element={<ProtectedRoute allowRoles={['user']}><BookingSummaryPage /></ProtectedRoute>} />
            <Route path="/booking/confirmation" element={<ProtectedRoute allowRoles={['user']}><BookingConfirmationPage /></ProtectedRoute>} />

            <Route path="/user/dashboard" element={<ProtectedRoute allowRoles={['user']}><UserDashboard /></ProtectedRoute>} />
            <Route path="/user/profile" element={<ProtectedRoute allowRoles={['user']}><UserProfilePage /></ProtectedRoute>} />
            <Route path="/user/settings" element={<ProtectedRoute allowRoles={['user']}><UserSettingsPage /></ProtectedRoute>} />
            <Route path="/user/bookings" element={<ProtectedRoute allowRoles={['user']}><BookingHistoryPage /></ProtectedRoute>} />

            <Route path="/owner/dashboard" element={<ProtectedRoute allowRoles={['owner']}><OwnerDashboard /></ProtectedRoute>} />
            <Route path="/owner/movies" element={<ProtectedRoute allowRoles={['owner']}><MovieFormPage /></ProtectedRoute>} />
            <Route path="/owner/shows" element={<ProtectedRoute allowRoles={['owner']}><ManageShowsPage /></ProtectedRoute>} />
            <Route path="/owner/bookings" element={<ProtectedRoute allowRoles={['owner']}><ViewBookingsPage /></ProtectedRoute>} />
            <Route path="/owner/screens" element={<ProtectedRoute allowRoles={['owner']}><ScreenManagementPage /></ProtectedRoute>} />
            <Route path="/owner/seat-layout" element={<ProtectedRoute allowRoles={['owner']}><SeatLayoutConfigurationPage /></ProtectedRoute>} />

            <Route path="/admin/dashboard" element={<ProtectedRoute allowRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute allowRoles={['admin']}><ManageUsersPage /></ProtectedRoute>} />
            <Route path="/admin/theatres" element={<ProtectedRoute allowRoles={['admin']}><ManageTheatresPage /></ProtectedRoute>} />
            <Route path="/admin/approvals" element={<ProtectedRoute allowRoles={['admin']}><ApproveRequestsPage /></ProtectedRoute>} />
            <Route path="/admin/reports" element={<ProtectedRoute allowRoles={['admin']}><ReportsPage /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BookingProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default AppShell;
