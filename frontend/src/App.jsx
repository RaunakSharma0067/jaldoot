import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import Landing    from './pages/Landing';
import Login      from './pages/Login';
import Register   from './pages/Register';
import CustomerDashboard from './pages/CustomerDashboard';
import BookWater  from './pages/BookWater';
import MyBookings from './pages/MyBookings';
import VendorDashboard   from './pages/VendorDashboard';
import VendorOrders      from './pages/VendorOrders';
import Navbar     from './components/Navbar';

const ProtectedRoute = ({ children, role }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <Navbar />
        <Routes>
          <Route path="/"          element={<Landing />} />
          <Route path="/login"     element={<Login />} />
          <Route path="/register"  element={<Register />} />

          {/* Customer routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute role="customer"><CustomerDashboard /></ProtectedRoute>
          } />
          <Route path="/book" element={
            <ProtectedRoute role="customer"><BookWater /></ProtectedRoute>
          } />
          <Route path="/my-bookings" element={
            <ProtectedRoute role="customer"><MyBookings /></ProtectedRoute>
          } />

          {/* Vendor routes */}
          <Route path="/vendor/dashboard" element={
            <ProtectedRoute role="vendor"><VendorDashboard /></ProtectedRoute>
          } />
          <Route path="/vendor/orders" element={
            <ProtectedRoute role="vendor"><VendorOrders /></ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
