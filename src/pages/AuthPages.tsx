import { ArrowRight, Lock, Mail, Phone, User } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { AppRoute } from '../types';

interface AuthPageProps {
  onNavigate: (route: AppRoute) => void;
  redirectAfter?: AppRoute;
}

export function CustomerLoginPage({ onNavigate, redirectAfter = 'menu' }: AuthPageProps) {
  const { login } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      showToast(`Welcome back, ${user.fullName}.`, { type: 'success' });
      onNavigate(user.role === 'manager' ? 'manager-dashboard' : redirectAfter);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white rounded-2xl border border-[#E4DDD0] p-8 shadow-sm space-y-6">
        <div className="space-y-1.5 text-center">
          <p className="text-xs font-semibold text-[#B58428] tracking-wide">
            Welcome Back
          </p>
          <h1 className="font-display text-3xl font-bold text-[#0F281E]">
            Customer Sign In
          </h1>
          <p className="text-sm text-[#5A6B62]">
            Access your saved basket, track orders, and review your favorite dishes.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#2E4237] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#6B7971] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-sm text-[#0F281E] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-[#2E4237] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#6B7971] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-sm text-[#0F281E] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-5 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-sm font-semibold hover:bg-[#193F30] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2"
          >
            <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4 text-[#C6973F]" />
          </button>
        </form>

        <div className="pt-4 border-t border-[#EFE9DC] text-center space-y-2 text-sm text-[#5A6B62]">
          <p>
            New to FoodieHub?{' '}
            <button
              type="button"
              onClick={() => onNavigate('signup')}
              className="font-semibold text-[#0F281E] hover:text-[#B58428] underline underline-offset-2"
            >
              Create an account
            </button>
          </p>
          <p className="text-xs">
            Restaurant staff?{' '}
            <button
              type="button"
              onClick={() => onNavigate('manager-login')}
              className="font-medium text-[#4A5A52] hover:text-[#0F281E] underline underline-offset-2"
            >
              Go to Manager Portal
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export function CustomerSignupPage({ onNavigate, redirectAfter = 'menu' }: AuthPageProps) {
  const { signup } = useAuth();
  const { showToast } = useToast();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!phone.trim() || phone.trim().length < 7) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await signup({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        confirmPassword,
      });
      showToast('Account created! Welcome to FoodieHub.', { type: 'success' });
      onNavigate(redirectAfter);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-2xl border border-[#E4DDD0] p-8 shadow-sm space-y-6">
        <div className="space-y-1.5 text-center">
          <p className="text-xs font-semibold text-[#B58428] tracking-wide">
            Join FoodieHub
          </p>
          <h1 className="font-display text-3xl font-bold text-[#0F281E]">
            Create Customer Account
          </h1>
          <p className="text-sm text-[#5A6B62]">
            Order faster, track deliveries in real time, and share verified reviews.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="signup-name" className="block text-xs font-semibold text-[#2E4237] mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#6B7971] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="signup-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Sophia Patel"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-sm text-[#0F281E] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-email" className="block text-xs font-semibold text-[#2E4237] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#6B7971] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="signup-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sophia@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-sm text-[#0F281E] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-phone" className="block text-xs font-semibold text-[#2E4237] mb-1.5">
              Phone Number
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#6B7971] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="signup-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (415) 555-0199"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-sm text-[#0F281E] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-password" className="block text-xs font-semibold text-[#2E4237] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#6B7971] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="signup-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-sm text-[#0F281E] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-confirm" className="block text-xs font-semibold text-[#2E4237] mb-1.5">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#6B7971] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="signup-confirm"
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-sm text-[#0F281E] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-5 rounded-lg bg-[#C6973F] text-[#0F281E] text-sm font-semibold hover:bg-[#D5A74F] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2"
          >
            <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="pt-4 border-t border-[#EFE9DC] text-center text-sm text-[#5A6B62]">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="font-semibold text-[#0F281E] hover:text-[#B58428] underline underline-offset-2"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
}
