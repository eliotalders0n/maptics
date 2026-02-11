/**
 * Mobile Money Service — chargeMobileMoney / checkMomoStatus
 *
 * Thin wrapper around the Lenco Pay collections API.
 * Reuses helpers and secrets from the payments module.
 *
 * Secrets (one-time):
 *   firebase functions:secrets:set LENCO_SECRET_KEY
 *
 * Config:
 *   firebase functions:config:set \
 *     payments.currency="ZMW" \
 *     payments.country_code="260"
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
} = require("../payments/helpers");

const lencoSecretKey = defineSecret("LENCO_SECRET_KEY");

/**
 * Charge a mobile money number via Lenco.
 *
 * Expected data:
 *   phone      — subscriber number (local or international)
 *   amount     — numeric amount to charge
 *   operator   — "MTN" | "Airtel" | "Zamtel" (or Lenco operator code)
 *   currency?  — defaults to config (ZMW)
 *   reference? — optional external reference; auto-generated if omitted
 *   metadata?  — arbitrary object stored alongside the transaction
 */
exports.chargeMobileMoney = onCall(
  { secrets: [lencoSecretKey], cors: true },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError(
        "unauthenticated",
        "Must be authenticated to process payments."
      );
    }

    const { phone, amount, operator, currency, reference, metadata } =
      request.data;

    if (!phone || !amount) {
      throw new HttpsError(
        "invalid-argument",
        "Missing required fields: phone, amount"
      );
    }

    if (!operator) {
      throw new HttpsError("invalid-argument", "Operator is required");
    }

    const phoneValidation = validatePhoneNumber(phone);
    if (!phoneValidation.valid) {
      throw new HttpsError("invalid-argument", phoneValidation.message);
    }

    const ref = reference || generateReference();
    const formattedPhone = formatPhoneNumber(phone);
    const cur = currency || DEFAULT_CURRENCY;

    const requestBody = {
      amount: amount.toString(),
      currency: cur,
      phone: formattedPhone,
      operator,
      reference: ref,
    };

    try {
      const url = `${LENCO_API_BASE}/collections/mobile-money`;
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${lencoSecretKey.value()}`,
        },
        body: JSON.stringify(requestBody),
      });

      const responseData = await response.json();

      if (!response.ok) {
        console.error("Lenco mobile-money charge error:", {
          status: response.status,
          body: responseData,
        });
        throw new HttpsError(
          "internal",
          `Lenco error (${response.status}): ${responseData.message || "Charge failed"}`
        );
      }

      const transactionId =
        responseData.data?.id || responseData.data?.reference || ref;

      // Persist to Firestore
      const db = admin.firestore();
      await db.collection("momo_transactions").doc(transactionId).set({
        transactionId,
        reference: ref,
        phone: formattedPhone,
        operator,
        amount,
        currency: cur,
        status: "pending",
        initiatedBy: request.auth.uid,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        ...(metadata || {}),
      });

      return {
        success: true,
        transactionId,
        reference: ref,
        status: "pending",
        message: "Charge initiated. Check your phone for the prompt.",
      };
    } catch (error) {
      console.error("Mobile money charge error:", error);
      if (error instanceof HttpsError) throw error;
      throw new HttpsError(
        "internal",
        error instanceof Error ? error.message : "Charge failed"
      );
    }
  }
);

/**
 * Check the status of a mobile money charge.
 *
 * Expected data: { transactionId }
 */
exports.checkMomoStatus = onCall(
  { secrets: [lencoSecretKey], cors: true },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError(
        "unauthenticated",
        "Must be authenticated."
      );
    }

    const { transactionId } = request.data;

    if (!transactionId) {
      throw new HttpsError("invalid-argument", "Transaction ID is required");
    }

    try {
      const db = admin.firestore();
      const txDoc = await db
        .collection("momo_transactions")
        .doc(transactionId)
        .get();

      const ref = txDoc.exists
        ? txDoc.data()?.reference || transactionId
        : transactionId;

      const url = `${LENCO_API_BASE}/collections/status/${ref}`;
      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${lencoSecretKey.value()}`,
        },
      });

      const responseData = await response.json();

      if (!response.ok) {
        if (response.status === 404) {
          return {
            success: false,
            transactionId,
            status: "pending",
            message: "Transaction still processing",
          };
        }
        return {
          success: false,
          transactionId,
          status: "pending",
          message: responseData.message || "Status check failed",
        };
      }

      const rawStatus = (responseData.data?.status || "").toLowerCase();
      const SUCCESS = ["successful", "completed", "success"];
      const FAIL = ["failed", "declined", "cancelled"];

      let mappedStatus = "pending";

      if (SUCCESS.includes(rawStatus)) {
        mappedStatus = "completed";
        await db.collection("momo_transactions").doc(transactionId).update({
          status: "completed",
          completedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      } else if (FAIL.includes(rawStatus)) {
        mappedStatus = "failed";
        await db.collection("momo_transactions").doc(transactionId).update({
          status: "failed",
          failureReason:
            responseData.data?.failureReason || "Transaction failed",
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      } else if (rawStatus === "processing") {
        mappedStatus = "processing";
      }

      return {
        success: mappedStatus === "completed",
        transactionId,
        status: mappedStatus,
        message: responseData.message || `Status: ${rawStatus}`,
        failureReason: responseData.data?.failureReason,
      };
    } catch (error) {
      console.error("Momo status check error:", error);
      return {
        success: false,
        transactionId,
        status: "failed",
        message:
          error instanceof Error ? error.message : "Status check failed",
      };
    }
  }
);
