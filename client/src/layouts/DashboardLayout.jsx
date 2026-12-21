import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import DashboardSidebar from '../components/dashboard/DashboardSidebar';
import ChatWidget from '../components/chat/ChatWidget';
import MobileBottomNav from '../components/common/MobileBottomNav';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout({ allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sand text-pine">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 border-2 border-pine border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-stone-muted font-semibold tracking-wide">Loading your account…</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-sand text-ink overflow-x-hidden pb-16 lg:pb-0">
      <Navbar />
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          <DashboardSidebar />
          <main className="flex-1 min-w-0 bg-white border border-hairline rounded-[24px] p-5 sm:p-8 shadow-soft">
            <Outlet />
          </main>
        </div>
      </div>
      <ChatWidget />
      <MobileBottomNav />
      <Footer />
    </div>
  );
}
