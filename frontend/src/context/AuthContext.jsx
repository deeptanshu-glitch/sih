import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

async function parseResponse(response) {
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    try {
      return await response.json();
    } catch (e) {
      throw new Error('Invalid JSON response from backend server.');
    }
  }
  const text = await response.text();
  throw new Error(text || `Backend server returned HTTP status ${response.status}`);
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('nawi_jwt_token') || null);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('nawi_user_data');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // invalid JSON
      }
    }
    return null;
  });

  const isAuthenticated = !!token && !!user;

  const currentRole = user?.role ? (user.role === 'evaluator' ? 'engineer' : user.role) : 'guest';

  // Format user display attributes based on authenticated user data
  const currentUser = user
    ? {
        ...user,
        roleTitle:
          user.role === 'admin'
            ? 'System Administrator'
            : user.role === 'reviewer'
            ? 'Reviewer / Approving Authority'
            : user.role === 'applicant'
            ? 'Authorized Manufacturer / Applicant'
            : 'Metrological Test Engineer',
        avatar: user.name
          ? user.name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .toUpperCase()
              .slice(0, 2)
          : 'U',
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
      throw new Error('Unable to connect to backend server. Please check your network or ensure backend server is running on port 5000.');
    }

    const data = await parseResponse(response);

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
      throw new Error('Unable to connect to backend server. Please check your network or ensure backend server is running on port 5000.');
    }

    const data = await parseResponse(response);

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
    localStorage.removeItem('nawi_active_role');
  };

  const hasPermission = (permission) => {
    if (!isAuthenticated) return false;
    const role = currentRole;

    switch (permission) {
      case 'CREATE_APPLICATION':
      case 'EDIT_DRAFT':
      case 'SUBMIT_APPLICATION':
      case 'RESPOND_CORRECTION':
      case 'PERFORM_TESTS':
      case 'ENTER_OBSERVATIONS':
      case 'SUBMIT_EVALUATION':
      case 'REQUEST_EVALUATOR_CORRECTION':
        return role === 'engineer' || role === 'applicant';

      case 'APPROVE_APPLICATION':
      case 'REJECT_APPLICATION':
      case 'REQUEST_REVIEWER_CORRECTION':
      case 'SIGN_REPORT':
        return role === 'reviewer';

      case 'MANAGE_USERS':
      case 'MANAGE_RULES':
      case 'SYSTEM_CONFIG':
      case 'OVERSEE_ALL':
        return role === 'admin';

      default:
        return false;
    }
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
        hasPermission,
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
