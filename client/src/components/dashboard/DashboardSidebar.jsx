import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  User,
  MessageSquare,
  BookmarkCheck,
  Heart,
  Users,
  Compass,
  Package,
  Flame,
  HelpCircle,
  Star,
  BarChart3,
  CalendarCheck,
  Calendar,
  ShieldCheck,
} from 'lucide-react';

export default function DashboardSidebar() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const userLinks = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'My Bookings', path: '/dashboard/bookings', icon: BookmarkCheck },
    { name: 'My Inquiries', path: '/dashboard/inquiries', icon: MessageSquare },
    { name: 'Saved Journeys', path: '/favorites', icon: Heart },
    { name: 'My Profile', path: '/dashboard/profile', icon: User },
  ];

  const guideLinks = [
    { name: 'Guide Overview', path: '/guide', icon: LayoutDashboard },
    { name: 'Traveler Requests', path: '/guide/requests', icon: MessageSquare },
    { name: 'Assigned Bookings', path: '/guide/bookings', icon: BookmarkCheck },
    { name: 'Availability', path: '/guide/availability', icon: Calendar },
    { name: 'Guide Profile', path: '/guide/profile', icon: User },
  ];

  const adminLinks = [
    { name: 'Overview', path: '/admin', icon: LayoutDashboard },
    { name: 'Bookings', path: '/admin/bookings', icon: CalendarCheck },
    { name: 'Inquiries', path: '/admin/inquiries', icon: HelpCircle },
    { name: 'Guides', path: '/admin/guides', icon: ShieldCheck },
    { name: 'Users', path: '/admin/users', icon: Users },
    { name: 'Destinations', path: '/admin/destinations', icon: Compass },
    { name: 'Adventures', path: '/admin/adventures', icon: Flame },
    { name: 'Packages', path: '/admin/packages', icon: Package },
    { name: 'Reviews', path: '/admin/reviews', icon: Star },
    { name: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
  ];

  const links = user.role === 'ADMIN' ? adminLinks : user.role === 'GUIDE' ? guideLinks : userLinks;

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-pine text-sand rounded-[24px] p-5 shadow-soft space-y-6 h-fit">
      <div className="flex items-center gap-3 pb-5 border-b border-sand/15">
        <img
          src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`}
          alt={user.name}
          className="w-11 h-11 rounded-2xl object-cover border border-sand/25"
        />
        <div className="min-w-0 flex-1">
          <h4 className="font-sans font-semibold text-sand text-sm truncate">{user.name}</h4>
          <span
            className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              user.role === 'ADMIN' ? 'bg-terracotta text-white' : 'bg-sand/15 text-sand'
            }`}
          >
            {user.role}
          </span>
        </div>
      </div>

      <nav className="space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-colors ${
                isActive
                  ? 'bg-sand text-pine font-semibold'
                  : 'text-sand/75 hover:text-sand hover:bg-sand/10'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{link.name}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
