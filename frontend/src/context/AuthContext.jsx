import React, { createContext, useContext, useState, useEffect } from 'react';

export const USER_PERSONAS = {
  applicant: {
    id: 'usr-applicant-01',
    role: 'engineer',
    roleTitle: 'Applicant / Manufacturer Engineer',
    name: 'Rajesh Sharma',
    organization: 'Essae-Teraoka Weighing Systems Pvt Ltd',
    email: 'rajesh.sharma@essae.example.com',
    licenseNumber: 'IND/LM/2026/MFG-001',
    avatar: 'RS',
    badgeColor: 'bg-emerald-900/60 text-emerald-300 border-emerald-700',
    defaultPath: 'applicant',
  },
  engineer: {
    id: 'usr-evaluator-01',
    role: 'engineer',
    roleTitle: 'Metrological Test Engineer',
    name: 'Er. Sunita Verma',
    organization: 'National Metrology Laboratory / Legal Metrology Wing',
    email: 's.verma@legalmetrology.gov.in',
    designation: 'Senior Metrological Evaluation Officer',
    avatar: 'SV',
    badgeColor: 'bg-blue-900/60 text-blue-300 border-blue-700',
    defaultPath: 'engineer',
  },
  evaluator: {
    id: 'usr-evaluator-01',
    role: 'engineer',
    roleTitle: 'Legal Metrology Officer',
    name: 'Er. Sunita Verma',
    organization: 'National Metrology Laboratory / Legal Metrology Wing',
    email: 's.verma@legalmetrology.gov.in',
    designation: 'Senior Metrological Evaluation Officer',
    avatar: 'SV',
    badgeColor: 'bg-blue-900/60 text-blue-300 border-blue-700',
    defaultPath: 'evaluator',
  },
  reviewer: {
    id: 'usr-reviewer-01',
    role: 'reviewer',
    roleTitle: 'Reviewer / Approving Authority',
    name: 'Dr. Anand Deshmukh',
    organization: 'Directorate of Legal Metrology, GoI',
    email: 'anand.deshmukh@nic.in',
    designation: 'Joint Director & Approving Authority',
    avatar: 'AD',
    badgeColor: 'bg-purple-900/60 text-purple-300 border-purple-700',
    defaultPath: 'reviewer',
  },
  admin: {
    id: 'usr-admin-01',
    role: 'admin',
    roleTitle: 'System Administrator',
    name: 'Kavita Menon',
    organization: 'Ministry of Consumer Affairs & Metrology ICT Cell',
    email: 'admin.nawi@gov.in',
    designation: 'Chief Systems Administrator',
    avatar: 'KM',
    badgeColor: 'bg-amber-900/60 text-amber-300 border-amber-700',
    defaultPath: 'admin',
  },
};

const AuthContext = createContext(null);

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

  const [currentRole, setCurrentRole] = useState(() => {
    return localStorage.getItem('nawi_active_role') || (user?.role || 'engineer');
  });

  useEffect(() => {
    if (user?.role) {
      setCurrentRole(user.role === 'evaluator' ? 'engineer' : user.role);
    }
  }, [user]);

  const activePersona = USER_PERSONAS[currentRole] || USER_PERSONAS.engineer;
  const currentUser = user || activePersona;

  const login = async (email, password) => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Login failed');
    }

    const { token: jwtToken, user: userData } = data;
    setToken(jwtToken);
    setUser(userData);
    const userRole = userData.role === 'evaluator' ? 'engineer' : userData.role;
    setCurrentRole(userRole);

    localStorage.setItem('nawi_jwt_token', jwtToken);
    localStorage.setItem('nawi_user_data', JSON.stringify(userData));
    localStorage.setItem('nawi_active_role', userRole);

    return userData;
  };

  const signup = async (formData) => {
    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Registration failed');
    }

    const { token: jwtToken, user: userData } = data;
    setToken(jwtToken);
    setUser(userData);
    const userRole = userData.role === 'evaluator' ? 'engineer' : userData.role;
    setCurrentRole(userRole);

    localStorage.setItem('nawi_jwt_token', jwtToken);
    localStorage.setItem('nawi_user_data', JSON.stringify(userData));
    localStorage.setItem('nawi_active_role', userRole);

    return userData;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('nawi_jwt_token');
    localStorage.removeItem('nawi_user_data');
    localStorage.removeItem('nawi_active_role');
  };

  const switchRole = (newRole) => {
    if (USER_PERSONAS[newRole]) {
      const normalizedRole = newRole === 'evaluator' ? 'engineer' : newRole;
      setCurrentRole(normalizedRole);
      localStorage.setItem('nawi_active_role', normalizedRole);
    }
  };

  const hasPermission = (permission) => {
    const role = currentRole === 'evaluator' ? 'engineer' : currentRole;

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
        isAuthenticated: !!token || !!user,
        currentRole: currentRole === 'evaluator' ? 'engineer' : currentRole,
        currentUser,
        login,
        signup,
        logout,
        switchRole,
        hasPermission,
        allPersonas: USER_PERSONAS,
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
