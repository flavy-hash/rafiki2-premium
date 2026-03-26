import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import HomePage     from './pages/public/HomePage';
import ProfilePage  from './pages/public/ProfilePage';

import Login      from './pages/auth/Login';
import Register   from './pages/auth/Register';
import AdminLogin from './pages/auth/AdminLogin';

import UserDashboard   from './pages/user/Dashboard';
import UserProfileEdit from './pages/user/ProfileEdit';
import UserMedia       from './pages/user/Media';
import UserPayment     from './pages/user/Payment';

import AdminDashboard  from './pages/admin/Dashboard';
import AdminProfiles   from './pages/admin/Profiles';
import AdminProfileView from './pages/admin/ProfileView';
import AdminPayments   from './pages/admin/Payments';
import AdminPackages   from './pages/admin/Packages';
import AdminLocations  from './pages/admin/Locations';

const UserRoute  = ({ children }) => { const { isUser,  loading } = useAuth(); if (loading) return <Splash/>; return isUser  ? children : <Navigate to="/login"/>; };
const AdminRoute = ({ children }) => { const { isAdmin, loading } = useAuth(); if (loading) return <Splash/>; return isAdmin ? children : <Navigate to="/admin/login"/>; };

const Splash = () => (
  <div className="min-h-screen flex items-center justify-center bg-r-black">
    <span className="font-display text-r-red text-5xl tracking-widest animate-pulse">RAFIKI</span>
  </div>
);

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ style:{ background:'#1A1A1A', color:'#F0F0F0', border:'1px solid #C62828' } }}/>
        <Routes>
          {/* Public */}
          <Route path="/"           element={<HomePage/>}/>
          <Route path="/profile/:id" element={<ProfilePage/>}/>
          {/* Auth */}
          <Route path="/login"       element={<Login/>}/>
          <Route path="/register"    element={<Register/>}/>
          <Route path="/admin/login" element={<AdminLogin/>}/>
          {/* User */}
          <Route path="/dashboard"    element={<UserRoute><UserDashboard/></UserRoute>}/>
          <Route path="/edit-profile" element={<UserRoute><UserProfileEdit/></UserRoute>}/>
          <Route path="/media"        element={<UserRoute><UserMedia/></UserRoute>}/>
          <Route path="/payment"      element={<UserRoute><UserPayment/></UserRoute>}/>
          {/* Admin */}
          <Route path="/admin"                element={<AdminRoute><AdminDashboard/></AdminRoute>}/>
          <Route path="/admin/profiles"       element={<AdminRoute><AdminProfiles/></AdminRoute>}/>
          <Route path="/admin/profiles/:id"   element={<AdminRoute><AdminProfileView/></AdminRoute>}/>
          <Route path="/admin/payments"       element={<AdminRoute><AdminPayments/></AdminRoute>}/>
          <Route path="/admin/packages"       element={<AdminRoute><AdminPackages/></AdminRoute>}/>
          <Route path="/admin/locations"      element={<AdminRoute><AdminLocations/></AdminRoute>}/>
          <Route path="*" element={<Navigate to="/"/>}/>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}