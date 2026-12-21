import React, { useState, useEffect } from 'react';
import { bookingService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import StatusPill from '../../components/common/StatusPill';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatBookingTotalINR } from '../../utils/currency';
import { BookmarkCheck, Calendar, Users, CheckCircle, XCircle } from 'lucide-react';

export default function MyTrips() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ALL');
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
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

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
      showToast(err.message || 'Failed to cancel', 'error');
    } finally {
      setCancelling(false);
      setPendingCancel(null);
    }
  }

  const filtered = bookings.filter((b) => {
    if (activeTab === 'CONFIRMED') return b.status === 'CONFIRMED';
    if (activeTab === 'COMPLETED') return b.status === 'COMPLETED';
    if (activeTab === 'CANCELLED') return b.status === 'CANCELLED';
    return true;
  });

  return (
    <div className="space-y-6">
      <Breadcrumbs
        backTo="/dashboard"
        backLabel="Dashboard"
        items={[
          { label: 'Home', to: '/' },
          { label: 'Account', to: '/dashboard' },
          { label: 'My Trips' },
        ]}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-ink">My Trips & Reservations</h1>
          <p className="text-xs text-stone-muted mt-1">Manage active, completed, and past tour bookings.</p>
        </div>

        {/* Tabs */}
        <div className="flex bg-sand p-1 rounded-2xl border border-hairline text-xs font-bold">
          {['ALL', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-xl transition ${activeTab === tab ? 'bg-terracotta text-white shadow-md' : 'text-stone-muted hover:text-sand'}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-40 bg-sand rounded-2xl animate-pulse" />
      ) : filtered.length === 0 ? (
        <div className="bg-sand p-8 rounded-3xl text-center border border-hairline text-xs text-stone-muted">
          No trips found under selected tab.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => (
            <div key={b.id} className="bg-sand p-6 rounded-3xl border border-hairline flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-pine">{b.booking_code}</span>
                  <StatusPill status={b.status} />
                </div>
                <h3 className="text-base font-semibold text-ink">{b.package_title}</h3>
                <p className="text-xs text-stone-muted flex items-center gap-3">
                  <span><Calendar className="w-3.5 h-3.5 inline mr-1 text-pine" />{b.travel_date}</span>
                  <span><Users className="w-3.5 h-3.5 inline mr-1 text-pine" />{b.travelers_count} Travelers</span>
                </p>
              </div>

              <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-hairline pt-3 md:pt-0">
                <div className="text-right">
                  <span className="text-[10px] text-stone-muted uppercase block font-bold">Total Paid</span>
                  <span className="text-xl font-bold text-pine">{formatBookingTotalINR(b.total_amount, b.travelers_count)}</span>
                </div>

                {b.status === 'CONFIRMED' && (
                  <button
                    type="button"
                    onClick={() => setPendingCancel(b)}
                    className="min-h-[40px] px-4 py-2 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white rounded-full text-xs font-semibold transition flex items-center gap-1.5 border border-rose-200"
                  >
                    <XCircle className="w-4 h-4" /> Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingCancel)}
        title="Cancel your trip?"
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
