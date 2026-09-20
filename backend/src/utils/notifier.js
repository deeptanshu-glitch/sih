import Notification from '../models/Notification.js';

/**
 * Dispatches an in-app notification to a user.
 * 
 * @param {Object} params
 * @param {String|ObjectId} params.recipient - User ID
 * @param {String} [params.recipientRole] - Role of recipient
 * @param {String} params.type - Notification type enum
 * @param {String} params.title - Short title
 * @param {String} params.message - Descriptive text
 * @param {String} [params.entityType] - Target entity
 * @param {String} [params.entityId] - Target entity ID
 */
export async function sendNotification({
  recipient,
  recipientRole = 'all',
  type = 'SYSTEM_ALERT',
  title,
  message,
  entityType = 'Evaluation',
  entityId = '',
}) {
  try {
    if (!recipient) return null;

    const notif = new Notification({
      recipient,
      recipientRole,
      type,
      title,
      message,
      entityType,
      entityId: entityId ? entityId.toString() : '',
    });

    await notif.save();
    return notif;
  } catch (err) {
    console.error('Failed to dispatch notification:', err.message);
    return null;
  }
}
