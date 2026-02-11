/**
 * Payments — Collections (Receiving Money)
 *
 * Callable Cloud Functions for initiating mobile money collections
 * and checking their status via the Lenco Pay API.
 *
 * Secrets (one-time setup):
 *   firebase functions:secrets:set LENCO_SECRET_KEY
 */

const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const admin = require("../lib/admin");
const {
  LENCO_API_BASE,
  DEFAULT_CURRENCY,
  formatPhoneNumber,
  validatePhoneNumber,
  generateReference,
} = require("./helpers");

const lencoSecretKey = defineSecret("LENCO_SECRET_KEY");

/**
 * Initiate a mobile money collection (payment from customer).
 *
 * Expected data fields:
 *   amount, currency?, phoneNumber, operator,
 *   userId, metadata? (any extra fields to store with the transaction)
 */
exports.initiatePayment = onCall(
  { secrets: [lencoSecretKey], cors: true },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "User must be authenticated");
    }

    const data = request.data;

    if (!data.amount || !data.phoneNumber || !data.userId) {
      throw new HttpsError(
        "invalid-argument",
        "Missing required fields: amount, phoneNumber, userId"
      );
    }

    if (!data.operator) {
      throw new HttpsError("invalid-argument", "Operator is required");
    }

    const phoneValidation = validatePhoneNumber(data.phoneNumber);
    if (!phoneValidation.valid) {
      throw new HttpsError("invalid-argument", phoneValidation.message);
    }

    const reference = generateReference();
    const formattedPhone = formatPhoneNumber(data.phoneNumber);
    const currency = data.currency || DEFAULT_CURRENCY;

    const requestBody = {
      amount: data.amount.toString(),
      currency,
      phone: formattedPhone,
      operator: data.operator,
      reference,
    };

    try {
      const url = `${LENCO_API_BASE}/collections/mobile-money`;
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${lencoSecretKey.value()}`,
        },
        body: JSON.stringify(requestBody),
      });

      const responseData = await response.json();

      if (!response.ok) {
        console.error("Lenco API error:", {
          status: response.status,
          body: responseData,
        });
        throw new HttpsError(
          "internal",
          `Lenco error (${response.status}): ${responseData.message || "Payment initiation failed"}`
        );
      }

      const transactionId =
        responseData.data?.id || responseData.data?.reference || reference;

      // Store pending transaction
      const db = admin.firestore();
      await db.collection("pendingTransactions").doc(transactionId).set({
        transactionId,
        reference,
        userId: data.userId,
        amount: data.amount,
        currency,
        status: "pending",
        phoneNumber: formattedPhone,
        operator: data.operator,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        // Store any extra metadata the caller passed
        ...(data.metadata || {}),
      });

      return {
        success: true,
        transactionId,
        reference,
        status: "pending",
        message: "Payment initiated. Check your phone for the prompt.",
      };
    } catch (error) {
      console.error("Payment initiation error:", error);
      if (error instanceof HttpsError) throw error;
      throw new HttpsError(
        "internal",
        error instanceof Error ? error.message : "Payment initiation failed"
      );
    }
  }
);

/**
 * Check the status of a pending collection.
 *
 * Expected data: { transactionId }
 */
exports.checkPaymentStatus = onCall(
  { secrets: [lencoSecretKey], cors: true },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "User must be authenticated");
    }

    const { transactionId } = request.data;

    if (!transactionId) {
      throw new HttpsError("invalid-argument", "Transaction ID is required");
    }

    try {
      const db = admin.firestore();
      const txDoc = await db
        .collection("pendingTransactions")
        .doc(transactionId)
        .get();

      const reference = txDoc.exists
        ? txDoc.data()?.reference || transactionId
        : transactionId;

      const url = `${LENCO_API_BASE}/collections/status/${reference}`;
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${lencoSecretKey.value()}`,
        },
      });

      const responseData = await response.json();

      if (!response.ok) {
        if (response.status === 404) {
          return {
            success: false,
            transactionId,
            status: "pending",
            message: "Payment still processing",
          };
        }
        return {
          success: false,
          transactionId,
          status: "pending",
          message: responseData.message || "Failed to check payment status",
        };
      }

      const status = (responseData.data?.status || "").toLowerCase();
      const SUCCESS = ["successful", "completed", "success"];
      const FAIL = ["failed", "declined", "cancelled"];

      let mappedStatus = "pending";

      if (SUCCESS.includes(status)) {
        mappedStatus = "completed";
        await db.collection("pendingTransactions").doc(transactionId).update({
          status: "completed",
          completedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      } else if (FAIL.includes(status)) {
        mappedStatus = "failed";
        await db.collection("pendingTransactions").doc(transactionId).update({
          status: "failed",
          failureReason: responseData.data?.failureReason || "Payment failed",
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      } else if (status === "processing") {
        mappedStatus = "processing";
      }

      return {
        success: mappedStatus === "completed",
        transactionId,
        status: mappedStatus,
        message: responseData.message || `Payment status: ${status}`,
        failureReason: responseData.data?.failureReason,
      };
    } catch (error) {
      console.error("Status check error:", error);
      return {
        success: false,
        transactionId,
        status: "failed",
        message:
          error instanceof Error
            ? error.message
            : "Failed to check payment status",
      };
    }
  }
);
