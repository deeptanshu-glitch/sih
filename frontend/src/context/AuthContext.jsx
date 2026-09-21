import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function normalizeRole(role) {
  if (!role) return 'manufacturer';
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
  const [loading, setLoading] = useState(true);

  // Validate session on mount
  useEffect(() => {
    async function verifySession() {
      const savedToken = localStorage.getItem('nawi_jwt_token');
      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch('/api/auth/me', {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${savedToken}`,
          },
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.user) {
            setUser(data.user);
            localStorage.setItem('nawi_user_data', JSON.stringify(data.user));
          }
        } else if (res.status === 401 || res.status === 403) {
          // Token expired or invalid
          logout();
        }
      } catch (err) {
        // Network error - keep local cached user if present
      } finally {
        setLoading(false);
      }
    }

    verifySession();
  }, []);

  const isAuthenticated = !!token && !!user;
  const currentRole = user?.role ? normalizeRole(user.role) : 'guest';

  const currentUser = user
    ? {
        ...user,
        role: currentRole,
        roleTitle:
          currentRole === 'admin'
            ? 'National Metrology Administrator'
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

    localStorage.setItem('nawi_jwt_token', jwtToken);
    localStorage.setItem('nawi_user_data', JSON.stringify(userData));

    return userData;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('nawi_jwt_token');
    localStorage.removeItem('nawi_user_data');
    localStorage.removeItem('nawi_preview_role');
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        isAuthenticated,
        currentRole,
        currentUser,
        login,
        signup,
        logout,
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
