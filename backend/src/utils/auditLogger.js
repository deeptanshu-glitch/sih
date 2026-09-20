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
export async function logAudit({ user, action, entity = 'System', entityId = '', details = {}, req = null }) {
  try {
    const userId = user?.id || user?._id || user?.userId || 'system';
    const userRole = user?.role || 'system';
    const userEmail = user?.email || '';

    const ipAddress = req?.ip || req?.headers?.['x-forwarded-for'] || req?.socket?.remoteAddress || '';
    const userAgent = req?.headers?.['user-agent'] || '';

    const entry = new AuditLog({
      userId,
      userRole,
      userEmail,
      action,
      entity,
      entityId: entityId ? entityId.toString() : '',
      details,
      ipAddress,
      userAgent,
      status: 'SUCCESS',
    });

    await entry.save();
    return entry;
  } catch (err) {
    console.error('Failed to write audit log:', err.message);
    return null;
  }
}
