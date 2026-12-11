import { KeyRound, Lock, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import type { AppRoute } from '../types';

interface ManagerLoginPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function ManagerLoginPage({ onNavigate }: ManagerLoginPageProps) {
  const { isManager, managerLogin, setupFirstManager } = useAuth();
  const [statusLoading, setStatusLoading] = useState(true);
  const [managerClaimed, setManagerClaimed] = useState(true);
  const [envPasscodeConfigured, setEnvPasscodeConfigured] = useState(false);

  // Setup fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+1 (415) 555-0100');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Shared / Login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passcode, setPasscode] = useState('');
  const [usePasscode, setUsePasscode] = useState(false);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isManager) {
      onNavigate('manager-dashboard');
      return;
    }
    apiRequest<{ managerClaimed: boolean; envPasscodeConfigured: boolean }>('/auth/manager/status')
      .then((res) => {
        setManagerClaimed(res.managerClaimed);
        setEnvPasscodeConfigured(res.envPasscodeConfigured);
      })
      .catch(() => {
        setManagerClaimed(true);
      })
      .finally(() => setStatusLoading(false));
  }, [isManager, onNavigate]);

  const handleFirstSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Manager password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await setupFirstManager({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        confirmPassword,
        passcode: envPasscodeConfigured ? passcode.trim() : undefined,
      });
      onNavigate('manager-dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create manager account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await managerLogin(
        usePasscode && envPasscodeConfigured
          ? { passcode: passcode.trim(), email: email.trim() || undefined }
          : { email: email.trim(), password },
      );
      onNavigate('manager-dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid manager credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  if (statusLoading) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center text-sm text-[#5A6B62]">
        Checking manager portal status...
      </div>
    );
  }

  const showFirstRunSetup = !managerClaimed && !envPasscodeConfigured;

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-[#0F281E] text-[#FAF8F3] rounded-2xl border border-[#1E4434] p-8 shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <ShieldCheck className="w-10 h-10 text-[#C6973F] mx-auto" />
          <p className="text-xs font-semibold text-[#C6973F] tracking-wide">
            {showFirstRunSetup ? 'First-Run Owner Setup' : 'Restricted Staff Portal'}
          </p>
          <h1 className="font-display text-3xl font-bold">
            {showFirstRunSetup ? 'Claim Manager Account' : 'Manager Sign In'}
          </h1>
          <p className="text-xs text-[#C7D1CB] leading-relaxed">
            {showFirstRunSetup
              ? 'No manager account has been registered yet. Create the first restaurant manager account below to unlock the dashboard.'
              : 'Authorized kitchen and restaurant managers only. Protected by role-based access control.'}
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-lg bg-red-950/80 border border-red-400/40 text-xs text-red-100">
            {error}
          </div>
        )}

        {showFirstRunSetup ? (
          <form onSubmit={handleFirstSetup} className="space-y-4">
            <div>
              <label htmlFor="mgr-name" className="block text-xs font-semibold text-[#D7E0DA] mb-1.5">
                Manager Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#93A59B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="mgr-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Executive Manager"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#163829] border border-[#2A5844] text-sm text-[#FAF8F3] placeholder:text-[#7F9489] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="mgr-setup-email" className="block text-xs font-semibold text-[#D7E0DA] mb-1.5">
                Manager Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#93A59B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="mgr-setup-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="manager@foodiehub.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#163829] border border-[#2A5844] text-sm text-[#FAF8F3] placeholder:text-[#7F9489] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="mgr-setup-phone" className="block text-xs font-semibold text-[#D7E0DA] mb-1.5">
                Contact Phone
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#93A59B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="mgr-setup-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#163829] border border-[#2A5844] text-sm text-[#FAF8F3] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="mgr-setup-pass" className="block text-xs font-semibold text-[#D7E0DA] mb-1.5">
                Password (min 8 characters)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#93A59B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="mgr-setup-pass"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Choose a strong password"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#163829] border border-[#2A5844] text-sm text-[#FAF8F3] placeholder:text-[#7F9489] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="mgr-setup-confirm" className="block text-xs font-semibold text-[#D7E0DA] mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#93A59B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="mgr-setup-confirm"
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#163829] border border-[#2A5844] text-sm text-[#FAF8F3] placeholder:text-[#7F9489] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-5 rounded-lg bg-[#C6973F] text-[#0F281E] text-sm font-semibold hover:bg-[#D5A74F] disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Creating Manager Account...' : 'Create Manager Account & Enter'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            {envPasscodeConfigured && (
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setUsePasscode((p) => !p)}
                  className="text-xs text-[#C6973F] hover:underline"
                >
                  {usePasscode ? 'Sign in with Email & Password' : 'Use Access Passcode'}
                </button>
              </div>
            )}

            {usePasscode && envPasscodeConfigured ? (
              <div>
                <label htmlFor="mgr-passcode" className="block text-xs font-semibold text-[#D7E0DA] mb-1.5">
                  Manager Access Passcode
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#93A59B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="mgr-passcode"
                    type="password"
                    required
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Enter server passcode"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#163829] border border-[#2A5844] text-sm text-[#FAF8F3] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
                  />
                </div>
              </div>
            ) : (
              <>
                <div>
                  <label htmlFor="mgr-email" className="block text-xs font-semibold text-[#D7E0DA] mb-1.5">
                    Manager Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#93A59B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="mgr-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="manager@foodiehub.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#163829] border border-[#2A5844] text-sm text-[#FAF8F3] placeholder:text-[#7F9489] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="mgr-password" className="block text-xs font-semibold text-[#D7E0DA] mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#93A59B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="mgr-password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter manager password"
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#163829] border border-[#2A5844] text-sm text-[#FAF8F3] placeholder:text-[#7F9489] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
                    />
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-5 rounded-lg bg-[#C6973F] text-[#0F281E] text-sm font-semibold hover:bg-[#D5A74F] disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Verifying...' : 'Sign In to Dashboard'}
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-[#1E4434] text-center">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="text-xs text-[#A3B3AA] hover:text-[#FAF8F3] transition-colors"
          >
            Return to Restaurant Home
          </button>
        </div>
      </div>
    </div>
  );
}
