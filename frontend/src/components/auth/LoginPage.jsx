import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Scale, Lock, Mail, Eye, EyeOff, ShieldCheck, ArrowRight } from 'lucide-react';

export default function LoginPage({ onSwitchToSignup, onSuccess }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !password) {
      setErrorMessage('Please enter both your official email address and password.');
      return;
    }

    setLoading(true);

    try {
      await login(email.trim(), password);
      if (onSuccess) onSuccess();
    } catch (err) {
      setErrorMessage(err.message || 'Authentication failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto py-6 px-4">
      {/* Portal Identification Banner */}
      <div className="bg-white rounded-t-lg border border-slate-300 p-6 text-center border-b-4 border-b-[#003366] shadow-sm">
        <div className="w-14 h-14 rounded bg-[#003366] text-white mx-auto flex items-center justify-center shadow-sm mb-3">
          <Scale className="w-8 h-8 text-amber-300" />
        </div>
        <h2 className="text-xl font-black text-[#003366] uppercase tracking-tight">
          DEPARTMENT OF LEGAL METROLOGY
        </h2>
        <p className="text-xs font-semibold text-slate-700 mt-0.5">
          National NAWI Model Approval &amp; Statutory Testing Portal
        </p>
        <p className="text-[11px] text-slate-500 font-mono mt-1">
          Authorized Official Access under Legal Metrology Act, 2009 &amp; OIML R76
        </p>
      </div>

      {/* Main Authentication Box */}
      <div className="bg-white rounded-b-lg border-x border-b border-slate-300 p-6 shadow-md">
        <h3 className="text-sm font-bold text-slate-900 mb-4 border-b border-slate-200 pb-2 flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#003366]" />
          <span>Secure Sign-In Authentication</span>
        </h3>

        {errorMessage && (
          <div className="mb-4 p-3 rounded bg-rose-50 border border-rose-300 text-rose-800 text-xs font-medium animate-shake">
            {errorMessage}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Official Email Address *
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter registered official email..."
                autoComplete="email"
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded text-xs text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Secret Access Password *
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                autoComplete="current-password"
                className="w-full pl-9 pr-10 py-2 border border-slate-300 rounded text-xs text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded bg-[#003366] hover:bg-[#002244] text-white font-bold text-xs tracking-wide shadow-xs flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
          >
            {loading ? (
              <span>Authenticating Session with Database...</span>
            ) : (
              <>
                <span>Sign In &amp; Open Statutory Dashboard</span>
                <ArrowRight className="w-4 h-4 text-amber-300" />
              </>
            )}
          </button>
        </form>

        {/* Registration footer link */}
        <div className="mt-5 pt-3 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-600">
            Need a new manufacturer or officer account?{' '}
            <button
              type="button"
              onClick={onSwitchToSignup}
              className="font-bold text-[#003366] hover:underline cursor-pointer ml-1"
            >
              Register Account
            </button>
          </p>
        </div>
      </div>

      <div className="mt-3 p-2.5 rounded bg-blue-50 border border-blue-200 text-[11px] text-[#003366] flex items-center justify-center gap-2">
        <ShieldCheck className="w-4 h-4 shrink-0 text-[#003366]" />
        <span>Statutory verification governed under Section 19 of Legal Metrology Act, 2009.</span>
      </div>
    </div>
  );
}
