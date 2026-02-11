/**
 * Logging Service — writeAuditLog
 *
 * Callable Cloud Function for writing structured audit logs to Firestore.
 * Use for compliance, debugging, and operational visibility.
 */

const functions = require("firebase-functions");
const admin = require("../lib/admin");

exports.writeAuditLog = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "Must be authenticated to write audit logs.",
    );
  }

  const { action, resource, details } = data;

  if (!action) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "Missing required field: action",
    );
  }

  try {
    await admin.firestore().collection("audit_logs").add({
      action,
      resource: resource || null,
      details: details || {},
      userId: context.auth.uid,
      userEmail: context.auth.token.email || null,
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { success: true };
  } catch (error) {
    console.error("Error writing audit log:", error);
    throw new functions.https.HttpsError(
      "internal",
      "Failed to write audit log.",
    );
  }
});
