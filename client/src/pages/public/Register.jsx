import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, User, Mail, Phone, Lock, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function Register() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'USER',
  });
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    if (!form.name.trim() || !form.email.trim()) {
      setFormError('Full name and email address are required.');
      return;
    }
    if (form.password.length < 6) {
      setFormError('Password must be at least 6 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      const res = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        role: form.role,
      });
      showToast('Account created successfully.', 'success');
      if (res.data.user.role === 'GUIDE') navigate('/guide');
      else navigate('/dashboard/bookings');
    } catch (err) {
      setFormError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-14">
      <div className="w-full max-w-4xl bg-white border border-hairline rounded-[24px] overflow-hidden shadow-elevated grid grid-cols-1 md:grid-cols-12">
        {/* Editorial Left Panel */}
        <div className="hidden md:flex md:col-span-5 relative bg-pine text-sand p-8 flex-col justify-between overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&q=80&w=1200"
            alt="Kerala backwaters"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-pine via-pine/55 to-pine/30" />

          <div className="relative z-10 inline-flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-sand text-pine flex items-center justify-center">
              <Compass className="w-4 h-4" />
            </div>
            <span className="font-serif text-xl font-semibold">Exploria</span>
          </div>

          <div className="relative z-10 space-y-2">
            <h2 className="font-serif text-3xl font-semibold leading-tight">
              Travel thoughtfully, guided by locals.
            </h2>
            <p className="text-xs text-sand/80 leading-relaxed">
              Join as a traveler to save itineraries and book trips, or apply as a certified regional guide.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-8 sm:p-10 space-y-5">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-terracotta">
              Create Account
            </span>
            <h1 className="font-serif text-3xl font-semibold text-ink">Join Exploria</h1>
          </div>

          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="block space-y-1">
                <span className="font-semibold text-ink">Full Name *</span>
                <div className="relative">
                  <User className="w-4 h-4 text-stone-muted absolute left-3 top-2.5" />
                  <input
                    id="register-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Priya Nair"
                    className="w-full rounded-xl bg-sand border border-hairline pl-9 pr-3 py-2.5 text-ink focus:outline-none focus:border-pine"
                  />
                </div>
              </label>

              <label className="block space-y-1">
                <span className="font-semibold text-ink">Email Address *</span>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-muted absolute left-3 top-2.5" />
                  <input
                    id="register-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="priya@example.com"
                    className="w-full rounded-xl bg-sand border border-hairline pl-9 pr-3 py-2.5 text-ink focus:outline-none focus:border-pine"
                  />
                </div>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="block space-y-1">
                <span className="font-semibold text-ink">Phone</span>
                <div className="relative">
                  <Phone className="w-4 h-4 text-stone-muted absolute left-3 top-2.5" />
                  <input
                    id="register-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl bg-sand border border-hairline pl-9 pr-3 py-2.5 text-ink focus:outline-none focus:border-pine"
                  />
                </div>
              </label>

              <label className="block space-y-1">
                <span className="font-semibold text-ink">Account Type</span>
                <select
                  id="register-role"
                  name="role"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full rounded-xl bg-sand border border-hairline px-3 py-2.5 text-ink font-medium focus:outline-none focus:border-pine"
                >
                  <option value="USER">Traveler</option>
                  <option value="GUIDE">Local Guide</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="block space-y-1">
                <span className="font-semibold text-ink">Password *</span>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-muted absolute left-3 top-2.5" />
                  <input
                    id="register-password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Min. 6 characters"
                    className="w-full rounded-xl bg-sand border border-hairline pl-9 pr-3 py-2.5 text-ink focus:outline-none focus:border-pine"
                  />
                </div>
              </label>

              <label className="block space-y-1">
                <span className="font-semibold text-ink">Confirm Password *</span>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-muted absolute left-3 top-2.5" />
                  <input
                    id="register-confirm-password"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    placeholder="Repeat password"
                    className="w-full rounded-xl bg-sand border border-hairline pl-9 pr-3 py-2.5 text-ink focus:outline-none focus:border-pine"
                  />
                </div>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-terracotta hover:bg-terracotta-hover disabled:opacity-60 text-white text-sm font-semibold transition inline-flex items-center justify-center gap-2 shadow-soft mt-2"
            >
              {loading ? 'Creating account…' : 'Create Account'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-xs text-stone-muted">
            Already have an account?{' '}
            <Link to="/login" className="text-pine font-semibold underline hover:text-terracotta">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
