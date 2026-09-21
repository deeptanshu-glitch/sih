/**
 * Sanitizes input objects to prevent NoSQL query injection attacks.
 * Recursively cleans keys starting with '$' or containing '.' in req.body, req.query, and req.params.
 */
function cleanObject(obj) {
  if (!obj || typeof obj !== 'object') return obj;

  if (Array.isArray(obj)) {
    return obj.map(cleanObject);
  }

  const cleaned = {};
  for (const key of Object.keys(obj)) {
    // Strip leading '$' or forbidden '.'
    const safeKey = key.replace(/^\$+/g, '').replace(/\./g, '_');
    const value = obj[key];

    if (value && typeof value === 'object') {
      cleaned[safeKey] = cleanObject(value);
    } else if (typeof value === 'string') {
      cleaned[safeKey] = value.trim();
    } else {
      cleaned[safeKey] = value;
    }
  }
  return cleaned;
}

export function sanitizeInput(req, res, next) {
  if (req.body) {
    req.body = cleanObject(req.body);
  }
  if (req.params) {
    req.params = cleanObject(req.params);
  }
  // Note: Express 5 req.query is read-only in some modes, so mutate safely
  if (req.query) {
    try {
      const sanitizedQuery = cleanObject(req.query);
      for (const k of Object.keys(req.query)) {
        delete req.query[k];
      }
      Object.assign(req.query, sanitizedQuery);
    } catch (e) {
      // Continue if query is locked
    }
  }
  next();
}

export default sanitizeInput;
