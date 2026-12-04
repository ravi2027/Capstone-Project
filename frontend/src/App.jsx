import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import EventDetailsPage from "./pages/events/EventDetailsPage";
import EventFormPage from "./pages/events/EventFormPage";
import MyBookingsPage from "./pages/bookings/MyBookingsPage";
import OrganiserDashboardPage from "./pages/dashboard/OrganiserDashboardPage";
import AdminDashboardPage from "./pages/dashboard/AdminDashboardPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-slate-50">
          <Navbar />
          <main className="flex-1 flex flex-col">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/events/:id" element={<EventDetailsPage />} />

              <Route
                path="/my-bookings"
                element={
                  <ProtectedRoute>
                    <MyBookingsPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/organiser"
                element={
                  <ProtectedRoute allowedRoles={["EventOrganiser", "SuperAdmin"]}>
                    <OrganiserDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/organiser/events/new"
                element={
                  <ProtectedRoute allowedRoles={["EventOrganiser", "SuperAdmin"]}>
                    <EventFormPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/organiser/events/:id/edit"
                element={
                  <ProtectedRoute allowedRoles={["EventOrganiser", "SuperAdmin"]}>
                    <EventFormPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={["SuperAdmin"]}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <footer className="bg-slate-900 text-slate-400 py-6 border-t border-slate-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <span>
                <strong className="text-white">Festora</strong> — Campus Event Management System · XYZ Events Pvt Ltd
              </span>
              <span>ASP.NET Core 8 · EF Core · SQL Server · React + Vite</span>
            </div>
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
