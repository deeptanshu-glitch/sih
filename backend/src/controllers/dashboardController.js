import User from '../models/User.js';
import Instrument from '../models/Instrument.js';
import Evaluation from '../models/Evaluation.js';
import Manufacturer from '../models/Manufacturer.js';

/**
 * Dynamic Dashboard Statistics Endpoint
 * Returns real counts from MongoDB tailored to the user's role.
 */
export async function getDashboardStats(req, res, next) {
  try {
    const role = req.user?.role || 'admin';
    const userId = req.user?.id || req.user?.userId;

    if (role === 'admin') {
      const [
        totalUsers,
        totalInstruments,
        totalApplications,
        pendingEvaluations,
        pendingReviews,
        approved,
        rejected,
        recentApplications,
      ] = await Promise.all([
        User.countDocuments(),
        Instrument.countDocuments(),
        Evaluation.countDocuments(),
        Evaluation.countDocuments({ status: { $in: ['SUBMITTED', 'UNDER_EVALUATION'] } }),
        Evaluation.countDocuments({ status: { $in: ['PENDING_REVIEW', 'UNDER_REVIEW'] } }),
        Evaluation.countDocuments({ status: 'APPROVED' }),
        Evaluation.countDocuments({ status: 'REJECTED' }),
        Evaluation.find()
          .populate({ path: 'instrumentId', populate: { path: 'manufacturerId' } })
          .sort({ createdAt: -1 })
          .limit(5),
      ]);

      return res.status(200).json({
        success: true,
        data: {
          role: 'admin',
          metrics: {
            totalUsers,
            totalInstruments,
            totalApplications,
            pendingEvaluations,
            pendingReviews,
            approved,
            rejected,
          },
          recentApplications,
        },
      });
    }

    if (role === 'manufacturer') {
      const userMfr = await Manufacturer.findOne({
        $or: [
          { 'contactDetails.email': req.user.email },
          { name: req.user.organization || req.user.name },
        ],
      });

      const instQuery = {
        $or: [
          { createdBy: userId },
          ...(userMfr ? [{ manufacturerId: userMfr._id }] : []),
        ],
      };

      const appQuery = {
        $or: [
          { createdBy: userId },
          { applicantEmail: req.user.email },
        ],
      };

      const [
        ownInstruments,
        totalApplications,
        drafts,
        submitted,
        underEvaluation,
        pendingReview,
        approved,
        rejected,
        correctionRequired,
        myApplications,
      ] = await Promise.all([
        Instrument.countDocuments(instQuery),
        Evaluation.countDocuments(appQuery),
        Evaluation.countDocuments({ ...appQuery, status: 'DRAFT' }),
        Evaluation.countDocuments({ ...appQuery, status: 'SUBMITTED' }),
        Evaluation.countDocuments({ ...appQuery, status: { $in: ['UNDER_EVALUATION', 'TESTING', 'IN_PROGRESS'] } }),
        Evaluation.countDocuments({ ...appQuery, status: { $in: ['PENDING_REVIEW', 'UNDER_REVIEW'] } }),
        Evaluation.countDocuments({ ...appQuery, status: 'APPROVED' }),
        Evaluation.countDocuments({ ...appQuery, status: 'REJECTED' }),
        Evaluation.countDocuments({ ...appQuery, status: 'CORRECTION_REQUIRED' }),
        Evaluation.find(appQuery)
          .populate({ path: 'instrumentId', populate: { path: 'manufacturerId' } })
          .sort({ updatedAt: -1 })
          .limit(5),
      ]);

      return res.status(200).json({
        success: true,
        data: {
          role: 'manufacturer',
          metrics: {
            ownInstruments,
            totalApplications,
            drafts,
            submitted,
            underEvaluation,
            pendingReview,
            approved,
            rejected,
            correctionRequired,
          },
          myApplications,
        },
      });
    }

    if (role === 'inspector') {
      const assignedQuery = { assignedInspectorId: userId };
      const [
        assigned,
        pending,
        inProgress,
        completed,
        myAssignedEvaluations,
      ] = await Promise.all([
        Evaluation.countDocuments(assignedQuery),
        Evaluation.countDocuments({ ...assignedQuery, status: 'UNDER_EVALUATION' }),
        Evaluation.countDocuments({ ...assignedQuery, status: { $in: ['TESTING', 'IN_PROGRESS'] } }),
        Evaluation.countDocuments({ ...assignedQuery, status: { $in: ['PENDING_REVIEW', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'] } }),
        Evaluation.find(assignedQuery)
          .populate({ path: 'instrumentId', populate: { path: 'manufacturerId' } })
          .sort({ updatedAt: -1 })
          .limit(5),
      ]);

      return res.status(200).json({
        success: true,
        data: {
          role: 'inspector',
          metrics: {
            assigned,
            pending,
            inProgress,
            completed,
          },
          myAssignedEvaluations,
        },
      });
    }

    if (role === 'approving_authority') {
      const [
        pendingReview,
        approved,
        rejected,
        correctionRequired,
        totalReviewed,
        pendingApplications,
      ] = await Promise.all([
        Evaluation.countDocuments({ status: { $in: ['PENDING_REVIEW', 'UNDER_REVIEW'] } }),
        Evaluation.countDocuments({ status: 'APPROVED' }),
        Evaluation.countDocuments({ status: 'REJECTED' }),
        Evaluation.countDocuments({ status: 'CORRECTION_REQUIRED' }),
        Evaluation.countDocuments({ status: { $in: ['APPROVED', 'REJECTED'] } }),
        Evaluation.find({ status: { $in: ['PENDING_REVIEW', 'UNDER_REVIEW'] } })
          .populate({ path: 'instrumentId', populate: { path: 'manufacturerId' } })
          .sort({ updatedAt: -1 })
          .limit(5),
      ]);

      return res.status(200).json({
        success: true,
        data: {
          role: 'approving_authority',
          metrics: {
            pendingReview,
            approved,
            rejected,
            correctionRequired,
            totalReviewed,
          },
          pendingApplications,
        },
      });
    }

    return res.status(200).json({
      success: true,
      data: { role, metrics: {} },
    });
  } catch (error) {
    next(error);
  }
}
