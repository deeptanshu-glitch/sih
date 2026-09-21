import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Scale, User, Mail, Lock, Eye, EyeOff, ShieldCheck, UserPlus, ArrowLeft, Shield } from 'lucide-react';

export default function SignupPage({ onNavigateToLogin, onSwitchToLogin, onSuccess }) {
  const { signup } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [organization, setOrganization] = useState('');
  const [designation, setDesignation] = useState('engineer');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLoginNavigation = onNavigateToLogin || onSwitchToLogin;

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
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col justify-center py-10 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#0B3A82] text-white shadow-md mb-3">
          <Scale className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-[#0B3A82] tracking-tight uppercase">
          NAWI OIML R-76 Registration
        </h2>
        <p className="mt-1 text-xs text-[#667085] max-w-xs mx-auto">
          Create an Authorized Metrological User Account
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-7 px-6 shadow-md rounded-md border border-[#D9E0EA] sm:px-10">
          <div className="flex items-center justify-between mb-4 border-b border-[#D9E0EA] pb-2">
            <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wider flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-[#0B3A82]" />
              New User Account
            </h3>
            <button
              type="button"
              onClick={handleLoginNavigation}
              className="text-xs text-[#0B3A82] font-semibold flex items-center gap-1 hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Login</span>
            </button>
          </div>

          {errorMessage && (
            <div className="mb-4 p-3 rounded bg-[#FDF2F2] border border-[#F8B4B4] text-[#9B1C1C] text-xs font-semibold">
              {errorMessage}
            </div>
          )}

          <form className="space-y-3.5" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-bold text-[#172033] mb-1">Full Name *</label>
              <div className="relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-4 w-4 text-[#667085]" />
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Er. Sunita Verma"
                  className="block w-full pl-9 pr-3 py-1.5 border border-[#D9E0EA] rounded bg-[#F5F7FA] text-xs text-[#172033] focus:outline-hidden focus:border-[#0B3A82] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#172033] mb-1">Official Email *</label>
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
                  className="block w-full pl-9 pr-3 py-1.5 border border-[#D9E0EA] rounded bg-[#F5F7FA] text-xs text-[#172033] focus:outline-hidden focus:border-[#0B3A82] focus:bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#172033] mb-1">Organization</label>
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Legal Metrology Dept"
                  className="block w-full px-3 py-1.5 border border-[#D9E0EA] rounded bg-[#F5F7FA] text-xs text-[#172033] focus:outline-hidden focus:border-[#0B3A82] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#172033] mb-1">Designation / Role *</label>
                <select
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="block w-full px-3 py-1.5 border border-[#D9E0EA] rounded bg-[#F5F7FA] text-xs text-[#172033] font-semibold focus:outline-hidden focus:border-[#0B3A82] focus:bg-white cursor-pointer"
                >
                  <option value="manufacturer">Applicant / Manufacturer (manufacturer)</option>
                  <option value="engineer">Testing Engineer (engineer)</option>
                  <option value="reviewer">Reviewer / Officer (reviewer)</option>
                  <option value="admin">Lab Administrator / Admin (admin)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#172033] mb-1">Password *</label>
              <div className="relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-[#667085]" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="block w-full pl-9 pr-10 py-1.5 border border-[#D9E0EA] rounded bg-[#F5F7FA] text-xs text-[#172033] focus:outline-hidden focus:border-[#0B3A82] focus:bg-white"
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

            <div>
              <label className="block text-xs font-bold text-[#172033] mb-1">Confirm Password *</label>
              <div className="relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-[#667085]" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="block w-full pl-9 pr-3 py-1.5 border border-[#D9E0EA] rounded bg-[#F5F7FA] text-xs text-[#172033] focus:outline-hidden focus:border-[#0B3A82] focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-md shadow-xs text-xs font-bold text-white bg-[#0B3A82] hover:bg-[#082A5E] focus:outline-hidden disabled:opacity-50 transition-all cursor-pointer mt-2"
            >
              {loading ? (
                <span>Registering Account...</span>
              ) : (
                <span>Complete Registration</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
