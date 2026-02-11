/**
 * Payments — Payouts (Sending Money)
 *
 * Callable Cloud Functions for creating Lenco recipients and
 * initiating transfers (mobile money or bank account).
 *
 * Secrets (one-time setup):
 *   firebase functions:secrets:set LENCO_SECRET_KEY
 *
 * Config:
 *   firebase functions:config:set \
 *     payments.currency="ZMW" \
 *     payments.min_payout="5" \
 *     app.name="Your App"
 */

const functions = require("firebase-functions");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const admin = require("../lib/admin");
const {
  LENCO_API_BASE,
  DEFAULT_CURRENCY,
  MOBILE_PROVIDER_MAP,
  MOBILE_OPERATOR_MAP,
  BANK_CODE_MAP,
  formatPhoneNumber,
  getLencoAccountId,
} = require("./helpers");

const lencoSecretKey = defineSecret("LENCO_SECRET_KEY");

const cfg = functions.config().payments || {};
const MIN_PAYOUT = Number(cfg.min_payout) || 5;
const APP_NAME = functions.config().app?.name || "AppSet";

/**
 * Create a Lenco recipient for payouts.
 * Recipients can be mobile money wallets or bank accounts.
 *
 * Expected data:
 *   type: "mobile_money" | "bank_account"
 *
 *   Mobile money: mobileNumber, mobileAccountName, mobileProvider
 *   Bank account: bankAccountNumber, bankAccountName, bankName, bankBranchCode?
 */
exports.createLencoRecipient = onCall(
  { secrets: [lencoSecretKey], cors: true },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "User must be authenticated");
    }

    const data = request.data;

    if (!data.type) {
      throw new HttpsError("invalid-argument", "Missing required field: type");
    }

    try {
      let recipientData;
      let endpoint;

      if (data.type === "mobile_money") {
        if (!data.mobileNumber || !data.mobileAccountName || !data.mobileProvider) {
          throw new HttpsError(
            "invalid-argument",
            "Mobile money requires: mobileNumber, mobileAccountName, mobileProvider"
          );
        }

        const formattedPhone = formatPhoneNumber(data.mobileNumber);

        endpoint = `${LENCO_API_BASE}/recipients/mobile-money`;
        recipientData = {
          name: data.mobileAccountName,
          phone: formattedPhone,
          provider: MOBILE_PROVIDER_MAP[data.mobileProvider] || "mtn_momo_zmw",
          currency: DEFAULT_CURRENCY,
        };
      } else {
        if (!data.bankAccountNumber || !data.bankAccountName || !data.bankName) {
          throw new HttpsError(
            "invalid-argument",
            "Bank account requires: bankAccountNumber, bankAccountName, bankName"
          );
        }

        endpoint = `${LENCO_API_BASE}/recipients/bank-account`;
        recipientData = {
          name: data.bankAccountName,
          accountNumber: data.bankAccountNumber,
          bankCode: BANK_CODE_MAP[data.bankName] || data.bankBranchCode || "stanbic_zm",
          currency: DEFAULT_CURRENCY,
        };
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${lencoSecretKey.value()}`,
        },
        body: JSON.stringify(recipientData),
      });

      const responseData = await response.json();

      if (!response.ok || !responseData.status) {
        console.error("Lenco create recipient error:", responseData);
        throw new HttpsError(
          "internal",
          responseData.message || "Failed to create recipient"
        );
      }

      const recipientId = responseData.data?.id;
      if (!recipientId) {
        throw new HttpsError("internal", "No recipient ID returned from Lenco");
      }

      return { success: true, recipientId, message: "Recipient created successfully" };
    } catch (error) {
      console.error("Create recipient error:", error);
      if (error instanceof HttpsError) throw error;
      throw new HttpsError(
        "internal",
        error instanceof Error ? error.message : "Failed to create recipient"
      );
    }
  }
);

/**
 * Initiate a payout / transfer.
 *
 * Expected data:
 *   payoutId, amount, type: "mobile_money" | "bank_account"
 *
 *   Mobile money: phone, operator
 *   Bank account: recipientId
 *
 *   Optional: entityId (for tracking which entity receives the payout),
 *             collection (Firestore collection to update payout status in)
 */
exports.initiatePayout = onCall(
  { secrets: [lencoSecretKey], cors: true },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "User must be authenticated");
    }

    const data = request.data;

    if (!data.payoutId || !data.amount) {
      throw new HttpsError(
        "invalid-argument",
        "Missing required fields: payoutId, amount"
      );
    }

    if (data.type === "mobile_money") {
      if (!data.phone || !data.operator) {
        throw new HttpsError(
          "invalid-argument",
          "Mobile money requires: phone, operator"
        );
      }
    } else if (!data.recipientId) {
      throw new HttpsError(
        "invalid-argument",
        "Bank transfer requires: recipientId"
      );
    }

    if (data.amount < MIN_PAYOUT) {
      throw new HttpsError(
        "invalid-argument",
        `Minimum payout amount is ${DEFAULT_CURRENCY} ${MIN_PAYOUT}`
      );
    }

    const reference = `PAYOUT-${data.payoutId}`;

    try {
      const accountId = await getLencoAccountId(lencoSecretKey.value(), DEFAULT_CURRENCY);

      const endpoint =
        data.type === "mobile_money"
          ? `${LENCO_API_BASE}/transfers/mobile-money`
          : `${LENCO_API_BASE}/transfers/bank-account`;

      let transferData;
      if (data.type === "mobile_money") {
        const formattedPhone = formatPhoneNumber(data.phone);
        transferData = {
          accountId,
          phone: formattedPhone,
          operator: MOBILE_OPERATOR_MAP[data.operator] || data.operator.toLowerCase(),
          country: "zm",
          amount: data.amount.toString(),
          reference,
          narration: `${APP_NAME} Payout - ${reference}`,
        };
      } else {
        transferData = {
          accountId,
          recipientId: data.recipientId,
          amount: data.amount.toString(),
          reference,
          narration: `${APP_NAME} Payout - ${reference}`,
        };
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${lencoSecretKey.value()}`,
        },
        body: JSON.stringify(transferData),
      });

      const responseData = await response.json();
      const db = admin.firestore();

      // Resolve the Firestore path for the payout document.
      // If the caller passed entityId + collection, use subcollection pattern:
      //   {collection}/{entityId}/payouts/{payoutId}
      // Otherwise fall back to a flat payouts collection.
      const payoutRef = data.entityId && data.collection
        ? db.collection(data.collection).doc(data.entityId)
            .collection("payouts").doc(data.payoutId)
        : db.collection("payouts").doc(data.payoutId);

      if (!response.ok || !responseData.status) {
        console.error("Lenco transfer error:", responseData);

        await payoutRef.update({
          status: "failed",
          failureReason: responseData.message || "Transfer initiation failed",
          processedAt: admin.firestore.FieldValue.serverTimestamp(),
        });

        throw new HttpsError(
          "internal",
          responseData.message || "Failed to initiate transfer"
        );
      }

      const transferId = responseData.data?.id || responseData.data?.reference;

      await payoutRef.update({
        status: "processing",
        lencoTransferId: transferId,
        lencoReference: reference,
        processedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      return {
        success: true,
        transferId,
        reference,
        status: "processing",
        message: "Payout initiated successfully",
      };
    } catch (error) {
      console.error("Initiate payout error:", error);
      if (error instanceof HttpsError) throw error;
      throw new HttpsError(
        "internal",
        error instanceof Error ? error.message : "Failed to initiate payout"
      );
    }
  }
);

/**
 * Check payout / transfer status.
 *
 * Expected data: { reference }
 */
exports.checkPayoutStatus = onCall(
  { secrets: [lencoSecretKey], cors: true },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "User must be authenticated");
    }

    const { reference } = request.data;

    if (!reference) {
      throw new HttpsError("invalid-argument", "Reference is required");
    }

    try {
      const url = `${LENCO_API_BASE}/transfers/status/${reference}`;
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${lencoSecretKey.value()}`,
        },
      });

      const responseData = await response.json();

      if (!response.ok) {
        return {
          success: false,
          reference,
          status: "unknown",
          message: responseData.message || "Failed to check payout status",
        };
      }

      const status = (responseData.data?.status || "").toLowerCase();
      let mappedStatus = "processing";

      if (status === "successful" || status === "completed") {
        mappedStatus = "completed";
      } else if (status === "failed" || status === "declined") {
        mappedStatus = "failed";
      }

      return {
        success: mappedStatus === "completed",
        reference,
        status: mappedStatus,
        message: responseData.message || `Payout status: ${status}`,
        failureReason: responseData.data?.failureReason,
      };
    } catch (error) {
      console.error("Check payout status error:", error);
      return {
        success: false,
        reference,
        status: "unknown",
        message:
          error instanceof Error
            ? error.message
            : "Failed to check payout status",
      };
    }
  }
);
