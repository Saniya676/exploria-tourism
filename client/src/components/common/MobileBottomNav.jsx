import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Briefcase, CloudSun, Users, Heart } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUI } from '../../context/UIContext';
import { useSaved } from '../../context/SavedContext';

export default function MobileBottomNav() {
  const location = useLocation();
  const { user } = useAuth();
  const { hasOverlayOpen } = useUI();
  const { savedCount } = useSaved();

  if (hasOverlayOpen) return null;

  const tripsPath = user ? (user.role === 'GUIDE' ? '/guide/bookings' : '/dashboard/bookings') : '/packages';

  const items = [
    { label: 'Home', to: '/', icon: Home, match: (p) => p === '/' },
    {
      label: 'Trips',
      to: tripsPath,
      icon: Briefcase,
      match: (p) => p.startsWith('/packages') || p.startsWith('/dashboard/bookings') || p.startsWith('/my-trips') || p.startsWith('/guide/bookings'),
    },
    { label: 'Weather', to: '/weather', icon: CloudSun, match: (p) => p.startsWith('/weather') },
    { label: 'Guides', to: '/guides', icon: Users, match: (p) => p.startsWith('/guides') },
    { label: 'Saved', to: '/saved', icon: Heart, badge: savedCount, match: (p) => p.startsWith('/saved') || p.startsWith('/favorites') },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-hairline shadow-[0_-4px_24px_-8px_rgba(22,48,43,0.12)] pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid grid-cols-5 h-16 px-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.match(location.pathname);
          return (
            <li key={item.label} className="flex">
              <Link
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[44px] rounded-xl text-[11px] font-medium transition-colors ${
                  active ? 'text-terracotta font-semibold' : 'text-stone-muted hover:text-pine'
                }`}
              >
                <span className="relative">
                  <Icon className={`w-5 h-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} aria-hidden="true" />
                  {item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-terracotta text-white text-[9px] font-bold flex items-center justify-center">
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  )}
                </span>
                <span className="leading-none">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
