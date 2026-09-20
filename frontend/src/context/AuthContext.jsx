import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function normalizeRole(role) {
  if (!role) return 'inspector';
  const lower = role.toLowerCase().trim();
  if (lower === 'admin') return 'admin';
  if (lower === 'manufacturer' || lower === 'applicant') return 'manufacturer';
  if (lower === 'inspector' || lower === 'engineer' || lower === 'evaluator') return 'inspector';
  if (lower === 'approving_authority' || lower === 'reviewer' || lower === 'authority') return 'approving_authority';
  return lower;
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('nawi_jwt_token') || null);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('nawi_user_data');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    return null;
  });
  const [previewRole, setPreviewRole] = useState(() => localStorage.getItem('nawi_preview_role') || null);

  const isAuthenticated = !!token && !!user;

  const actualRole = user?.role ? normalizeRole(user.role) : 'guest';
  const currentRole = previewRole || actualRole;

  const currentUser = user
    ? {
        ...user,
        role: currentRole,
        roleTitle:
          currentRole === 'admin'
            ? 'System Administrator'
            : currentRole === 'manufacturer'
            ? 'Registered Manufacturer / Applicant'
            : currentRole === 'approving_authority'
            ? 'Statutory Approving Authority'
            : 'Metrological Verification Inspector',
        avatar: user.name
          ? user.name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .toUpperCase()
              .slice(0, 2)
          : 'GOI',
      }
    : null;

  const switchRole = (newRole) => {
    const normalized = normalizeRole(newRole);
    setPreviewRole(normalized);
    localStorage.setItem('nawi_preview_role', normalized);
  };

  const login = async (email, password) => {
    let response;
    try {
      response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
    } catch (err) {
      throw new Error('Unable to connect to backend server. Ensure backend is running.');
    }

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Login failed');
    }

    const { token: jwtToken, user: userData } = data;
    setToken(jwtToken);
    setUser(userData);
    setPreviewRole(null);
    localStorage.removeItem('nawi_preview_role');

    localStorage.setItem('nawi_jwt_token', jwtToken);
    localStorage.setItem('nawi_user_data', JSON.stringify(userData));

    return userData;
  };

  const signup = async (formData) => {
    let response;
    try {
      response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
    } catch (err) {
      throw new Error('Unable to connect to backend server. Ensure backend is running.');
    }

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Registration failed');
    }

    const { token: jwtToken, user: userData } = data;
    setToken(jwtToken);
    setUser(userData);
    setPreviewRole(null);
    localStorage.removeItem('nawi_preview_role');

    localStorage.setItem('nawi_jwt_token', jwtToken);
    localStorage.setItem('nawi_user_data', JSON.stringify(userData));

    return userData;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setPreviewRole(null);
    localStorage.removeItem('nawi_jwt_token');
    localStorage.removeItem('nawi_user_data');
    localStorage.removeItem('nawi_preview_role');
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated,
        currentRole,
        currentUser,
        login,
        signup,
        logout,
        switchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
