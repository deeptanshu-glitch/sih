import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Scale, User, Mail, Lock, Eye, EyeOff, ShieldCheck, UserPlus, ArrowLeft, Building2 } from 'lucide-react';

export default function SignupPage({ onSwitchToLogin, onSuccess }) {
  const { signup } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [organization, setOrganization] = useState('');
  const [designation, setDesignation] = useState('manufacturer');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email || !password || !name) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Password and confirmation password do not match.');
      return;
    }

    setLoading(true);

    try {
      await signup({
        name,
        email,
        password,
        organization,
        designation,
        role: designation,
      });
      if (onSuccess) onSuccess();
    } catch (err) {
      setErrorMessage(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto py-6 px-4">
      {/* Portal Identification Banner */}
      <div className="bg-white rounded-t-lg border border-slate-300 p-6 text-center border-b-4 border-b-[#003366] shadow-sm">
        <div className="w-14 h-14 rounded bg-[#003366] text-white mx-auto flex items-center justify-center shadow-sm mb-3">
          <Scale className="w-8 h-8 text-amber-300" />
        </div>
        <h2 className="text-xl font-black text-[#003366] uppercase tracking-tight">
          DEPARTMENT OF LEGAL METROLOGY
        </h2>
        <p className="text-xs font-semibold text-slate-700 mt-0.5">
          New User &amp; Manufacturer Portal Registration
        </p>
      </div>

      {/* Main Registration Box */}
      <div className="bg-white rounded-b-lg border-x border-b border-slate-300 p-6 shadow-md">
        <div className="flex items-center justify-between mb-4 border-b border-slate-200 pb-2">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#003366]" />
            <span>Account Provisioning</span>
          </h3>
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="text-xs text-[#003366] font-bold flex items-center gap-1 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Login</span>
          </button>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 rounded bg-rose-50 border border-rose-300 text-rose-800 text-xs font-medium">
            {errorMessage}
          </div>
        )}

        <form className="space-y-3.5" onSubmit={handleSubmit}>
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">Full Legal Name *</label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Shri Vikram Seth"
                className="w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded text-xs text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:border-[#003366]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">Official Email Address *</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="applicant@scalescompany.com"
                className="w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded text-xs text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:border-[#003366]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">Organization Name</label>
              <div className="relative">
                <Building2 className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Apex Weighing Pvt Ltd"
                  className="w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded text-xs text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:border-[#003366]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">Account Role Type *</label>
              <select
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-xs text-slate-900 font-semibold bg-white focus:outline-none focus:border-[#003366] cursor-pointer"
              >
                <option value="manufacturer">Manufacturer / Applicant</option>
                <option value="engineer">Testing Inspector (Engineer)</option>
                <option value="reviewer">Approving Authority (Reviewer)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">Password *</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full pl-9 pr-10 py-1.5 border border-slate-300 rounded text-xs text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:border-[#003366]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">Confirm Password *</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded text-xs text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:border-[#003366]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded bg-[#003366] hover:bg-[#002244] text-white font-bold text-xs tracking-wide shadow-xs flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50 mt-3"
          >
            {loading ? (
              <span>Registering in MongoDB Database...</span>
            ) : (
              <span>Complete Registration &amp; Sign In</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
