/**
 * AppSet Core Services — Firebase Cloud Functions Entry Point
 *
 * Each service module exports one or more callable Cloud Functions.
 * Enable or disable services by commenting out the relevant lines.
 *
 * Deployment:
 *   firebase deploy --only functions
 *
 * Required config (one-time):
 *   firebase functions:secrets:set LENCO_SECRET_KEY
 *   firebase functions:config:set \
 *     sendgrid.api_key="SG.xxxx" \
 *     app.name="Your App" \
 *     app.email="noreply@yourdomain.com" \
 *     payments.currency="ZMW" \
 *     payments.country_code="260" \
 *     payments.ref_prefix="APP" \
 *     payments.min_payout="5" \
 *     verification.max_attempts="3" \
 *     verification.lockout_hours="24" \
 *     notifications.email_collection="pending_emails" \
 *     notifications.in_app_collection="user_notifications"
 */

const { setGlobalOptions } = require("firebase-functions");

// Limit max concurrent function instances
setGlobalOptions({ maxInstances: 10 });

// ---------------------------------------------------------------
// Service imports
// ---------------------------------------------------------------

const auth = require("./auth");
const email = require("./email");
const sms = require("./sms");
const mobileMoney = require("./mobile-money");
const logging = require("./logging");
const analytics = require("./analytics");
const payments = require("./payments");
const storage = require("./storage");
const verification = require("./verification");
// notifications & documents are used internally by other modules,
// not exported as callable functions themselves.
// triggers are wired per-app — see triggers/index.js for the factory.

// ---------------------------------------------------------------
// Auth service
// ---------------------------------------------------------------
exports.createUser = auth.createUser;

// ---------------------------------------------------------------
// Email service
// ---------------------------------------------------------------
exports.sendResponseEmail = email.sendResponseEmail;

// ---------------------------------------------------------------
// SMS service (stub — wire your provider)
// ---------------------------------------------------------------
exports.sendSms = sms.sendSms;

// ---------------------------------------------------------------
// Mobile money — Lenco Pay collections for direct MoMo charges
// ---------------------------------------------------------------
exports.chargeMobileMoney = mobileMoney.chargeMobileMoney;
exports.checkMomoStatus = mobileMoney.checkMomoStatus;

// ---------------------------------------------------------------
// Logging service
// ---------------------------------------------------------------
exports.writeAuditLog = logging.writeAuditLog;

// ---------------------------------------------------------------
// Analytics service (stub — wire PostHog or your provider)
// ---------------------------------------------------------------
exports.trackEvent = analytics.trackEvent;

// ---------------------------------------------------------------
// Payments service — Lenco Pay (collections + payouts)
// ---------------------------------------------------------------
exports.initiatePayment = payments.initiatePayment;
exports.checkPaymentStatus = payments.checkPaymentStatus;
exports.createLencoRecipient = payments.createLencoRecipient;
exports.initiatePayout = payments.initiatePayout;
exports.checkPayoutStatus = payments.checkPayoutStatus;
exports.lencoWebhook = payments.lencoWebhook;

// ---------------------------------------------------------------
// Storage service — signed download URLs
// ---------------------------------------------------------------
exports.getDownloadUrl = storage.getDownloadUrl;

// ---------------------------------------------------------------
// Verification service — identity KYC (ZRA + name matching)
// ---------------------------------------------------------------
exports.verifyIdentity = verification.verifyIdentity;
exports.checkVerificationStatus = verification.checkVerificationStatus;

// ---------------------------------------------------------------
// Webhook hooks — override for app-specific post-payment logic
//
// Example in your app's index.js:
//   const payments = require("./payments");
//   payments.onPaymentComplete = async (db, txData, txId) => {
//     // record sale, grant access, etc.
//   };
// ---------------------------------------------------------------

// ---------------------------------------------------------------
// Triggers — wire per-app using the factory in triggers/index.js
//
// Example:
//   const { onStatusChange } = require("./triggers");
//   exports.onBookingActive = onStatusChange({
//     collection: "bookings",
//     field: "status",
//     to: "active",
//     guard: "receipt_email_sent",
//     handler: async (data, { docRef, db }) => { ... },
//   });
// ---------------------------------------------------------------
