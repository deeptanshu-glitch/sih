import AuditLog from '../models/AuditLog.js';

/**
 * Utility to log system actions to MongoDB AuditLog collection.
 * 
 * @param {Object} params
 * @param {Object} params.user - The user object from req.user or database
 * @param {String} params.action - Action string e.g. 'LOGIN', 'APPLICATION_SUBMITTED'
 * @param {String} params.entity - Entity name e.g. 'Evaluation', 'User', 'Instrument'
 * @param {String} params.entityId - Entity identifier
 * @param {Object} [params.details] - Extra metadata/payload
 * @param {Object} [params.req] - Express request object for IP and User-Agent
 */
export async function logAudit({
  user,
  action,
  actionType,
  entity = 'System',
  entityId = '',
  evaluationId = '',
  previousStatus = null,
  newStatus = null,
  remarks = '',
  details = {},
  req = null,
}) {
  try {
    const userId = user?.id || user?._id || user?.userId || 'system';
    const userRole = user?.role || 'system';
    const userEmail = user?.email || '';
    const userName = user?.name || user?.organization || 'Authorized Officer';

    const ipAddress = req?.ip || req?.headers?.['x-forwarded-for'] || req?.socket?.remoteAddress || '';
    const userAgent = req?.headers?.['user-agent'] || '';

    // Infer actionType if not provided
    const inferredActionType =
      actionType ||
      (action.toLowerCase().includes('submit')
        ? 'submission'
        : action.toLowerCase().includes('assign')
        ? 'assignment'
        : action.toLowerCase().includes('claim')
        ? 'claim'
        : action.toLowerCase().includes('test') || action.toLowerCase().includes('complete')
        ? 'test_completion'
        : action.toLowerCase().includes('approve')
        ? 'approval'
        : action.toLowerCase().includes('reject')
        ? 'rejection'
        : action.toLowerCase().includes('correction')
        ? 'review'
        : 'status_change');

    const entry = new AuditLog({
      userId,
      userName,
      userRole,
      userEmail,
      action,
      actionType: inferredActionType,
      entity,
      entityId: entityId ? entityId.toString() : '',
      evaluationId: (evaluationId || (entity === 'Evaluation' ? entityId : '')).toString(),
      previousStatus,
      newStatus,
      remarks: remarks || (typeof details === 'string' ? details : details?.notes || details?.remarks || ''),
      details: typeof details === 'object' ? details : { message: details },
      ipAddress,
      userAgent,
      timestamp: new Date(),
      status: 'SUCCESS',
    });

    await entry.save();
    return entry;
  } catch (err) {
    console.error('Failed to write audit log:', err.message);
    return null;
  }
}
