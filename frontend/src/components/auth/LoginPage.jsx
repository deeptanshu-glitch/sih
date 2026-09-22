import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Scale, Lock, Mail, Eye, EyeOff, ShieldCheck, ArrowRight } from 'lucide-react';

export default function LoginPage({
  onNavigateToSignup,
  onSwitchToSignup,
  onNavigateToVerify,
  onSuccess,
}) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSignupNavigation = onNavigateToSignup || onSwitchToSignup;
  const handleVerifyNavigation = onNavigateToVerify || (() => {
    window.location.href = '/?verify=1';
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email || !password) {
      setErrorMessage('Please fill in both email and password.');
      return;
    }

    setLoading(true);

    try {
      await login(email, password);
      if (onSuccess) onSuccess();
    } catch (err) {
      setErrorMessage(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#0B3A82] text-white shadow-md mb-3">
          <Scale className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-[#0B3A82] tracking-tight uppercase">
          NAWI OIML R-76 Portal
        </h2>
        <p className="mt-1 text-xs text-[#667085] max-w-xs mx-auto">
          Legal Metrology Statutory Verification & Test Report Automation System
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-md rounded-md border border-[#D9E0EA] sm:px-10">
          <h3 className="text-sm font-bold text-[#172033] mb-4 border-b border-[#D9E0EA] pb-2 uppercase tracking-wider flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#0B3A82]" />
            Account Authentication
          </h3>

          {errorMessage && (
            <div className="mb-4 p-3 rounded bg-[#FDF2F2] border border-[#F8B4B4] text-[#9B1C1C] text-xs font-semibold">
              {errorMessage}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-bold text-[#172033] mb-1">
                Official Email Address
              </label>
              <div className="relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-[#667085]" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="officer@legalmetrology.gov.in"
                  className="block w-full pl-9 pr-3 py-2 border border-[#D9E0EA] rounded bg-[#F5F7FA] text-xs text-[#172033] focus:outline-hidden focus:border-[#0B3A82] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#172033] mb-1">
                Password
              </label>
              <div className="relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-[#667085]" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-9 pr-10 py-2 border border-[#D9E0EA] rounded bg-[#F5F7FA] text-xs text-[#172033] focus:outline-hidden focus:border-[#0B3A82] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#667085] hover:text-[#172033]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-md shadow-xs text-xs font-bold text-white bg-[#0B3A82] hover:bg-[#082A5E] focus:outline-hidden disabled:opacity-50 transition-all cursor-pointer"
            >
              {loading ? (
                <span>Authenticating Session...</span>
              ) : (
                <>
                  <span>Sign In to Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-[#D9E0EA] pt-4 text-center space-y-2">
            <p className="text-xs text-[#667085]">
              Don't have an authorized user account?{' '}
              <button
                type="button"
                onClick={handleSignupNavigation}
                className="font-bold text-[#0B3A82] hover:underline cursor-pointer ml-1"
              >
                Register New User Account
              </button>
            </p>

            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleVerifyNavigation}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#003366] hover:text-blue-900 cursor-pointer bg-blue-50/80 hover:bg-blue-100/80 px-3 py-1.5 rounded-lg border border-blue-200 transition-all"
              >
                <Scale className="w-3.5 h-3.5 text-[#003366]" />
                Public Certificate & QR Verification Portal
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 p-3 rounded bg-[#EAF2FF] border border-[#BED7FB] text-[11px] text-[#0B3A82] flex items-center justify-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#0B3A82] shrink-0" />
          <span>Secured with JWT session tokens and OIML R-76 statutory compliance controls.</span>
        </div>
      </div>
    </div>
  );
}
