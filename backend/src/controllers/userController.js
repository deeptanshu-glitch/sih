import User from '../models/User.js';
import { logAudit } from '../utils/auditLogger.js';

/**
 * Get all users with search, role filter, status filter, and pagination (Admin only)
 */
export async function getUsers(req, res, next) {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const { role, status, search } = req.query;

    const query = {};

    if (role && role !== 'all') {
      const lower = role.toLowerCase().trim();
      if (lower === 'inspector' || lower === 'engineer') {
        query.role = { $in: ['inspector', 'engineer'] };
      } else if (lower === 'approving_authority' || lower === 'reviewer') {
        query.role = { $in: ['approving_authority', 'reviewer'] };
      } else if (lower === 'manufacturer' || lower === 'applicant') {
        query.role = { $in: ['manufacturer', 'applicant'] };
      } else {
        query.role = lower;
      }
    }

    if (status !== undefined && status !== 'all') {
      query.isActive = status === 'active' || status === 'true';
    }

    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { organization: searchRegex },
        { designation: searchRegex },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
    ]);

    const sanitizedUsers = users.map((u) => {
      const { passwordHash, __v, ...rest } = u;
      return rest;
    });

    return res.status(200).json({
      success: true,
      data: sanitizedUsers,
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

/**
 * Get single user by ID
 */
export async function getUserById(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Create a new user (Admin only)
 */
export async function createUser(req, res, next) {
  try {
    const { email, password, name, role, organization, designation, phone, isActive } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required',
      });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'User with this email already exists',
      });
    }

    const newUser = new User({
      email: email.toLowerCase().trim(),
      passwordHash: password,
      role: role || 'inspector',
      name: name || '',
      organization: organization || '',
      designation: designation || '',
      phone: phone || '',
      isActive: isActive !== undefined ? isActive : true,
    });

    await newUser.save();

    await logAudit({
      user: req.user,
      action: 'USER_CREATED',
      entity: 'User',
      entityId: newUser._id,
      details: { email: newUser.email, role: newUser.role },
      req,
    });

    return res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: newUser.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update user details
 */
export async function updateUser(req, res, next) {
  try {
    const { name, role, organization, designation, phone, isActive, password } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    if (name !== undefined) user.name = name;
    if (role !== undefined) user.role = role;
    if (organization !== undefined) user.organization = organization;
    if (designation !== undefined) user.designation = designation;
    if (phone !== undefined) user.phone = phone;
    if (isActive !== undefined) user.isActive = isActive;
    if (password && password.length >= 6) {
      user.passwordHash = password;
    }

    await user.save();

    await logAudit({
      user: req.user,
      action: 'USER_UPDATED',
      entity: 'User',
      entityId: user._id,
      details: { role: user.role, isActive: user.isActive },
      req,
    });

    return res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Toggle user active/inactive status
 */
export async function toggleUserStatus(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    user.isActive = !user.isActive;
    await user.save();

    await logAudit({
      user: req.user,
      action: user.isActive ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
      entity: 'User',
      entityId: user._id,
      details: { email: user.email, isActive: user.isActive },
      req,
    });

    return res.status(200).json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      data: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete user (Admin only)
 */
export async function deleteUser(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    // Protect self-deletion
    if (req.user?.id === user._id.toString()) {
      return res.status(400).json({
        success: false,
        error: 'Admin cannot delete their own account',
      });
    }

    await User.findByIdAndDelete(req.params.id);

    await logAudit({
      user: req.user,
      action: 'USER_DELETED',
      entity: 'User',
      entityId: user._id,
      details: { email: user.email },
      req,
    });

    return res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}
