/**
 * Notifications Service
 *
 * In-app notifications (Firestore), email queue, and HTML template builder.
 *
 * Usage in other service modules:
 *   const { notify, notifyAdmins, queueEmail, buildEmail } = require("../notifications");
 *
 * Config:
 *   firebase functions:config:set \
 *     notifications.email_collection="pending_emails" \
 *     notifications.in_app_collection="user_notifications"
 */

const { notify, notifyAdmins } = require("./in-app");
const { queueEmail } = require("./email-queue");
const { buildEmail } = require("./templates");

module.exports = { notify, notifyAdmins, queueEmail, buildEmail };
