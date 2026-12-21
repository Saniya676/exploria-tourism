import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function Login() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    if (!email.trim() || !password) {
      setFormError('Please enter both your email address and password.');
      return;
    }

    try {
      setLoading(true);
      const res = await login(email.trim(), password);
      showToast(`Welcome back, ${res.data.user.name}.`, 'success');

      if (res.data.user.role === 'ADMIN') navigate('/admin');
      else if (res.data.user.role === 'GUIDE') navigate('/guide');
      else navigate('/dashboard/bookings');
    } catch (err) {
      setFormError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-14">
      <div className="w-full max-w-4xl bg-white border border-hairline rounded-[24px] overflow-hidden shadow-elevated grid grid-cols-1 md:grid-cols-12">
        {/* Left Editorial Photo Panel */}
        <div className="hidden md:flex md:col-span-5 relative bg-pine text-sand p-8 flex-col justify-between overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&q=80&w=1200"
            alt="Mountain lake at golden hour"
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
              Return to your next horizon.
            </h2>
            <p className="text-xs text-sand/80 leading-relaxed">
              Manage active reservations, track guide inquiries, and access live forecasts in one calm workspace.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-8 sm:p-10 space-y-6">
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-terracotta">
              Welcome Back
            </span>
            <h1 className="font-serif text-3xl font-semibold text-ink">Sign in to Exploria</h1>
            <p className="text-xs text-stone-muted">
              Enter your account credentials to continue.
            </p>
          </div>

          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs" noValidate>
            <label className="block space-y-1.5">
              <span className="font-semibold text-ink">Email Address</span>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-muted absolute left-3.5 top-3" />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl bg-sand border border-hairline pl-10 pr-4 py-2.5 text-sm text-ink focus:outline-none focus:border-pine"
                />
              </div>
            </label>

            <label className="block space-y-1.5">
              <span className="font-semibold text-ink">Password</span>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-muted absolute left-3.5 top-3" />
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl bg-sand border border-hairline pl-10 pr-4 py-2.5 text-sm text-ink focus:outline-none focus:border-pine"
                />
              </div>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-terracotta hover:bg-terracotta-hover disabled:opacity-60 text-white text-sm font-semibold transition inline-flex items-center justify-center gap-2 shadow-soft"
            >
              {loading ? 'Signing in…' : 'Sign In'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="p-3.5 rounded-2xl bg-sage/60 border border-sage-deep text-[11px] text-pine leading-relaxed">
            <strong>Local Testing:</strong> Seeded demo accounts (Traveler, Guide, and Admin) are documented in{' '}
            <code className="font-mono bg-white/80 px-1.5 py-0.5 rounded">README.md</code> after running{' '}
            <code className="font-mono bg-white/80 px-1.5 py-0.5 rounded">npm run seed</code>.
          </div>

          <p className="text-center text-xs text-stone-muted">
            New to Exploria?{' '}
            <Link to="/register" className="text-pine font-semibold underline hover:text-terracotta">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
