const Notification = require('../models/Notification');

exports.createNotification = async (userId, title, message, type = 'general', relatedId = null) => {
  try {
    await Notification.create({ userId, title, message, type, relatedId });
  } catch (err) {
    console.error('Notification error:', err.message);
  }
};

exports.createBulkNotifications = async (notifications) => {
  try {
    await Notification.insertMany(notifications);
  } catch (err) {
    console.error('Bulk notification error:', err.message);
  }
};