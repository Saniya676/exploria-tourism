import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Users, MapPin, XCircle, Compass, ArrowUpRight } from 'lucide-react';
import { bookingService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import StatusPill from '../../components/common/StatusPill';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatBookingTotalINR } from '../../utils/currency';

const STATUS_TABS = [
  { key: '', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'CANCELLED', label: 'Cancelled' },
  { key: 'COMPLETED', label: 'Completed' },
];

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeStatus, setActiveStatus] = useState('');
  const [pendingCancel, setPendingCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    fetchBookings();
  }, []);

  async function fetchBookings() {
    try {
      setLoading(true);
      const res = await bookingService.getMy();
      if (res.success) setBookings(res.data);
    } catch (err) {
      showToast(err.message || 'Could not load bookings', 'error');
    } finally {
      setLoading(false);
    }
  }

  const statusCounts = useMemo(() => {
    const counts = { '': bookings.length, PENDING: 0, CONFIRMED: 0, CANCELLED: 0, COMPLETED: 0 };
    for (const b of bookings) {
      if (counts[b.status] !== undefined) counts[b.status] += 1;
    }
    return counts;
  }, [bookings]);

  const filteredBookings = useMemo(
    () => bookings.filter((b) => !activeStatus || b.status === activeStatus),
    [bookings, activeStatus]
  );

  async function confirmCancel() {
    if (!pendingCancel) return;
    try {
      setCancelling(true);
      const res = await bookingService.cancel(pendingCancel.id);
      if (res.success) {
        showToast('Booking cancelled.', 'info');
        await fetchBookings();
      }
    } catch (err) {
      showToast(err.message || 'Failed to cancel booking', 'error');
    } finally {
      setCancelling(false);
      setPendingCancel(null);
    }
  }

  return (
    <div className="space-y-6">
      <Breadcrumbs
        backTo="/dashboard"
        backLabel="Dashboard"
        items={[
          { label: 'Home', to: '/' },
          { label: 'Account', to: '/dashboard' },
          { label: 'My Bookings' },
        ]}
      />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-hairline">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-terracotta">
            Traveler Portal
          </span>
          <h1 className="font-serif text-3xl font-semibold text-ink mt-1">My Bookings</h1>
          <p className="text-xs text-stone-muted mt-1">
            Track reservations, assigned guides, and booking confirmation codes.
          </p>
        </div>

        <Link
          to="/packages"
          className="min-h-[42px] px-4 py-2 rounded-full bg-pine hover:bg-terracotta text-sand text-xs font-semibold inline-flex items-center gap-1.5 w-fit transition"
        >
          Browse Journeys <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Status Filter Tabs with Counts */}
      {!loading && bookings.length > 0 && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter your bookings by status">
          {STATUS_TABS.map((tab) => {
            const active = activeStatus === tab.key;
            return (
              <button
                key={tab.key || 'ALL'}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveStatus(tab.key)}
                className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-2 transition border ${
                  active
                    ? 'bg-pine text-sand border-pine shadow-soft'
                    : 'bg-sand text-pine border-hairline hover:bg-sage'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${active ? 'bg-sand/20 text-sand' : 'bg-white text-stone-muted'}`}>
                  {statusCounts[tab.key] ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-32 bg-sand border border-hairline rounded-[20px] animate-pulse" />
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="bg-sand border border-hairline rounded-[24px] p-12 text-center space-y-3">
          <Compass className="w-8 h-8 text-pine/50 mx-auto" />
          <h3 className="font-serif text-xl font-semibold text-ink">
            {bookings.length === 0 ? 'No reservations yet' : 'No bookings in this tab'}
          </h3>
          <p className="text-xs text-stone-muted">
            {bookings.length === 0
              ? 'Explore curated itineraries and reserve your next trip.'
              : 'Try picking another status tab above.'}
          </p>
          {bookings.length === 0 ? (
            <Link
              to="/packages"
              className="min-h-[42px] inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-terracotta text-white text-xs font-semibold mt-2"
            >
              Explore Packages
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setActiveStatus('')}
              className="text-xs font-semibold text-terracotta underline"
            >
              Show All Bookings
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((b) => (
            <article
              key={b.id}
              className="bg-sand/70 border border-hairline rounded-[20px] p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
            >
              <div className="flex items-start gap-4 min-w-0">
                {b.cover_image && (
                  <img
                    src={b.cover_image}
                    alt={b.package_title}
                    className="hidden sm:block w-24 h-24 rounded-2xl object-cover shrink-0 border border-hairline"
                  />
                )}
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-pine">{b.booking_code}</span>
                    <StatusPill status={b.status} />
                  </div>

                  <h3 className="font-serif text-lg font-semibold text-ink leading-snug">
                    {b.package_title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-muted">
                    {b.destination_name && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-pine" /> {b.destination_name}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-pine" /> {String(b.travel_date || '').slice(0, 10)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-pine" /> {b.travelers_count} Travelers
                    </span>
                    {b.guide_name && (
                      <span className="text-pine font-medium">Guide: {b.guide_name}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-hairline pt-3 md:pt-0 shrink-0">
                <div className="text-left md:text-right">
                  <span className="text-[11px] text-stone-muted block">Total</span>
                  <span className="text-xl font-bold text-pine">
                    {formatBookingTotalINR(b.total_amount, b.travelers_count)}
                  </span>
                </div>

                {b.status !== 'CANCELLED' && b.status !== 'COMPLETED' && (
                  <button
                    type="button"
                    onClick={() => setPendingCancel(b)}
                    className="min-h-[42px] px-4 py-2 rounded-full border border-rose-200 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white text-xs font-semibold transition inline-flex items-center gap-1.5"
                  >
                    <XCircle className="w-4 h-4" />
                    Cancel
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingCancel)}
        title="Cancel your booking?"
        message={
          pendingCancel
            ? `Are you sure you want to cancel "${pendingCancel.package_title}" (${pendingCancel.booking_code})?`
            : ''
        }
        cancelLabel="Keep It"
        confirmLabel="Yes, Cancel"
        loading={cancelling}
        onCancel={() => setPendingCancel(null)}
        onConfirm={confirmCancel}
      />
    </div>
  );
}
