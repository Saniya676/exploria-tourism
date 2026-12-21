import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { Users, Search, Trash2, Shield } from 'lucide-react';

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    fetchUsers();
  }, [search]);

  async function fetchUsers() {
    try {
      setLoading(true);
      const res = await adminService.getUsers({ search });
      if (res.success) setUsers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleRoleChange(id, role) {
    try {
      const res = await adminService.updateUserRole(id, role);
      if (res.success) {
        showToast(`User role updated to ${role}`, 'success');
        await fetchUsers();
      }
    } catch (err) {
      showToast(err.message || 'Role update failed', 'error');
    }
  }

  async function confirmDelete() {
    if (!pendingDeleteId) return;
    try {
      const res = await adminService.deleteUser(pendingDeleteId);
      if (res.success) {
        showToast('User deleted', 'info');
        await fetchUsers();
      }
    } catch (err) {
      showToast(err.message || 'Delete failed', 'error');
    } finally {
      setPendingDeleteId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-ink">Manage System Users</h1>
          <p className="text-xs text-stone-muted mt-1">View user accounts, adjust authorization roles, and deactivate accounts.</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-stone-muted absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-sand border border-hairline text-ink text-xs rounded-xl pl-10 pr-3 py-2.5"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-ink/80">
          <thead className="bg-sand text-stone-muted uppercase font-bold text-[10px]">
            <tr>
              <th className="p-3">User</th>
              <th className="p-3">Contact</th>
              <th className="p-3">Role</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-sand transition">
                <td className="p-3 flex items-center gap-3">
                  <img src={u.avatar} alt={u.name} className="w-8 h-8 rounded-full object-cover" />
                  <span className="font-semibold text-ink">{u.name}</span>
                </td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">
                  <select
                    value={u.role}
                    onChange={(e) => handleRoleChange(u.id, e.target.value)}
                    className="bg-sand border border-hairline text-ink font-bold rounded-lg p-1.5 text-xs"
                  >
                    <option value="USER">USER</option>
                    <option value="GUIDE">GUIDE</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </td>
                <td className="p-3">
                  <button
                    type="button"
                    aria-label={`Delete user ${u.name}`}
                    onClick={() => setPendingDeleteId(u.id)}
                    className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white rounded-xl border border-rose-200 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDeleteId)}
        title="Delete this user?"
        message="This account and its data will be permanently removed."
        cancelLabel="Keep It"
        confirmLabel="Yes, Delete"
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
