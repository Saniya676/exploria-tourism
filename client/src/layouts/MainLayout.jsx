import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import ChatWidget from '../components/chat/ChatWidget';
import MobileBottomNav from '../components/common/MobileBottomNav';
import CompareBar from '../components/compare/CompareBar';
import CompareModal from '../components/compare/CompareModal';

export default function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-sand text-ink overflow-x-hidden pb-16 lg:pb-0">
      <Navbar />
      <main className="flex-1 w-full">
        <Outlet />
      </main>
      <CompareBar />
      <CompareModal />
      <ChatWidget />
      <MobileBottomNav />
      <Footer />
    </div>
  );
}
