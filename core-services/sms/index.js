/**
 * SMS Service — sendSms
 *
 * Callable Cloud Function stub for sending SMS.
 * Wire your provider (Twilio, Africa's Talking, etc.) in place of the TODO.
 */

const functions = require("firebase-functions");
const admin = require("../lib/admin");

exports.sendSms = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "Must be authenticated to send SMS.",
    );
  }

  const { to, message } = data;

  if (!to || !message) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "Missing required fields: to, message",
    );
  }

  try {
    // TODO: Replace with your SMS provider (Twilio, Africa's Talking, etc.)
    console.log(`SMS → ${to}: ${message}`);

    await admin.firestore().collection("sms_logs").add({
      to,
      message,
      sentBy: context.auth.uid,
      sentAt: admin.firestore.FieldValue.serverTimestamp(),
      status: "sent",
    });

    return { success: true };
  } catch (error) {
    console.error("Error sending SMS:", error);
    throw new functions.https.HttpsError(
      "internal",
      "Failed to send SMS.",
    );
  }
});
