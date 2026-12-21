import React, { useState, useEffect, useMemo } from 'react';
import { Search, Download, AlertCircle, X } from 'lucide-react';
import { bookingService, guideService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatBookingTotalINR, toINR } from '../../utils/currency';
import StatusPill from '../../components/common/StatusPill';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const STATUS_TABS = [
  { key: '', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'CANCELLED', label: 'Cancelled' },
  { key: 'COMPLETED', label: 'Completed' },
];

// Escape double quotes and neutralize spreadsheet formula injection (=, +, -, @, tab, CR)
function escapeCsvCell(value) {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

function getNumericBookingINR(totalBaseAmount, travelersCount) {
  const count = Math.max(1, Number(travelersCount) || 1);
  const unitBase = Number(totalBaseAmount || 0) / count;
  return toINR(unitBase) * count;
}

export default function ManageBookings() {
  const [allBookings, setAllBookings] = useState([]);
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeStatus, setActiveStatus] = useState('');
  const [conflictError, setConflictError] = useState('');
  const [pendingCancel, setPendingCancel] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      setLoading(true);
      const [bRes, gRes] = await Promise.all([
        bookingService.getAll(),
        guideService.getAll(),
      ]);
      if (bRes.success) setAllBookings(bRes.data);
      if (gRes.success) setGuides(gRes.data);
    } catch (err) {
      showToast(err.message || 'Could not load bookings', 'error');
    } finally {
      setLoading(false);
    }
  }

  const statusCounts = useMemo(() => {
    const counts = { '': allBookings.length, PENDING: 0, CONFIRMED: 0, CANCELLED: 0, COMPLETED: 0 };
    for (const b of allBookings) {
      if (counts[b.status] !== undefined) counts[b.status] += 1;
    }
    return counts;
  }, [allBookings]);

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allBookings.filter((b) => {
      const matchStatus = !activeStatus || b.status === activeStatus;
      const hay = `${b.booking_code} ${b.user_name} ${b.user_email} ${b.destination_name || ''} ${b.package_title || ''} ${b.guide_name || ''}`.toLowerCase();
      return matchStatus && (!q || hay.includes(q));
    });
  }, [allBookings, search, activeStatus]);

  async function updateBooking(id, payload) {
    setConflictError('');
    try {
      setActionLoading(true);
      const data = await bookingService.updateBooking(id, payload);
      if (!data.success) throw new Error(data.message || 'Update failed');
      showToast('Booking updated.', 'success');
      await fetchData();
    } catch (err) {
      const msg = err.message || 'Status update failed';
      setConflictError(msg);
      showToast(msg, 'error');
    } finally {
      setActionLoading(false);
    }
  }

  function handleStatusSelect(booking, nextStatus) {
    if (nextStatus === 'CANCELLED' && booking.status !== 'CANCELLED') {
      setPendingCancel(booking);
      return;
    }
    updateBooking(booking.id, { status: nextStatus });
  }

  async function confirmCancelBooking() {
    if (!pendingCancel) return;
    await updateBooking(pendingCancel.id, { status: 'CANCELLED' });
    setPendingCancel(null);
  }

  function handleExportCsv() {
    if (filteredBookings.length === 0) {
      showToast('No bookings to export right now.', 'info');
      return;
    }

    const headers = [
      'Booking ID',
      'Traveler',
      'Destination',
      'Travel Date',
      'Travelers',
      'Status',
      'Guide',
      'Amount (INR)',
    ];

    const rows = filteredBookings.map((b) => [
      escapeCsvCell(b.booking_code),
      escapeCsvCell(b.user_name),
      escapeCsvCell(b.destination_name || ''),
      escapeCsvCell(String(b.travel_date || '').slice(0, 10)),
      escapeCsvCell(b.travelers_count ?? 1),
      escapeCsvCell(b.status),
      escapeCsvCell(b.guide_name || 'Unassigned'),
      escapeCsvCell(getNumericBookingINR(b.total_amount, b.travelers_count)),
    ]);

    const csv = [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `exploria-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredBookings.length} booking(s) to CSV.`, 'success');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-hairline">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-terracotta">
            Admin Console
          </span>
          <h1 className="font-serif text-3xl font-semibold text-ink mt-1">Manage Bookings</h1>
          <p className="text-xs text-stone-muted mt-1">
            Filter reservations, assign guides safely without date clashes, and export spreadsheets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-muted absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search ID, traveler, place…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="min-h-[40px] bg-sand border border-hairline text-ink text-xs rounded-full pl-9 pr-3.5 py-2 focus:outline-none focus:border-pine w-52"
            />
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[40px] px-4 rounded-full bg-pine hover:bg-terracotta text-sand text-xs font-semibold inline-flex items-center gap-1.5 transition shrink-0"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </div>

      {/* One-Click Status Tabs with Live Counts */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter bookings by status">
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
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  active ? 'bg-sand/20 text-sand' : 'bg-white text-stone-muted'
                }`}
              >
                {statusCounts[tab.key] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Inline Conflict / Error Banner */}
      {conflictError && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-800 flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{conflictError}</span>
          </div>
          <button
            type="button"
            onClick={() => setConflictError('')}
            aria-label="Dismiss error"
            className="p-1 rounded-lg hover:bg-rose-100 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="border border-hairline rounded-2xl overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[900px]">
            <thead className="bg-sand border-b border-hairline text-stone-muted uppercase font-bold text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">Booking ID</th>
                <th className="px-4 py-3">Traveler</th>
                <th className="px-4 py-3">Destination</th>
                <th className="px-4 py-3">Travel Date</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Assigned Guide</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-stone-muted">
                    Loading bookings…
                  </td>
                </tr>
              ) : filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-stone-muted">
                    No bookings match this filter.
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
                      <p className="text-[11px] text-stone-muted max-w-[160px] truncate">{b.package_title}</p>
                    </td>
                    <td className="px-4 py-3.5 text-ink whitespace-nowrap">
                      {String(b.travel_date || '').slice(0, 10)}
                      <span className="block text-[11px] text-stone-muted">{b.travelers_count} traveler(s)</span>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-pine whitespace-nowrap">
                      {formatBookingTotalINR(b.total_amount, b.travelers_count)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col items-start gap-1.5">
                        <StatusPill status={b.status} />
                        <select
                          aria-label={`Change status for ${b.booking_code}`}
                          value={b.status}
                          disabled={actionLoading}
                          onChange={(e) => handleStatusSelect(b, e.target.value)}
                          className="rounded-lg border border-hairline bg-sand px-2 py-1 text-[11px] font-medium text-ink cursor-pointer focus:outline-none focus:border-pine"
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
                        aria-label={`Assign guide for ${b.booking_code}`}
                        value={b.guide_id || ''}
                        disabled={actionLoading}
                        onChange={(e) => updateBooking(b.id, { guide_id: e.target.value })}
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

      <ConfirmDialog
        open={Boolean(pendingCancel)}
        title="Cancel this booking?"
        message={
          pendingCancel
            ? `This will mark ${pendingCancel.booking_code} (${pendingCancel.user_name}) as cancelled. You can confirm it again later if needed.`
            : ''
        }
        cancelLabel="Keep It"
        confirmLabel="Yes, Cancel"
        loading={actionLoading}
        onCancel={() => setPendingCancel(null)}
        onConfirm={confirmCancelBooking}
      />
    </div>
  );
}
