import React, { useState, useEffect } from 'react';
import { formatINR } from '../../utils/currency';
import { adventureService, destinationService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { Flame, Plus, Trash2 } from 'lucide-react';

export default function ManageAdventures() {
  const [adventures, setAdventures] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [form, setForm] = useState({
    destination_id: 1,
    name: '',
    category: 'Trekking',
    description: '',
    duration: '1 Day',
    difficulty: 'Moderate',
    price: 99,
    best_time: 'Round the year',
    safety_info: 'Follow guide safety instructions.',
    required_equipment: 'Hiking boots, Water bottle',
    image_url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=800'
  });

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      setLoading(true);
      const [aRes, dRes] = await Promise.all([
        adventureService.getAll(),
        destinationService.getAll()
      ]);
      if (aRes.success) setAdventures(aRes.data);
      if (dRes.success) setDestinations(dRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await adventureService.create(form);
      showToast('Adventure created successfully', 'success');
      setModalOpen(false);
      await fetchData();
    } catch (err) {
      showToast(err.message || 'Create failed', 'error');
    }
  }

  async function handleDelete(id) {
    setPendingDeleteId(id);
  }

  async function confirmDelete() {
    if (!pendingDeleteId) return;
    try {
      await adventureService.delete(pendingDeleteId);
      showToast('Adventure deleted', 'info');
      await fetchData();
    } catch (err) {
      showToast(err.message || 'Delete failed', 'error');
    } finally {
      setPendingDeleteId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-ink">Manage Adventures & Activities</h1>
          <p className="text-xs text-stone-muted mt-1">Configure adventure activities linked to destinations.</p>
        </div>

        <button onClick={() => setModalOpen(true)} className="px-4 py-2.5 bg-terracotta hover:bg-terracotta-hover text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Add Adventure
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-ink/80">
          <thead className="bg-sand text-stone-muted uppercase font-bold text-[10px]">
            <tr>
              <th className="p-3">Adventure</th>
              <th className="p-3">Category</th>
              <th className="p-3">Difficulty</th>
              <th className="p-3">Price</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {adventures.map((a) => (
              <tr key={a.id} className="hover:bg-sand">
                <td className="p-3 font-semibold text-ink flex items-center gap-3">
                  <img src={a.image_url} alt={a.name} className="w-9 h-9 rounded-xl object-cover" />
                  <span>{a.name}</span>
                </td>
                <td className="p-3">{a.category}</td>
                <td className="p-3">{a.difficulty}</td>
                <td className="p-3 font-bold text-pine">{formatINR(a.price)}</td>
                <td className="p-3">
                  <button onClick={() => handleDelete(a.id)} className="p-1.5 bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-sand rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-sand backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-sand border border-hairline rounded-3xl max-w-lg w-full p-6 space-y-4 text-ink">
            <div className="flex items-center justify-between border-b border-hairline pb-3">
              <h3 className="font-bold text-base text-pine">Add New Adventure</h3>
              <button onClick={() => setModalOpen(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <input type="text" placeholder="Adventure Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full bg-sand border border-hairline p-2.5 rounded-xl text-ink" />
              <select value={form.destination_id} onChange={(e) => setForm({ ...form, destination_id: e.target.value })} className="w-full bg-sand border border-hairline p-2.5 rounded-xl text-ink">
                {destinations.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full bg-sand border border-hairline p-2.5 rounded-xl text-ink font-bold">
                <option value="Trekking">Trekking</option>
                <option value="Scuba Diving">Scuba Diving</option>
                <option value="Rafting">Rafting</option>
                <option value="Paragliding">Paragliding</option>
                <option value="Bungee Jumping">Bungee Jumping</option>
                <option value="Camping">Camping</option>
              </select>
              <textarea placeholder="Description" required rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full bg-sand border border-hairline p-2.5 rounded-xl text-ink" />
              <div className="grid grid-cols-2 gap-2">
                <input type="number" placeholder="Price ($)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="bg-sand border border-hairline p-2.5 rounded-xl text-ink" />
                <input type="text" placeholder="Duration" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className="bg-sand border border-hairline p-2.5 rounded-xl text-ink" />
              </div>
              <button type="submit" className="w-full py-3 bg-terracotta font-bold rounded-xl text-white">Create Adventure</button>
            </form>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(pendingDeleteId)}
        title="Delete this adventure?"
        message="This activity will be permanently removed from the catalog."
        cancelLabel="Keep It"
        confirmLabel="Yes, Delete"
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
