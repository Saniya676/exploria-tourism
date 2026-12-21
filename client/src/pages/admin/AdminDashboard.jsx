import React, { useState, useEffect, useMemo } from 'react';
import {
  BookmarkCheck,
  HelpCircle,
  ShieldCheck,
  MapPin,
  Search,
  RefreshCw,
  AlertCircle,
  X,
} from 'lucide-react';
import { adminService, bookingService, guideService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatINR } from '../../utils/currency';
import StatusPill from '../../components/common/StatusPill';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const STATUS_TABS = [
  { key: '', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'CANCELLED', label: 'Cancelled' },
  { key: 'COMPLETED', label: 'Completed' },
];

export default function AdminDashboard() {
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [conflictError, setConflictError] = useState('');
  const [pendingCancel, setPendingCancel] = useState(null);

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    try {
      setLoading(true);
      const [sRes, bRes, gRes] = await Promise.all([
        adminService.getStats(),
        bookingService.getAll(),
        guideService.getAll(),
      ]);
      if (sRes.success) setStats(sRes.data);
      if (bRes.success) setBookings(bRes.data);
      if (gRes.success) setGuides(gRes.data);
    } catch (err) {
      showToast(err.message || 'Failed to load admin overview', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateBooking(id, payload) {
    setConflictError('');
    try {
      setActionLoading(true);
      const data = await bookingService.updateBooking(id, payload);
      if (!data.success) throw new Error(data.message || 'Update failed');
      showToast('Booking updated.', 'success');
      await loadAll();
    } catch (err) {
      const msg = err.message || 'Update failed';
      setConflictError(msg);
      showToast(msg, 'error');
    } finally {
      setActionLoading(false);
    }
  }

  const statusCounts = useMemo(() => {
    const counts = { '': bookings.length, PENDING: 0, CONFIRMED: 0, CANCELLED: 0, COMPLETED: 0 };
    for (const b of bookings) {
      if (counts[b.status] !== undefined) counts[b.status] += 1;
    }
    return counts;
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchStatus = !statusFilter || b.status === statusFilter;
      const hay = `${b.booking_code} ${b.user_name} ${b.user_email} ${b.destination_name} ${b.package_title} ${b.guide_name || ''}`.toLowerCase();
      return matchStatus && (!q || hay.includes(q));
    });
  }, [bookings, search, statusFilter]);

  const s = stats?.summary || {};
  const topDestination = stats?.popularDestinations?.[0]?.name || 'Manali';

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-sand border border-hairline rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="h-72 bg-sand border border-hairline rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-hairline">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-terracotta">
            Admin Console
          </span>
          <h1 className="font-serif text-3xl font-semibold text-ink mt-1">
            Operations Dashboard
          </h1>
          <p className="text-xs text-stone-muted mt-1">
            Live metrics, booking management, and safe guide assignments.
          </p>
        </div>

        <button
          type="button"
          onClick={loadAll}
          className="min-h-[40px] px-4 py-2 rounded-full border border-hairline bg-sand hover:bg-sage text-pine text-xs font-semibold inline-flex items-center gap-1.5 w-fit transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      {/* KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-sand border border-hairline rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-muted">
            <span>Total Bookings</span>
            <BookmarkCheck className="w-4 h-4 text-pine" />
          </div>
          <p className="font-sans text-3xl font-bold text-pine">{s.totalBookings ?? 0}</p>
          <p className="text-[11px] text-stone-muted">
            Revenue: <strong className="text-ink">{formatINR(s.totalRevenue || 0)}</strong>
          </p>
        </div>

        <div className="bg-sand border border-hairline rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-muted">
            <span>Pending Inquiries</span>
            <HelpCircle className="w-4 h-4 text-terracotta" />
          </div>
          <p className="font-sans text-3xl font-bold text-pine">{s.pendingInquiries ?? 0}</p>
          <p className="text-[11px] text-stone-muted">Awaiting guide response</p>
        </div>

        <div className="bg-sand border border-hairline rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-muted">
            <span>Active Guides</span>
            <ShieldCheck className="w-4 h-4 text-pine" />
          </div>
          <p className="font-sans text-3xl font-bold text-pine">{s.totalGuides ?? 0}</p>
          <p className="text-[11px] text-stone-muted">{s.totalUsers ?? 0} total users</p>
        </div>

        <div className="bg-pine text-sand border border-pine rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-sand/70">
            <span>Top Destination</span>
            <MapPin className="w-4 h-4 text-terracotta" />
          </div>
          <p className="font-serif text-2xl font-semibold text-sand truncate">{topDestination}</p>
          <p className="text-[11px] text-sand/70">{s.totalPackages ?? 0} active packages</p>
        </div>
      </div>

      {/* Reservations Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-serif text-xl font-semibold text-ink">
            Reservations & Guide Assignment
          </h2>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-muted absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, traveler, region…"
              className="min-h-[40px] bg-sand border border-hairline rounded-full pl-9 pr-3.5 py-2 text-xs text-ink focus:outline-none focus:border-pine w-60"
            />
          </div>
        </div>

        {/* One-Click Status Filter Tabs */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter reservations by status">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key || 'ALL'}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.key)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-2 transition border ${
                  active
                    ? 'bg-pine text-sand border-pine'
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

        {conflictError && (
          <div role="alert" className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-800 flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{conflictError}</span>
            </div>
            <button type="button" onClick={() => setConflictError('')} aria-label="Dismiss error" className="p-1 rounded-lg hover:bg-rose-100">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="border border-hairline rounded-2xl overflow-hidden bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[820px]">
              <thead className="bg-sand border-b border-hairline text-stone-muted uppercase text-[10px] tracking-wider font-bold">
                <tr>
                  <th className="px-4 py-3">Booking ID</th>
                  <th className="px-4 py-3">Traveler</th>
                  <th className="px-4 py-3">Destination</th>
                  <th className="px-4 py-3">Travel Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Assigned Guide</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-stone-muted">
                      No bookings match your current filter.
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-sand/50 transition">
                      <td className="px-4 py-3.5 font-mono font-bold text-pine whitespace-nowrap">
                        {b.booking_code}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-ink">{b.user_name}</p>
                        <p className="text-[11px] text-stone-muted">{b.user_email}</p>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-ink">
                        <p>{b.destination_name}</p>
                        <p className="text-[11px] text-stone-muted max-w-[160px] truncate">{b.activity_name || b.package_title}</p>
                      </td>
                      <td className="px-4 py-3.5 text-ink whitespace-nowrap">
                        {String(b.travel_date || '').slice(0, 10)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col items-start gap-1.5">
                          <StatusPill status={b.status} />
                          <select
                            aria-label={`Status for ${b.booking_code}`}
                            value={b.status}
                            disabled={actionLoading}
                            onChange={(e) => {
                              const next = e.target.value;
                              if (next === 'CANCELLED' && b.status !== 'CANCELLED') {
                                setPendingCancel(b);
                              } else {
                                handleUpdateBooking(b.id, { status: next });
                              }
                            }}
                            className="rounded-lg border border-hairline bg-sand px-2 py-1 text-[11px] font-medium text-ink cursor-pointer"
                          >
                            <option value="PENDING">Pending</option>
                            <option value="CONFIRMED">Confirmed</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="CANCELLED">Cancelled</option>
                          </select>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          aria-label={`Assigned guide for ${b.booking_code}`}
                          value={b.guide_id || ''}
                          disabled={actionLoading}
                          onChange={(e) => handleUpdateBooking(b.id, { guide_id: e.target.value })}
                          className="min-h-[36px] rounded-xl border border-hairline bg-sand px-2.5 py-1.5 text-[11px] font-medium text-ink focus:outline-none focus:border-pine"
                        >
                          <option value="">Unassigned</option>
                          {guides.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.name}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingCancel)}
        title="Cancel this booking?"
        message={
          pendingCancel
            ? `Are you sure you want to cancel ${pendingCancel.booking_code} for ${pendingCancel.user_name}?`
            : ''
        }
        cancelLabel="Keep It"
        confirmLabel="Yes, Cancel"
        loading={actionLoading}
        onCancel={() => setPendingCancel(null)}
        onConfirm={async () => {
          if (!pendingCancel) return;
          await handleUpdateBooking(pendingCancel.id, { status: 'CANCELLED' });
          setPendingCancel(null);
        }}
      />
    </div>
  );
}
