import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useUI } from '../../context/UIContext';
import { useSaved } from '../../context/SavedContext';
import NotificationBell from './NotificationBell';
import { Compass, Menu, X, LogOut, LayoutDashboard, Heart, Map, ArrowUpRight, Flame } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { registerOverlay } = useUI();
  const { savedCount } = useSaved();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );
  const dropdownRef = useRef(null);
  const mobileBtnRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e) => setIsDesktop(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const isHeroRoute = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
  }, [location.pathname]);

  // Hide mobile bottom bar while mobile slide-down menu is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    return registerOverlay();
  }, [mobileMenuOpen, registerOverlay]);

  // Close menus on Escape key and click outside
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        if (profileDropdownOpen) setProfileDropdownOpen(false);
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          mobileBtnRef.current?.focus();
        }
      }
    }
    function onClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [profileDropdownOpen, mobileMenuOpen]);

  // Calm, uncrowded top-level navigation
  const navLinks = [
    {
      name: 'Explore',
      path: '/packages',
      isActive: (p) => p.startsWith('/packages') || p.startsWith('/adventures') || p.startsWith('/destinations'),
    },
    {
      name: 'Weather',
      path: '/weather',
      isActive: (p) => p.startsWith('/weather'),
    },
    {
      name: 'Guides',
      path: '/guides',
      isActive: (p) => p.startsWith('/guides'),
    },
  ];

  if (user) {
    navLinks.push({
      name: 'My Bookings',
      path: user.role === 'ADMIN' ? '/admin/bookings' : user.role === 'GUIDE' ? '/guide/bookings' : '/dashboard/bookings',
      isActive: (p) => p.includes('bookings') || p.startsWith('/my-trips'),
    });
  }

  function handleLogout() {
    logout();
    setProfileDropdownOpen(false);
    navigate('/login');
  }

  function getDashboardLink() {
    if (!user) return '/login';
    if (user.role === 'ADMIN') return '/admin';
    if (user.role === 'GUIDE') return '/guide';
    return '/dashboard';
  }

  const useDarkChrome = isHeroRoute && !scrolled && !mobileMenuOpen;

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-300 ${
        useDarkChrome ? 'glass-nav-dark text-sand' : 'glass-nav-light text-ink'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[76px] gap-4">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0 min-h-[44px] pr-1">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:rotate-12 ${
                useDarkChrome ? 'bg-sand text-pine' : 'bg-pine text-sand'
              }`}
            >
              <Compass className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
            </div>
            <span className="font-serif text-[22px] font-semibold tracking-tight leading-none">
              Exploria
            </span>
          </Link>

          {/* Desktop Navigation — simple, spacious, uncrowded */}
          <nav className="hidden lg:flex items-center gap-2" aria-label="Main navigation">
            {navLinks.map((link) => {
              const active = link.isActive(location.pathname);
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  aria-current={active ? 'page' : undefined}
                  className={`relative px-4 py-2.5 min-h-[44px] inline-flex items-center text-[14px] font-medium rounded-full transition-colors ${
                    useDarkChrome
                      ? active
                        ? 'text-white font-semibold bg-sand/12'
                        : 'text-sand/85 hover:text-white hover:bg-sand/10'
                      : active
                      ? 'text-pine font-semibold bg-sage/80'
                      : 'text-stone-muted hover:text-pine hover:bg-sage/45'
                  }`}
                >
                  {link.name}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      className={`absolute left-4 right-4 bottom-1.5 h-[2px] rounded-full ${
                        useDarkChrome ? 'bg-terracotta' : 'bg-terracotta'
                      }`}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Account & Primary CTA */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {user ? (
              <div className="flex items-center gap-2.5">
                {isDesktop && <NotificationBell dark={useDarkChrome} />}
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={profileDropdownOpen}
                    onClick={() => setProfileDropdownOpen((o) => !o)}
                    className={`flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 min-h-[44px] rounded-full border transition ${
                      useDarkChrome
                        ? 'border-sand/25 bg-pine/55 hover:bg-pine/80 text-sand'
                        : 'border-hairline bg-white hover:border-pine/30 text-ink'
                    }`}
                  >
                    <img
                      src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`}
                      alt=""
                      className="w-7 h-7 rounded-full object-cover"
                    />
                    <span className="text-xs font-semibold max-w-[110px] truncate">{user.name}</span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        user.role === 'ADMIN'
                          ? 'bg-terracotta text-white'
                          : useDarkChrome
                          ? 'bg-sand/20 text-sand'
                          : 'bg-sage text-pine'
                      }`}
                    >
                      {user.role}
                    </span>
                  </button>

                  <AnimatePresence>
                    {profileDropdownOpen && (
                      <motion.div
                        role="menu"
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.16 }}
                        className="absolute right-0 mt-2.5 w-60 bg-white border border-hairline rounded-2xl shadow-elevated p-2 z-50 text-ink"
                      >
                        <div className="px-3 py-2 border-b border-hairline mb-1">
                          <p className="text-[11px] text-stone-muted">Signed in as</p>
                          <p className="text-xs font-semibold text-ink truncate">{user.email}</p>
                        </div>

                        <Link
                          role="menuitem"
                          to={getDashboardLink()}
                          className="flex items-center gap-2.5 px-3 min-h-[40px] text-xs font-semibold text-ink hover:bg-sage rounded-xl transition"
                        >
                          <LayoutDashboard className="w-4 h-4 text-pine" />
                          {user.role === 'ADMIN' ? 'Admin Dashboard' : user.role === 'GUIDE' ? 'Guide Dashboard' : 'My Dashboard'}
                        </Link>
                        <Link
                          role="menuitem"
                          to="/saved"
                          className="flex items-center justify-between gap-2 px-3 min-h-[40px] text-xs font-semibold text-ink hover:bg-sage rounded-xl transition"
                        >
                          <span className="inline-flex items-center gap-2.5">
                            <Heart className="w-4 h-4 text-terracotta" />
                            Saved Trips
                          </span>
                          {savedCount > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-terracotta text-white text-[10px] font-bold">
                              {savedCount}
                            </span>
                          )}
                        </Link>
                        <Link
                          role="menuitem"
                          to="/destinations"
                          className="flex items-center gap-2.5 px-3 min-h-[40px] text-xs font-medium text-stone-muted hover:text-pine hover:bg-sage rounded-xl transition"
                        >
                          <Map className="w-4 h-4 text-pine" />
                          All Destinations
                        </Link>
                        <Link
                          role="menuitem"
                          to="/adventures"
                          className="flex items-center gap-2.5 px-3 min-h-[40px] text-xs font-medium text-stone-muted hover:text-pine hover:bg-sage rounded-xl transition"
                        >
                          <Flame className="w-4 h-4 text-pine" />
                          All Adventures
                        </Link>

                        <button
                          role="menuitem"
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-3 min-h-[40px] text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-xl transition mt-1 border-t border-hairline pt-1"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                className={`px-4 min-h-[44px] inline-flex items-center text-[14px] font-medium rounded-full transition ${
                  useDarkChrome ? 'text-sand/90 hover:text-white hover:bg-sand/10' : 'text-stone-muted hover:text-pine hover:bg-sage/50'
                }`}
              >
                Login
              </Link>
            )}

            <Link
              to="/guides#match-form"
              className="px-5 min-h-[44px] rounded-full bg-terracotta hover:bg-terracotta-hover text-white text-[13px] font-semibold transition shadow-soft inline-flex items-center gap-1.5"
            >
              Match a Guide
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Mobile Controls */}
          <div className="lg:hidden flex items-center gap-2">
            {user && !isDesktop && <NotificationBell dark={useDarkChrome} />}
            <button
              ref={mobileBtnRef}
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl transition ${
                useDarkChrome ? 'text-sand hover:bg-sand/10' : 'text-pine hover:bg-sage'
              }`}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Slide-Down Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="lg:hidden overflow-hidden bg-sand border-t border-hairline text-ink shadow-elevated"
          >
            <div className="px-5 py-6 space-y-2">
              {navLinks.map((link) => {
                const active = link.isActive(location.pathname);
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center min-h-[48px] px-4 rounded-2xl text-[15px] font-medium transition ${
                      active ? 'bg-pine text-sand font-semibold' : 'text-ink hover:bg-sage'
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}

              <Link
                to="/destinations"
                className="flex items-center min-h-[46px] px-4 rounded-2xl text-sm font-medium text-stone-muted hover:text-pine hover:bg-sage"
              >
                Destinations
              </Link>
              <Link
                to="/adventures"
                className="flex items-center min-h-[46px] px-4 rounded-2xl text-sm font-medium text-stone-muted hover:text-pine hover:bg-sage"
              >
                Adventures
              </Link>

              <Link
                to="/guides#match-form"
                className="flex items-center justify-center gap-2 min-h-[48px] w-full mt-3 rounded-full bg-terracotta hover:bg-terracotta-hover text-white font-semibold text-sm transition"
              >
                Match a Guide
                <ArrowUpRight className="w-4 h-4" />
              </Link>

              <div className="pt-4 mt-4 border-t border-hairline space-y-2.5">
                {user ? (
                  <>
                    <div className="flex items-center justify-between px-2 py-1">
                      <span className="text-sm font-semibold text-ink">{user.name}</span>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-sage text-pine">
                        {user.role}
                      </span>
                    </div>
                    <Link
                      to={getDashboardLink()}
                      className="flex items-center justify-center min-h-[46px] w-full rounded-full bg-pine text-sand font-semibold text-sm"
                    >
                      Go to Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center justify-center min-h-[46px] w-full rounded-full border border-hairline text-rose-700 font-semibold text-sm"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      to="/login"
                      className="flex items-center justify-center min-h-[46px] rounded-full border border-hairline bg-white text-pine font-semibold text-sm"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      className="flex items-center justify-center min-h-[46px] rounded-full bg-pine text-sand font-semibold text-sm"
                    >
                      Create Account
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
