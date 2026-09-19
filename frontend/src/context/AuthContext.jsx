import React, { createContext, useContext, useState } from 'react';

/**
 * 4 Distinct User Roles:
 * 1. 'applicant' - Manufacturer / Applicant
 * 2. 'evaluator' - Legal Metrology Officer / Evaluator
 * 3. 'reviewer'  - Reviewer / Approving Authority
 * 4. 'admin'     - Administrator
 */

export const USER_PERSONAS = {
  applicant: {
    id: 'usr-applicant-01',
    role: 'applicant',
    roleTitle: 'Applicant / Manufacturer',
    name: 'Rajesh Sharma',
    organization: 'Essae-Teraoka Weighing Systems Pvt Ltd',
    email: 'rajesh.sharma@essae.example.com',
    licenseNumber: 'IND/LM/2026/MFG-001',
    avatar: 'RS',
    badgeColor: 'bg-emerald-900/60 text-emerald-300 border-emerald-700',
    defaultPath: 'applicant',
  },
  evaluator: {
    id: 'usr-evaluator-01',
    role: 'evaluator',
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
  const [currentRole, setCurrentRole] = useState(() => {
    return localStorage.getItem('nawi_active_role') || 'applicant';
  });

  const currentUser = USER_PERSONAS[currentRole] || USER_PERSONAS.applicant;

  const switchRole = (newRole) => {
    if (USER_PERSONAS[newRole]) {
      setCurrentRole(newRole);
      localStorage.setItem('nawi_active_role', newRole);
    }
  };

  const hasPermission = (permission) => {
    switch (permission) {
      case 'CREATE_APPLICATION':
      case 'EDIT_DRAFT':
      case 'SUBMIT_APPLICATION':
      case 'RESPOND_CORRECTION':
        return currentRole === 'applicant';

      case 'PERFORM_TESTS':
      case 'ENTER_OBSERVATIONS':
      case 'SUBMIT_EVALUATION':
      case 'REQUEST_EVALUATOR_CORRECTION':
        return currentRole === 'evaluator';

      case 'APPROVE_APPLICATION':
      case 'REJECT_APPLICATION':
      case 'REQUEST_REVIEWER_CORRECTION':
      case 'SIGN_REPORT':
        return currentRole === 'reviewer';

      case 'MANAGE_USERS':
      case 'MANAGE_RULES':
      case 'SYSTEM_CONFIG':
      case 'OVERSEE_ALL':
        return currentRole === 'admin';

      default:
        return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentRole,
        currentUser,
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
