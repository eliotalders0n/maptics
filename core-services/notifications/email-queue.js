/**
 * Notifications — Email Queue
 *
 * Writes email jobs to a Firestore collection (default: "pending_emails").
 * A separate process (Firebase Extension "Trigger Email" or a scheduled
 * function) picks them up and delivers via SendGrid / SMTP.
 *
 * This keeps Cloud Functions fast — they queue the email and return
 * immediately instead of waiting for the SMTP round-trip.
 *
 * Config:
 *   firebase functions:config:set notifications.email_collection="pending_emails"
 */

const admin = require("../lib/admin");

const DEFAULT_COLLECTION = "pending_emails";

function getCollection() {
  try {
    const functions = require("firebase-functions");
    return (
      functions.config().notifications?.email_collection || DEFAULT_COLLECTION
    );
  } catch (_) {
    return DEFAULT_COLLECTION;
  }
}

/**
 * Queue an email for delivery.
 *
 * @param {Object} opts
 * @param {string} opts.to              - Recipient email address
 * @param {string} opts.subject         - Email subject line
 * @param {string} opts.html            - HTML body
 * @param {Array}  [opts.attachments]   - Array of { filename, content (base64), contentType }
 * @param {Object} [opts.metadata]      - Arbitrary metadata stored alongside the email
 * @returns {Promise<string>} The Firestore document ID of the queued email
 */
async function queueEmail({ to, subject, html, attachments, metadata }) {
  if (!to || !subject || !html) {
    throw new Error("queueEmail requires: to, subject, html");
  }

  const db = admin.firestore();
  const message = { subject, html };

  if (attachments && attachments.length > 0) {
    message.attachments = attachments.map((a) => ({
      filename: a.filename,
      content: a.content,
      encoding: a.encoding || "base64",
      contentType: a.contentType || "application/octet-stream",
    }));
  }

  const doc = await db.collection(getCollection()).add({
    to,
    message,
    ...metadata,
    created_at: admin.firestore.FieldValue.serverTimestamp(),
    status: "queued",
  });

  return doc.id;
}

module.exports = { queueEmail };
