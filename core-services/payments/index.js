/**
 * Payments Service — Lenco Pay
 *
 * Mobile money collections, payouts, recipient management, and webhook handler.
 *
 * Setup:
 *   firebase functions:secrets:set LENCO_SECRET_KEY
 *   firebase functions:config:set \
 *     payments.currency="ZMW" \
 *     payments.country_code="260" \
 *     payments.ref_prefix="APP" \
 *     payments.min_payout="5" \
 *     app.name="Your App"
 */

const collections = require("./collections");
const payouts = require("./payouts");
const webhook = require("./webhook");

// Collections (receiving money)
exports.initiatePayment = collections.initiatePayment;
exports.checkPaymentStatus = collections.checkPaymentStatus;

// Payouts (sending money)
exports.createLencoRecipient = payouts.createLencoRecipient;
exports.initiatePayout = payouts.initiatePayout;
exports.checkPayoutStatus = payouts.checkPayoutStatus;

// Webhook
exports.lencoWebhook = webhook.lencoWebhook;

// Hooks — override these for app-specific post-payment logic
exports.onPaymentComplete = webhook.onPaymentComplete;
exports.onPayoutSettled = webhook.onPayoutSettled;

// Helpers — re-export for use in app code
exports.helpers = require("./helpers");
