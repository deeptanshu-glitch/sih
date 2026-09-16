/**
 * Authentication & Authorization Integration Middleware
 * Interfaces with Member 6's authentication module.
 * Provides graceful passthrough if Member 6 has not yet configured JWT tokens.
 */

export function authenticate(req, res, next) {
  // If Member 6 has already attached a user via earlier middleware, proceed
  if (req.user) {
    return next();
  }

  // If Authorization header is provided, basic extraction hook
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    // Member 6 token verification hook can be placed here
    req.user = {
      id: 'system-user',
      role: 'engineer', // Default working role
    };
  }

  // In development / test or unauthenticated state before Member 6 deploys JWT, allow transparent execution
  next();
}

export function authorize(roles = []) {
  return (req, res, next) => {
    // If roles specified and req.user exists with a role
    if (roles.length > 0 && req.user && req.user.role && !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Access denied. Requires one of roles: [${roles.join(', ')}]`,
      });
    }
    next();
  };
}
