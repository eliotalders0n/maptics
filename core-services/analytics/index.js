/**
 * Analytics Service — trackEvent
 *
 * Callable Cloud Function stub for server-side event tracking.
 * Wire PostHog, Mixpanel, or your provider in place of the TODO.
 */

const functions = require("firebase-functions");
const admin = require("../lib/admin");

exports.trackEvent = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "Must be authenticated to track events.",
    );
  }

  const { event, properties } = data;

  if (!event) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "Missing required field: event",
    );
  }

  try {
    // TODO: Replace with PostHog server-side SDK or your analytics provider
    console.log(`TRACK → ${event}`, properties);

    await admin.firestore().collection("analytics_events").add({
      event,
      properties: properties || {},
      userId: context.auth.uid,
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { success: true };
  } catch (error) {
    console.error("Error tracking event:", error);
    throw new functions.https.HttpsError(
      "internal",
      "Failed to track event.",
    );
  }
});
