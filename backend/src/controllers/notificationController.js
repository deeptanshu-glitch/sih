import Notification from '../models/Notification.js';

/**
 * Get in-app notifications for the logged in user
 */
export async function getNotifications(req, res, next) {
  try {
    const userId = req.user?.id || req.user?.userId;
    const userRole = req.user?.role || 'inspector';

    const notifications = await Notification.find({
      $or: [
        { recipient: userId },
        { recipientRole: userRole },
        { recipientRole: 'all' },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(30);

    const unreadCount = await Notification.countDocuments({
      $or: [
        { recipient: userId },
        { recipientRole: userRole },
        { recipientRole: 'all' },
      ],
      isRead: false,
    });

    return res.status(200).json({
      success: true,
      unreadCount,
      data: notifications,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Mark notification as read
 */
export async function markAsRead(req, res, next) {
  try {
    const { id } = req.params;

    if (id === 'all') {
      const userId = req.user?.id || req.user?.userId;
      await Notification.updateMany(
        { recipient: userId, isRead: false },
        { $set: { isRead: true, readAt: new Date() } }
      );
      return res.status(200).json({
        success: true,
        message: 'All notifications marked as read',
      });
    }

    const notification = await Notification.findByIdAndUpdate(
      id,
      { isRead: true, readAt: new Date() },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      data: notification,
    });
  } catch (error) {
    next(error);
  }
}
