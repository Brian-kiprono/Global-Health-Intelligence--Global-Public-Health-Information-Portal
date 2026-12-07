import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { ghiApi } from '../services/api.ts';
import { useAuth } from '../context/AuthContext.tsx';

export const AuthPage: React.FC = () => {
  const { setSession, user } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register' | 'claim_admin'>('login');
  const [bootstrapStatus, setBootstrapStatus] = useState<{
    adminClaimed: boolean;
    envPasscodeConfigured: boolean;
    canClaimFirstAdmin: boolean;
  } | null>(null);

  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/account');
      return;
    }
    ghiApi.getBootstrapStatus().then(setBootstrapStatus).catch(() => {});
  }, [user, navigate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const res = await ghiApi.login({ email, password });
        setSession(res.token, res.user);
        navigate(['EDITOR', 'REVIEWER', 'ADMINISTRATOR', 'SUPER_ADMIN'].includes(res.user.role) ? '/admin' : '/account');
      } else if (mode === 'register') {
        const res = await ghiApi.register({ email, displayName, password });
        setSession(res.token, res.user);
        navigate('/account');
      } else {
        const res = await ghiApi.claimAdmin({
          email,
          displayName,
          password,
          passcode: passcode || undefined,
        });
        setSession(res.token, res.user);
        navigate('/admin');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-[520px] mx-auto px-4 sm:px-6 py-14">
      <div className="bg-white border border-[#E5E0D8] rounded-md p-6 sm:p-8 space-y-6">
        <div>
          <p className="text-xs font-medium text-[#0F766E]">Optional Portal Workspace & CMS Access</p>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0F2537] mt-1">
            {mode === 'login'
              ? 'Sign In to Your Account'
              : mode === 'register'
                ? 'Create Research Account'
                : 'Claim Initial Super Admin'}
          </h1>
          <p className="text-xs text-[#64748B] mt-1.5">
            All public health dashboards and research tools remain open without sign-in.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 bg-[#FBF9F5] border border-[#E5E0D8] rounded">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`flex-1 py-1.5 px-2 text-xs font-medium rounded cursor-pointer ${
              mode === 'login' ? 'bg-[#0F2537] text-white' : 'text-[#334155]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`flex-1 py-1.5 px-2 text-xs font-medium rounded cursor-pointer ${
              mode === 'register' ? 'bg-[#0F2537] text-white' : 'text-[#334155]'
            }`}
          >
            Register
          </button>
          {bootstrapStatus?.canClaimFirstAdmin && (
            <button
              type="button"
              onClick={() => {
                setMode('claim_admin');
                setError(null);
              }}
              className={`flex-1 py-1.5 px-2 text-xs font-medium rounded cursor-pointer ${
                mode === 'claim_admin' ? 'bg-[#1E40AF] text-white' : 'text-[#1E40AF]'
              }`}
            >
              Setup Admin
            </button>
          )}
        </div>

        {mode === 'claim_admin' && (
          <div className="p-3.5 rounded bg-[#FBF9F5] border border-[#E5E0D8] flex items-start gap-2.5 text-xs text-[#334155]">
            <Shield className="w-4 h-4 text-[#1E40AF] shrink-0 mt-0.5" />
            <p>
              {bootstrapStatus?.envPasscodeConfigured
                ? 'Enter the configured server ADMIN_BOOTSTRAP_PASSCODE to provision a Super Admin account.'
                : 'First-run setup: no administrator exists yet. Claim the initial Super Admin account now; this endpoint locks automatically once claimed.'}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode !== 'login' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold text-[#0F2537] mb-1">
                Full Name or Institution Display Name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                minLength={2}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded bg-[#FBF9F5]"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-[#0F2537] mb-1">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded bg-[#FBF9F5]"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-semibold text-[#0F2537] mb-1">
              Password {mode === 'claim_admin' ? '(minimum 10 characters)' : '(minimum 8 characters)'}
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={mode === 'claim_admin' ? 10 : mode === 'register' ? 8 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded bg-[#FBF9F5]"
            />
          </div>

          {mode === 'claim_admin' && bootstrapStatus?.envPasscodeConfigured && (
            <div>
              <label htmlFor="auth-passcode" className="block text-xs font-semibold text-[#0F2537] mb-1">
                Admin Bootstrap Passcode
              </label>
              <input
                id="auth-passcode"
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded bg-[#FBF9F5]"
              />
            </div>
          )}

          {error && <p className="text-xs text-[#B91C1C]">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 text-sm font-semibold text-white bg-[#0F2537] hover:bg-[#1E3A52] rounded disabled:opacity-50 cursor-pointer"
          >
            {submitting
              ? 'Processing...'
              : mode === 'login'
                ? 'Sign In'
                : mode === 'register'
                  ? 'Create Account'
                  : 'Claim Super Admin Account'}
          </button>
        </form>
      </div>
    </div>
  );
};
