import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { logAudit } from '../utils/auditLogger.js';

const JWT_SECRET = process.env.JWT_SECRET || 'nawi_oiml_r76_secure_jwt_secret_2026';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

/**
 * Generate JWT token for user session
 */
export function generateToken(user) {
  const payload = {
    userId: user._id ? user._id.toString() : user.id,
    id: user._id ? user._id.toString() : user.id,
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

/**
 * Public User Registration / Signup API
 */
export async function signup(req, res, next) {
  try {
    const { email, password, name, organization, designation, role, phone, manufacturerId } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters long',
      });
    }

    // Check duplicate email
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: 'User with this email already exists',
      });
    }

    // Strict 4-role support: manufacturer, engineer, reviewer, admin
    const allowedRoles = ['manufacturer', 'engineer', 'reviewer', 'admin'];
    let userRole = 'manufacturer';

    if (designation) {
      const des = designation.toLowerCase().trim();
      if (allowedRoles.includes(des)) {
        userRole = des;
      } else if (des === 'applicant') {
        userRole = 'manufacturer';
      } else if (des === 'inspector' || des === 'evaluator') {
        userRole = 'engineer';
      } else if (des === 'approving_authority' || des === 'authority') {
        userRole = 'reviewer';
      }
    } else if (role) {
      const r = role.toLowerCase().trim();
      if (r === 'admin') {
        userRole = 'engineer'; // Security: block raw role escalation when designation missing
      } else if (allowedRoles.includes(r)) {
        userRole = r;
      } else if (r === 'applicant') {
        userRole = 'manufacturer';
      } else if (r === 'inspector' || r === 'evaluator') {
        userRole = 'engineer';
      } else if (r === 'approving_authority' || r === 'authority') {
        userRole = 'reviewer';
      }
    }

    const newUser = new User({
      email: email.toLowerCase().trim(),
      passwordHash: password, // Mongoose pre-save hook will hash this
      role: userRole,
      name: name || '',
      organization: organization || '',
      designation: designation || userRole,
      phone: phone || '',
      manufacturerId: manufacturerId || null,
      isActive: true,
    });

    await newUser.save();

    const token = generateToken(newUser);
    const safeUser = newUser.toSafeObject();

    await logAudit({
      user: newUser,
      action: 'USER_REGISTERED',
      entity: 'User',
      entityId: newUser._id,
      details: { email: newUser.email, role: newUser.role },
      req,
    });

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: safeUser,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * User Login API
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide email and password',
      });
    }

    // Find user and explicitly select passwordHash
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password',
      });
    }

    // Check if user is active
    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        error: 'Account has been deactivated. Please contact an administrator.',
      });
    }

    // Verify password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password',
      });
    }

    const token = generateToken(user);
    const safeUser = user.toSafeObject();

    await logAudit({
      user: user,
      action: 'LOGIN',
      entity: 'User',
      entityId: user._id,
      details: { email: user.email, role: user.role },
      req,
    });

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: safeUser,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get Current Authenticated User Profile API
 */
export async function getMe(req, res, next) {
  try {
    if (!req.user || (!req.user.id && !req.user.userId)) {
      return res.status(401).json({
        success: false,
        error: 'Not authenticated',
      });
    }

    const userId = req.user.id || req.user.userId;
    if (userId && typeof userId === 'string' && userId.match(/^[0-9a-fA-F]{24}$/)) {
      const user = await User.findById(userId);
      if (user) {
        return res.status(200).json({
          success: true,
          user: user.toSafeObject(),
        });
      }
    }

    return res.status(200).json({
      success: true,
      user: req.user,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Logout API
 */
export async function logout(req, res) {
  if (req.user) {
    await logAudit({
      user: req.user,
      action: 'LOGOUT',
      entity: 'User',
      entityId: req.user.id || req.user.userId,
      req,
    });
  }
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
}
