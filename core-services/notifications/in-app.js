/**
 * Notifications — In-App Notifications
 *
 * Writes notification documents to Firestore for the frontend to consume.
 * Default collection: "user_notifications"
 *
 * Config:
 *   firebase functions:config:set notifications.in_app_collection="user_notifications"
 */

const admin = require("../lib/admin");

const DEFAULT_COLLECTION = "user_notifications";

function getCollection() {
  try {
    const functions = require("firebase-functions");
    return (
      functions.config().notifications?.in_app_collection || DEFAULT_COLLECTION
    );
  } catch (_) {
    return DEFAULT_COLLECTION;
  }
}

/**
 * Create an in-app notification for a user.
 *
 * @param {Object} opts
 * @param {string} opts.userId   - Recipient user ID
 * @param {string} opts.type     - Notification type (e.g. "new_booking", "payout_initiated")
 * @param {string} opts.title    - Short title
 * @param {string} opts.message  - Body text
 * @param {Object} [opts.data]   - Arbitrary data (booking_id, listing_id, etc.)
 * @returns {Promise<string>} The Firestore document ID
 */
async function notify({ userId, type, title, message, data }) {
  if (!userId || !type || !title || !message) {
    throw new Error("notify requires: userId, type, title, message");
  }

  const db = admin.firestore();
  const doc = await db.collection(getCollection()).add({
    user_uid: userId,
    type,
    title,
    message,
    ...data,
    created_at: admin.firestore.FieldValue.serverTimestamp(),
    read: false,
  });

  return doc.id;
}

/**
 * Create an admin notification (e.g. "listing needs review").
 *
 * @param {Object} opts
 * @param {string} opts.type     - Notification type
 * @param {string} opts.title    - Short title
 * @param {string} opts.message  - Body text
 * @param {Object} [opts.data]   - Arbitrary data
 * @returns {Promise<string>} The Firestore document ID
 */
async function notifyAdmins({ type, title, message, data }) {
  if (!type || !title || !message) {
    throw new Error("notifyAdmins requires: type, title, message");
  }

  const db = admin.firestore();
  const doc = await db.collection("admin_notifications").add({
    type,
    title,
    message,
    ...data,
    created_at: admin.firestore.FieldValue.serverTimestamp(),
    read: false,
  });

  return doc.id;
}

module.exports = { notify, notifyAdmins };
