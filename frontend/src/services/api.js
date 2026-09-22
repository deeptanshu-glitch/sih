const API_BASE = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || '/api';

export const SEED_APPLICATIONS = [];

function getAuthHeaders() {
  const token = localStorage.getItem('nawi_jwt_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// --------------------------------------------------------------------------
// 1. Dashboard Statistics API
// --------------------------------------------------------------------------
export async function fetchDashboardStats() {
  try {
    const res = await fetch(`${API_BASE}/dashboard/stats`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      return data.data;
    }
  } catch (err) {
    console.error('Failed to fetch dashboard stats:', err.message);
  }
  return { role: 'admin', metrics: {} };
}

// --------------------------------------------------------------------------
// 2. User Management APIs (Admin)
// --------------------------------------------------------------------------
export async function fetchUsers(params = {}) {
  try {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/users?${query}`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      return data;
    }
  } catch (err) {
    console.error('Failed to fetch users:', err.message);
  }
  return { data: [], meta: { total: 0 } };
}

export async function createUser(userData) {
  const res = await fetch(`${API_BASE}/users`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(userData),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to create user');
  }
  return data.data;
}

export async function updateUser(id, userData) {
  const res = await fetch(`${API_BASE}/users/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(userData),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to update user');
  }
  return data.data;
}

export async function toggleUserStatus(id) {
  const res = await fetch(`${API_BASE}/users/${id}/status`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to toggle user status');
  }
  return data.data;
}

export async function deleteUser(id) {
  const res = await fetch(`${API_BASE}/users/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to delete user');
  }
  return data;
}

// --------------------------------------------------------------------------
// 3. Instrument Management APIs
// --------------------------------------------------------------------------
export async function fetchInstruments(params = {}) {
  try {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/instruments?${query}`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (res.ok && data.success && Array.isArray(data.data)) {
      return data.data;
    }
  } catch (err) {
    console.error('Failed to fetch instruments:', err.message);
  }
  return [];
}

export async function fetchMyInstruments() {
  try {
    const res = await fetch(`${API_BASE}/instruments/my`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (res.ok && data.success && Array.isArray(data.data)) {
      return data.data;
    }
  } catch (err) {
    console.error('Failed to fetch my instruments:', err.message);
  }
  return [];
}

export async function createInstrument(instrumentData) {
  const res = await fetch(`${API_BASE}/instruments`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(instrumentData),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to register instrument');
  }
  return data.data;
}

export async function deleteInstrument(id) {
  const res = await fetch(`${API_BASE}/instruments/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to delete instrument');
  }
  return data;
}

// --------------------------------------------------------------------------
// 4. Applications / Evaluations Lifecycle APIs
// --------------------------------------------------------------------------
export async function fetchApplications(params = {}) {
  try {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/evaluations?${query}`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (res.ok && data.success && Array.isArray(data.data)) {
      return data.data;
    }
  } catch (err) {
    console.error('Failed to fetch applications:', err.message);
  }
  return [];
}

export async function fetchEvaluationById(id) {
  try {
    const res = await fetch(`${API_BASE}/evaluations/${id}`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      return data.data;
    }
  } catch (err) {
    console.error('Failed to fetch evaluation by id:', err.message);
  }
  return null;
}

export async function createEvaluationSession(payload = {}) {
  const sanitized = { ...payload };
  if (!sanitized.applicationId) {
    delete sanitized.applicationId;
  }
  const res = await fetch(`${API_BASE}/evaluations`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(sanitized),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to create application draft');
  }
  return data.data;
}

export async function submitApplication(id) {
  const res = await fetch(`${API_BASE}/evaluations/${id}/submit`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to submit application');
  }
  return data.data;
}

export async function assignInspector(id, inspectorId, officerName) {
  const res = await fetch(`${API_BASE}/evaluations/${id}/assign`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ inspectorId, officerName }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to assign inspector');
  }
  return data.data;
}

export async function claimEvaluation(id) {
  const headers = getAuthHeaders();
  const payload = JSON.stringify({ id });

  // 1. Try PUT /api/evaluations/:id/claim
  try {
    const res = await fetch(`${API_BASE}/evaluations/${id}/claim`, {
      method: 'PUT',
      headers,
      body: payload,
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success) return data.data;
    }
  } catch (err) {}

  // 2. Try POST /api/evaluations/:id/claim
  try {
    const res = await fetch(`${API_BASE}/evaluations/${id}/claim`, {
      method: 'POST',
      headers,
      body: payload,
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success) return data.data;
    }
  } catch (err) {}

  // 3. Try PUT /api/applications/:id/claim
  try {
    const res = await fetch(`${API_BASE}/applications/${id}/claim`, {
      method: 'PUT',
      headers,
      body: payload,
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success) return data.data;
    }
  } catch (err) {}

  // 4. Try POST /api/applications/:id/claim
  try {
    const res = await fetch(`${API_BASE}/applications/${id}/claim`, {
      method: 'POST',
      headers,
      body: payload,
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success) return data.data;
    }
  } catch (err) {}

  // Final fetch to throw exact error message if all fail
  const res = await fetch(`${API_BASE}/evaluations/${id}/claim`, {
    method: 'PUT',
    headers,
    body: payload,
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to claim evaluation');
  }
  return data.data;
}

export async function fetchComplianceStatus(id) {
  try {
    const res = await fetch(`${API_BASE}/evaluations/${id}/compliance`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      return data.data;
    }
  } catch (err) {
    console.error('Failed to fetch compliance status:', err.message);
  }
  return null;
}

export async function calculateAndPersistTest(evaluationId, testType, observations, operator = 'Inspector') {
  const res = await fetch(`${API_BASE}/evaluations/${evaluationId}/tests/${testType}/calculate`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      observations,
      operator,
      persist: true,
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Test observation calculation failed');
  }
  return data.data;
}

export async function completeEvaluation(id, payload) {
  const body = typeof payload === 'string' ? { remarks: payload } : (payload || {});
  
  // Try PUT first
  try {
    const res = await fetch(`${API_BASE}/evaluations/${id}/complete`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success) return data.data;
    }
  } catch (err) {}

  // Try POST
  const res = await fetch(`${API_BASE}/evaluations/${id}/complete`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to complete evaluation');
  }
  return data.data;
}

export async function approveApplication(id, remarks) {
  const res = await fetch(`${API_BASE}/evaluations/${id}/approve`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ remarks }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to approve application');
  }
  return data.data;
}

export async function rejectApplication(id, remarks) {
  const res = await fetch(`${API_BASE}/evaluations/${id}/reject`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ remarks }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to reject application');
  }
  return data.data;
}

export async function requestCorrection(id, notes) {
  const res = await fetch(`${API_BASE}/evaluations/${id}/request-correction`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ notes }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to request correction');
  }
  return data.data;
}

export async function submitCorrectionResponse(id, response) {
  const res = await fetch(`${API_BASE}/evaluations/${id}/correction-response`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ response }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to submit correction response');
  }
  return data.data;
}

// --------------------------------------------------------------------------
// 5. Audit Logs & Notifications APIs
// --------------------------------------------------------------------------
export async function fetchAuditLogs(params = {}) {
  try {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/audit-logs?${query}`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      return data;
    }
  } catch (err) {
    console.error('Failed to fetch audit logs:', err.message);
  }
  return { data: [], meta: { total: 0 } };
}

export async function fetchNotifications() {
  try {
    const res = await fetch(`${API_BASE}/notifications`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      return {
        success: true,
        unreadCount: data.unreadCount || 0,
        notifications: data.data || [],
        data: data.data || [],
      };
    }
  } catch (err) {
    console.error('Failed to fetch notifications:', err.message);
  }
  return { success: false, data: [], notifications: [], unreadCount: 0 };
}

export async function markNotificationAsRead(id) {
  try {
    const res = await fetch(`${API_BASE}/notifications/${id}/read`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
    });
    return await res.json();
  } catch (err) {
    console.error('Failed to mark notification as read:', err.message);
  }
}

export const markNotificationRead = markNotificationAsRead;

export async function markAllNotificationsRead() {
  try {
    const res = await fetch(`${API_BASE}/notifications/all/read`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
    });
    return await res.json();
  } catch (err) {
    console.error('Failed to mark all notifications as read:', err.message);
  }
}

// --------------------------------------------------------------------------
// 6. Report Generation & OIML Rule APIs
// --------------------------------------------------------------------------
export async function generateReport(id) {
  const res = await fetch(`${API_BASE}/evaluations/${id}/generate-report`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to generate official report');
  }
  return data.data;
}

export async function generateOfficialReport(evaluationId) {
  return await generateReport(evaluationId);
}

export async function fetchReportPreviewData(evaluationId) {
  const res = await fetch(`${API_BASE}/evaluations/${evaluationId}/report/data`, {
    headers: getAuthHeaders(),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to fetch report preview data');
  }
  return data.data;
}

export async function signEvaluationReport(evaluationId, signatureData) {
  const res = await fetch(`${API_BASE}/evaluations/${evaluationId}/sign-report`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(signatureData),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to sign report');
  }
  return data.data;
}

export async function uploadEvaluationAttachment(evaluationId, formData) {
  const token = localStorage.getItem('nawi_jwt_token');
  const res = await fetch(`${API_BASE}/evaluations/${evaluationId}/attachments`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to upload attachment');
  }
  return data.data;
}

export function getPdfReportUrl(evaluationId) {
  return `${API_BASE}/evaluations/${evaluationId}/report/pdf`;
}

export function getDocxReportUrl(evaluationId) {
  return `${API_BASE}/evaluations/${evaluationId}/report/docx`;
}

export async function fetchOimlRules() {
  try {
    const res = await fetch(`${API_BASE}/compliance/rules`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      return data.data;
    }
  } catch (err) {
    console.error('Failed to fetch OIML rules:', err.message);
  }
  return [];
}

export async function updateOimlRule(ruleId, updates) {
  const res = await fetch(`${API_BASE}/compliance/rules/${ruleId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(updates),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to update OIML rule');
  }
  return data.data;
}

export async function fetchTestApplicability(instrumentId, evaluationType, instrumentObj) {
  try {
    const res = await fetch(`${API_BASE}/compliance/test-applicability`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        instrumentId,
        evaluationType,
        instrument: instrumentObj,
      }),
    });
    const data = await res.json();
    if (res.ok && data.success && data.data) {
      return data.data;
    }
  } catch (err) {
    console.warn('Applicability API fallback:', err.message);
  }

  const isTypeApproval = evaluationType === 'pattern_approval' || evaluationType === 'typeApproval';
  const isInitial = evaluationType === 'initial_verification' || evaluationType === 'initialVerification';

  return {
    instrumentId,
    evaluationType,
    totalTests: 14,
    applicableCount: isTypeApproval ? 14 : isInitial ? 5 : 4,
    tests: [
      { testType: 'accuracy', name: 'Weighing Performance Test', applicable: true, reason: 'Mandatory for all NAWI instruments' },
      { testType: 'repeatability', name: 'Repeatability Test', applicable: true, reason: 'Mandatory metrological verification' },
      { testType: 'eccentricity', name: 'Eccentricity Test', applicable: true, reason: 'Mandatory off-center load verification' },
      { testType: 'discrimination', name: 'Discrimination Test', applicable: isTypeApproval || isInitial, reason: 'Mandatory for indicating instruments' },
      { testType: 'warm_up', name: 'Warm-up Test', applicable: isTypeApproval, reason: 'Pattern approval test for electronic instruments' },
      { testType: 'zero_setting', name: 'Zero-Setting & Tracking Test', applicable: true, reason: 'Standard zeroing check' },
      { testType: 'tare', name: 'Tare Mechanism Accuracy Test', applicable: true, reason: 'Tare verification' },
      { testType: 'creep', name: 'Creep Test', applicable: isTypeApproval, reason: 'Pattern approval static loading test' },
      { testType: 'zero_return', name: 'Zero Return Test', applicable: isTypeApproval, reason: 'Post-creep zero return check' },
      { testType: 'temperature', name: 'Static Temperature Test', applicable: isTypeApproval, reason: 'Chamber temperature test' },
      { testType: 'temperature_effect_zero', name: 'Temperature Effect on Zero', applicable: isTypeApproval, reason: 'Thermal zero stability test' },
      { testType: 'tilt', name: 'Tilting Test', applicable: isTypeApproval, reason: 'Pattern approval influence test' },
      { testType: 'power_supply', name: 'Power Supply Variation Test', applicable: isTypeApproval, reason: 'Voltage fluctuation test' },
      { testType: 'span_stability', name: 'Span Stability Test', applicable: isTypeApproval, reason: '28-day drift evaluation' },
    ],
  };
}

export async function fetchOverallVerdict(evaluationId) {
  try {
    const res = await fetch(`${API_BASE}/evaluations/${evaluationId}/overall-verdict`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      return data.data;
    }
  } catch (err) {
    console.error('Failed to fetch overall verdict:', err.message);
  }
  return { overallVerdict: 'INCOMPLETE', totalApplicable: 0, testSummary: [] };
}

// --------------------------------------------------------------------------
// 9. AI & Intelligent Assistance Suite APIs
// --------------------------------------------------------------------------

export async function askAiAssistant({ query, message, context = {} }) {
  const text = query || message || '';
  let res = await fetch(`${API_BASE}/ai/assistant`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ query: text, message: text, context }),
  });

  if (res.status === 404) {
    res = await fetch(`${API_BASE}/ai/chat`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ query: text, message: text, context }),
    });
  }

  const data = await res.json();
  if (!res.ok || (!data.success && !data.reply && !data.answer)) {
    throw new Error(data.error || 'Failed to query AI Legal Metrology Assistant');
  }
  return data;
}

export async function extractDocumentDataViaAI(fileOrPayload) {
  let res;
  if (fileOrPayload instanceof File || fileOrPayload instanceof Blob) {
    const formData = new FormData();
    formData.append('file', fileOrPayload);
    const token = localStorage.getItem('nawi_jwt_token');
    res = await fetch(`${API_BASE}/ai/extract-ocr`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
  } else {
    res = await fetch(`${API_BASE}/ai/extract-ocr`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(fileOrPayload || {}),
    });
  }
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to perform AI document analysis');
  }
  return data;
}

export async function fetchAiRecommendedTests(instrument, evaluationType = 'pattern_approval') {
  const res = await fetch(`${API_BASE}/ai/recommend-tests`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ instrument, evaluationType }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to fetch AI test recommendations');
  }
  return data;
}

// --------------------------------------------------------------------------
// 9. Digital Government & Public Verification APIs
// --------------------------------------------------------------------------
export async function verifyPublicCertificate(reportId) {
  const cleanId = encodeURIComponent(reportId.trim());
  const res = await fetch(`${API_BASE}/public/verify/${cleanId}`);
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Public verification record not found or invalid ID.');
  }
  return data.data;
}

export async function fetchVaultDocuments(evaluationId) {
  const res = await fetch(`${API_BASE}/evaluations/${evaluationId}/documents`, {
    headers: getAuthHeaders(),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to fetch vault documents');
  }
  return data.data || [];
}

export async function uploadVaultDocument(evaluationId, { documentType, notes, file, fileName, fileUrl, fileSize }) {
  let res;
  if (file instanceof File || file instanceof Blob) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('documentType', documentType || 'Technical Specification');
    if (notes) formData.append('notes', notes);

    const token = localStorage.getItem('nawi_jwt_token');
    res = await fetch(`${API_BASE}/evaluations/${evaluationId}/documents`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
  } else {
    res = await fetch(`${API_BASE}/evaluations/${evaluationId}/documents`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        documentType: documentType || 'Technical Specification',
        notes: notes || '',
        fileName: fileName || 'specification.pdf',
        fileUrl: fileUrl || `/uploads/docs/${Date.now()}.pdf`,
        fileSize: fileSize || 102400,
      }),
    });
  }

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to upload document to vault');
  }
  return data.data;
}

export async function updateVaultDocumentStatus(evaluationId, docId, lifecycleStatus) {
  const res = await fetch(`${API_BASE}/evaluations/${evaluationId}/documents/${docId}/status`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify({ lifecycleStatus }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to update document lifecycle status');
  }
  return data.data;
}

// --------------------------------------------------------------------------
// 10. Audit History & Role-Based Notifications APIs
// --------------------------------------------------------------------------
export async function fetchEvaluationAuditLogs(evaluationId) {
  try {
    const res = await fetch(`${API_BASE}/evaluations/${evaluationId}/audit-logs`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (res.ok && data.success && Array.isArray(data.data)) {
      return data.data;
    }
  } catch (err) {
    console.warn('Failed to fetch evaluation audit logs:', err.message);
  }
  return [];
}




