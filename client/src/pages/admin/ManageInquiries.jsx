import React, { useState, useEffect, useMemo } from 'react';
import { Search, Trash2 } from 'lucide-react';
import { inquiryService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusPill from '../../components/common/StatusPill';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const INQUIRY_TABS = [
  { key: '', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'IN_PROGRESS', label: 'Reviewing' },
  { key: 'RESOLVED', label: 'Resolved' },
  { key: 'CLOSED', label: 'Closed' },
];

export default function ManageInquiries() {
  const [allInquiries, setAllInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    fetchInquiries();
  }, []);

  async function fetchInquiries() {
    try {
      setLoading(true);
      const res = await inquiryService.getAll();
      if (res.success) setAllInquiries(res.data);
    } catch (err) {
      showToast(err.message || 'Could not load inquiries', 'error');
    } finally {
      setLoading(false);
    }
  }

  const statusCounts = useMemo(() => {
    const counts = { '': allInquiries.length, PENDING: 0, IN_PROGRESS: 0, RESOLVED: 0, CLOSED: 0 };
    for (const inq of allInquiries) {
      if (counts[inq.status] !== undefined) counts[inq.status] += 1;
    }
    return counts;
  }, [allInquiries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allInquiries.filter((inq) => {
      const matchStatus = !status || inq.status === status;
      const hay = `${inq.reference_id} ${inq.name} ${inq.email} ${inq.subject}`.toLowerCase();
      return matchStatus && (!q || hay.includes(q));
    });
  }, [allInquiries, search, status]);

  async function handleStatusChange(id, newStatus) {
    try {
      const res = await inquiryService.updateStatus(id, newStatus);
      if (res.success) {
        showToast('Inquiry status updated.', 'success');
        await fetchInquiries();
      }
    } catch (err) {
      showToast(err.message || 'Status update failed', 'error');
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    try {
      setDeleting(true);
      await inquiryService.delete(pendingDelete.id);
      showToast('Inquiry deleted.', 'info');
      await fetchInquiries();
    } catch (err) {
      showToast(err.message || 'Delete failed', 'error');
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-hairline">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-terracotta">
            Admin Console
          </span>
          <h1 className="font-serif text-3xl font-semibold text-ink mt-1">Manage Inquiries</h1>
          <p className="text-xs text-stone-muted mt-1">
            Review traveler tracking codes, update status, or remove resolved entries safely.
          </p>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-stone-muted absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search REF ID, name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="min-h-[40px] bg-sand border border-hairline text-ink text-xs rounded-full pl-9 pr-3.5 py-2 focus:outline-none focus:border-pine w-56"
          />
        </div>
      </div>

      {/* One-Click Tabs with Counts */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter inquiries by status">
        {INQUIRY_TABS.map((tab) => {
          const active = status === tab.key;
          return (
            <button
              key={tab.key || 'ALL'}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStatus(tab.key)}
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

      <div className="border border-hairline rounded-2xl overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[740px]">
            <thead className="bg-sand border-b border-hairline text-stone-muted uppercase font-bold text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">Reference ID</th>
                <th className="px-4 py-3">Traveler</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-stone-muted">
                    Loading inquiries…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-stone-muted">
                    No inquiries match this filter.
                  </td>
                </tr>
              ) : (
                filtered.map((inq) => (
                  <tr key={inq.id} className="hover:bg-sand/50 transition">
                    <td className="px-4 py-3.5 font-mono font-bold text-pine whitespace-nowrap">
                      {inq.reference_id}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-ink">{inq.name}</div>
                      <div className="text-[11px] text-stone-muted">{inq.email}</div>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-ink max-w-[240px]">{inq.subject}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col items-start gap-1.5">
                        <StatusPill status={inq.status} />
                        <select
                          aria-label={`Status for ${inq.reference_id}`}
                          value={inq.status}
                          onChange={(e) => handleStatusChange(inq.id, e.target.value)}
                          className="rounded-lg border border-hairline bg-sand px-2 py-1 text-[11px] font-medium text-ink cursor-pointer"
                        >
                          <option value="PENDING">Pending</option>
                          <option value="IN_PROGRESS">Reviewing</option>
                          <option value="RESOLVED">Resolved</option>
                          <option value="CLOSED">Closed</option>
                        </select>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        aria-label={`Delete inquiry ${inq.reference_id}`}
                        onClick={() => setPendingDelete(inq)}
                        className="min-w-[38px] min-h-[38px] rounded-full bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white inline-flex items-center justify-center border border-rose-200 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this inquiry?"
        message={
          pendingDelete
            ? `This will permanently delete ${pendingDelete.reference_id} (${pendingDelete.name}). This action cannot be undone.`
            : ''
        }
        cancelLabel="Keep It"
        confirmLabel="Yes, Delete"
        loading={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
