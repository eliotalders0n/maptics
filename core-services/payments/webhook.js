/**
 * Payments — Webhook Handler
 *
 * HTTP endpoint that receives Lenco payment and payout callbacks.
 * Updates transaction/payout status in Firestore.
 *
 * Post-payment business logic (recording sales, updating ownership, etc.)
 * is handled by the onPaymentComplete hook below. Override it in your
 * app's index.js to customise:
 *
 *   const webhook = require("./payments/webhook");
 *   webhook.onPaymentComplete = async (db, transactionData) => { ... };
 */

const { onRequest } = require("firebase-functions/v2/https");
const admin = require("../lib/admin");

const SUCCESS = ["successful", "completed", "success"];
const FAIL = ["failed", "declined", "cancelled"];

/**
 * Hook: called after a collection payment completes successfully.
 * Override this export to add app-specific logic (record sales, grant access, etc.).
 *
 * @param {FirebaseFirestore.Firestore} db
 * @param {object} transactionData — the Firestore document data for the transaction
 * @param {string} transactionId
 */
exports.onPaymentComplete = async (db, transactionData, transactionId) => {
  // Default: no-op. Override in your app's entry point.
  console.log("Payment completed:", transactionId, "— override onPaymentComplete for custom logic");
};

/**
 * Hook: called after a payout completes or fails.
 * Override to add app-specific logic.
 */
exports.onPayoutSettled = async (db, payoutDoc, status, failureReason) => {
  console.log("Payout settled:", payoutDoc.id, status);
};

/**
 * Lenco webhook endpoint.
 * Register this URL in your Lenco dashboard:
 *   https://<region>-<project>.cloudfunctions.net/lencoWebhook
 */
exports.lencoWebhook = onRequest(
  { cors: false },
  async (request, response) => {
    if (request.method !== "POST") {
      response.status(405).send("Method not allowed");
      return;
    }

    try {
      const payload = request.body;
      console.log("Lenco webhook received:", JSON.stringify(payload));

      const db = admin.firestore();
      const reference = payload.data?.reference;
      const status = (payload.data?.status || "").toLowerCase();
      const event = payload.event;

      // ---------------------------------------------------------------
      // Payout webhooks (reference starts with PAYOUT-)
      // ---------------------------------------------------------------
      if (reference && reference.startsWith("PAYOUT-")) {
        const payoutsQuery = await db
          .collectionGroup("payouts")
          .where("lencoReference", "==", reference)
          .limit(1)
          .get();

        if (payoutsQuery.empty) {
          // Also check the flat payouts collection
          const flatQuery = await db
            .collection("payouts")
            .where("lencoReference", "==", reference)
            .limit(1)
            .get();

          if (flatQuery.empty) {
            console.error("Payout not found for reference:", reference);
            response.status(404).send("Payout not found");
            return;
          }

          const payoutDoc = flatQuery.docs[0];
          await handlePayoutWebhook(db, payoutDoc, event, status, payload);
          response.status(200).send("OK");
          return;
        }

        const payoutDoc = payoutsQuery.docs[0];
        await handlePayoutWebhook(db, payoutDoc, event, status, payload);
        response.status(200).send("OK");
        return;
      }

      // ---------------------------------------------------------------
      // Collection (payment) webhooks
      // ---------------------------------------------------------------
      const transactionId = payload.data?.id || reference;

      if (!transactionId) {
        console.error("No transaction ID in webhook payload");
        response.status(400).send("Invalid payload");
        return;
      }

      const transactionRef = db
        .collection("pendingTransactions")
        .doc(transactionId);
      const transactionDoc = await transactionRef.get();

      if (!transactionDoc.exists) {
        console.error("Transaction not found:", transactionId);
        response.status(404).send("Transaction not found");
        return;
      }

      const transactionData = transactionDoc.data();

      if (SUCCESS.includes(status)) {
        await transactionRef.update({
          status: "completed",
          completedAt: admin.firestore.FieldValue.serverTimestamp(),
          webhookReceived: true,
        });

        // Delegate app-specific logic to the hook
        if (transactionData) {
          await exports.onPaymentComplete(db, transactionData, transactionId);
        }

        console.log("Payment completed:", transactionId);
      } else if (FAIL.includes(status)) {
        await transactionRef.update({
          status: "failed",
          failureReason: payload.data?.failureReason || "Payment failed",
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          webhookReceived: true,
        });
        console.log("Payment failed:", transactionId);
      }

      response.status(200).send("OK");
    } catch (error) {
      console.error("Webhook processing error:", error);
      response.status(500).send("Internal server error");
    }
  }
);

// ---------------------------------------------------------------
// Internal helper
// ---------------------------------------------------------------

async function handlePayoutWebhook(db, payoutDoc, event, status, payload) {
  const isSuccess =
    event === "transfer.successful" ||
    SUCCESS.includes(status);

  const isFail =
    event === "transfer.failed" ||
    FAIL.includes(status);

  if (isSuccess) {
    await payoutDoc.ref.update({
      status: "completed",
      completedAt: admin.firestore.FieldValue.serverTimestamp(),
      webhookReceived: true,
    });
    await exports.onPayoutSettled(db, payoutDoc, "completed", null);
    console.log("Payout completed:", payoutDoc.id);
  } else if (isFail) {
    const reason = payload.data?.failureReason || "Transfer failed";
    await payoutDoc.ref.update({
      status: "failed",
      failureReason: reason,
      webhookReceived: true,
    });
    await exports.onPayoutSettled(db, payoutDoc, "failed", reason);
    console.log("Payout failed:", payoutDoc.id, reason);
  }
}
