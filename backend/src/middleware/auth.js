/**
 * Authentication & Authorization Integration Middleware
 * Interfaces with Member 6's authentication module.
 * Provides graceful passthrough if Member 6 has not yet configured JWT tokens.
 */

export function authenticate(req, res, next) {
  if (req.user) {
    return next();
  }

  // Check custom role header or authorization header
  const explicitRole = req.headers['x-user-role'];
  const authHeader = req.headers.authorization;

  let role = explicitRole || 'engineer';
  let userId = 'system-user';

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.replace('Bearer ', '').trim();
    if (token.includes('admin')) role = 'admin';
    else if (token.includes('reviewer')) role = 'reviewer';
    else if (token.includes('evaluator') || token.includes('officer')) role = 'evaluator';
    else if (token.includes('applicant')) role = 'applicant';
  }

  // Normalize aliases
  if (role === 'officer' || role === 'engineer') role = 'evaluator';

  req.user = {
    id: userId,
    role: role,
  };

  next();
}

export function authorize(roles = []) {
  return (req, res, next) => {
    if (!roles || roles.length === 0) return next();

    const currentRole = req.user?.role;
    // Map evaluator <-> engineer for backwards compatibility
    const normalizedRoles = roles.map(r => r === 'engineer' ? 'evaluator' : r);
    const normalizedCurrent = currentRole === 'engineer' ? 'evaluator' : currentRole;

    if (normalizedCurrent && !normalizedRoles.includes(normalizedCurrent) && !normalizedRoles.includes('all')) {
      return res.status(403).json({
        success: false,
        error: `Access denied. Requires one of roles: [${roles.join(', ')}]`,
      });
    }
    next();
  };
}
