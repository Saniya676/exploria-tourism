import React, { useState, useEffect } from 'react';
import { reviewService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { Star, Trash2 } from 'lucide-react';

export default function ManageReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    fetchReviews();
  }, []);

  async function fetchReviews() {
    try {
      setLoading(true);
      const res = await reviewService.getReviews();
      if (res.success) setReviews(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDeleteId) return;
    try {
      await reviewService.delete(pendingDeleteId);
      showToast('Review deleted', 'info');
      await fetchReviews();
    } catch (err) {
      showToast(err.message || 'Delete failed', 'error');
    } finally {
      setPendingDeleteId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-semibold text-ink">Moderate User Reviews</h1>
        <p className="text-xs text-stone-muted mt-1">Audit customer feedback ratings and moderate inappropriate comments.</p>
      </div>

      <div className="space-y-4">
        {reviews.map((r) => (
          <div key={r.id} className="bg-sand p-5 rounded-3xl border border-hairline flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <img src={r.user_avatar} alt={r.user_name} className="w-7 h-7 rounded-full object-cover" />
                <span className="font-bold text-xs text-ink">{r.user_name}</span>
                <span className="text-[10px] text-terracotta font-bold flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400" /> {r.rating} / 5
                </span>
              </div>
              <p className="text-xs text-ink/80 italic pt-1">"{r.comment}"</p>
              <p className="text-[10px] text-stone-muted">Target: {r.package_title || 'General'}</p>
            </div>

            <button type="button" onClick={() => setPendingDeleteId(r.id)} aria-label="Delete review" className="min-w-[38px] min-h-[38px] flex items-center justify-center bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white rounded-xl border border-rose-200 transition">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDeleteId)}
        title="Delete this review?"
        message="This review will be permanently removed."
        cancelLabel="Keep It"
        confirmLabel="Yes, Delete"
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
