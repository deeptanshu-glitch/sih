import jwt from 'jsonwebtoken';
import User from '../models/User.js';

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
 * Public User Signup API
 * Accepts designation selection ('admin', 'reviewer', 'engineer'). Default: 'engineer'.
 */
export async function signup(req, res, next) {
  try {
    const { email, password, name, organization, designation, role } = req.body;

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

    // Determine user role: prioritize explicit designation from signup form
    const allowedRoles = ['admin', 'reviewer', 'engineer'];
    let userRole = 'engineer';

    if (designation && allowedRoles.includes(designation.toLowerCase().trim())) {
      userRole = designation.toLowerCase().trim();
    } else if (role && allowedRoles.includes(role.toLowerCase().trim()) && !designation) {
      // Security rule: plain 'role' payload without designation defaults to engineer
      userRole = 'engineer';
    }

    const newUser = new User({
      email: email.toLowerCase().trim(),
      passwordHash: password, // Mongoose pre-save hook will hash this
      role: userRole,
      name: name || '',
      organization: organization || '',
      designation: designation || userRole,
    });

    await newUser.save();

    const token = generateToken(newUser);
    const safeUser = newUser.toSafeObject();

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
    const user = await User.findById(userId);

    if (!user) {
      return res.status(200).json({
        success: true,
        user: req.user,
      });
    }

    return res.status(200).json({
      success: true,
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
}
