import AuditLog from '../models/AuditLog.js';

/**
 * Get Audit Logs with search, filter, and pagination (Admin only)
 */
export async function getAuditLogs(req, res, next) {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const { action, entity, userRole, search } = req.query;
    const query = {};

    if (action && action !== 'all') query.action = action;
    if (entity && entity !== 'all') query.entity = entity;
    if (userRole && userRole !== 'all') query.userRole = userRole;

    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { userEmail: searchRegex },
        { action: searchRegex },
        { entity: searchRegex },
        { entityId: searchRegex },
      ];
    }

    const [logs, total] = await Promise.all([
      AuditLog.find(query)
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      AuditLog.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      data: logs,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
}
