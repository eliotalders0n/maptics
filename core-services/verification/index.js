/**
 * Verification Service — Identity KYC
 *
 * Callable Cloud Functions for identity verification with retry limits
 * and lockout. Currently supports ZRA (Zambia). Add new providers in
 * ./providers/ and register them in the PROVIDERS map below.
 *
 * Config:
 *   firebase functions:config:set \
 *     verification.max_attempts="3" \
 *     verification.lockout_hours="24"
 *
 * Firestore fields written to users/{uid}:
 *   identity_type, identity_value, identity_verification_status,
 *   identity_verification_attempts, identity_verification_locked_until,
 *   is_verified, verified_at
 */

const functions = require("firebase-functions");
const admin = require("../lib/admin");
const { matchNames } = require("./name-matching");

// ── Provider registry ────────────────────────────────────────────

const PROVIDERS = {
  ZRA: require("./providers/zra"),
  // Add more: ZIMRA: require("./providers/zimra"), KRA: require("./providers/kra"), …
};

// ── Config helpers ───────────────────────────────────────────────

function cfg() {
  try {
    const c = functions.config().verification || {};
    return {
      maxAttempts: parseInt(c.max_attempts, 10) || 3,
      lockoutHours: parseInt(c.lockout_hours, 10) || 24,
    };
  } catch (_) {
    return { maxAttempts: 3, lockoutHours: 24 };
  }
}

// ── Lockout helpers ──────────────────────────────────────────────

async function checkLockout(userId) {
  const { maxAttempts } = cfg();
  const db = admin.firestore();
  const ref = db.collection("users").doc(userId);
  const doc = await ref.get();
  if (!doc.exists) throw new Error("User not found");

  const data = doc.data();
  const attempts = data.identity_verification_attempts || 0;
  const lockedUntil = data.identity_verification_locked_until;

  if (lockedUntil) {
    const now = admin.firestore.Timestamp.now();
    if (lockedUntil.toMillis() > now.toMillis()) {
      const remainingMs = lockedUntil.toMillis() - now.toMillis();
      return {
        isLocked: true,
        attempts,
        remainingHours: Math.ceil(remainingMs / (1000 * 60 * 60)),
        lockedUntil: lockedUntil.toDate(),
      };
    }
  }

  // Reset if lockout expired
  if (attempts >= maxAttempts) {
    await ref.update({
      identity_verification_attempts: 0,
      identity_verification_locked_until: admin.firestore.FieldValue.delete(),
    });
    return { isLocked: false, attempts: 0, remainingAttempts: maxAttempts };
  }

  return { isLocked: false, attempts, remainingAttempts: maxAttempts - attempts };
}

async function incrementFailed(userId) {
  const { maxAttempts, lockoutHours } = cfg();
  const db = admin.firestore();
  const ref = db.collection("users").doc(userId);
  const doc = await ref.get();
  if (!doc.exists) throw new Error("User not found");

  const current = (doc.data().identity_verification_attempts || 0) + 1;
  const update = {
    identity_verification_attempts: current,
    updated_at: admin.firestore.FieldValue.serverTimestamp(),
  };

  if (current >= maxAttempts) {
    update.identity_verification_locked_until =
      admin.firestore.Timestamp.fromMillis(
        Date.now() + lockoutHours * 60 * 60 * 1000
      );
  }

  await ref.update(update);
  return {
    attempts: current,
    isLocked: current >= maxAttempts,
    remainingAttempts: Math.max(0, maxAttempts - current),
  };
}

async function resetAttempts(userId) {
  const db = admin.firestore();
  await db
    .collection("users")
    .doc(userId)
    .update({
      identity_verification_attempts: 0,
      identity_verification_locked_until: admin.firestore.FieldValue.delete(),
      updated_at: admin.firestore.FieldValue.serverTimestamp(),
    });
}

// ── Callable: verifyIdentity ─────────────────────────────────────

const verifyIdentity = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "Must be authenticated."
    );
  }

  const userId = context.auth.uid;
  const {
    identityType,
    identityValue,
    fullName,
    documentType,
    documentNumber,
    provider: providerKey,
  } = data;

  if (!identityType || !identityValue || !fullName || !documentType || !documentNumber) {
    throw new functions.https.HttpsError("invalid-argument", "Missing required fields.");
  }

  // Resolve provider (default ZRA)
  const key = (providerKey || "ZRA").toUpperCase();
  const provider = PROVIDERS[key];
  if (!provider) {
    throw new functions.https.HttpsError("invalid-argument", `Unknown provider: ${key}`);
  }

  // Lockout check
  const lockout = await checkLockout(userId);
  if (lockout.isLocked) {
    return {
      success: false,
      status: "locked",
      message: "Verification temporarily locked. Try again later.",
      remainingHours: lockout.remainingHours,
    };
  }

  // Check already verified
  const db = admin.firestore();
  const userRef = db.collection("users").doc(userId);
  const userDoc = await userRef.get();
  const userData = userDoc.data();

  if (userData.identity_verification_status === "verified") {
    return { success: true, status: "already_verified", message: "Identity already verified." };
  }

  // Check identity not used by another verified user
  const existing = await db
    .collection("users")
    .where("identity_value", "==", identityValue)
    .where("identity_verification_status", "==", "verified")
    .limit(1)
    .get();

  if (!existing.empty && existing.docs[0].id !== userId) {
    await incrementFailed(userId);
    return { success: false, status: "failed", message: "Invalid details. Please check and try again." };
  }

  // Format-validate via provider
  if (identityType === "TPIN" && provider.validateTPIN && !provider.validateTPIN(identityValue)) {
    throw new functions.https.HttpsError("invalid-argument", "Invalid TPIN format.");
  }
  if (identityType === "NRC" && provider.validateNRC && !provider.validateNRC(identityValue)) {
    throw new functions.https.HttpsError("invalid-argument", "Invalid NRC format.");
  }

  // Call provider API
  const searchParams =
    identityType === "TPIN" ? { tpin: identityValue } : { nrc: identityValue };
  const result = await provider.searchZRA(searchParams);

  if (!result.success) {
    await incrementFailed(userId);
    return { success: false, status: "failed", message: "Invalid details. Please check and try again." };
  }

  // Name matching
  const nameMatch = matchNames(result.taxpayer.name, { userName: fullName });

  let verificationStatus;
  let isVerified = false;
  let message;

  if (nameMatch.status === "verified") {
    verificationStatus = "verified";
    isVerified = true;
    message = "Identity verified successfully.";
    await resetAttempts(userId);
  } else if (nameMatch.status === "manual_review") {
    verificationStatus = "manual_review";
    message = "Verification pending manual review.";
  } else {
    verificationStatus = "failed";
    message = "Invalid details. Please check and try again.";
    await incrementFailed(userId);
  }

  // Persist verification data
  const updateData = {
    identity_type: identityType,
    identity_value: identityValue,
    identity_verification_status: verificationStatus,
    verification_provider: key,
    verification_provider_name: result.taxpayer.name,
    verification_provider_status: result.taxpayer.status,
    verification_document_type: documentType,
    verification_document_number: documentNumber,
    verification_submitted_at: admin.firestore.FieldValue.serverTimestamp(),
    updated_at: admin.firestore.FieldValue.serverTimestamp(),
  };

  if (identityType === "TPIN") updateData.tpin = identityValue;
  else updateData.nrc = identityValue;

  if (isVerified) {
    updateData.is_verified = true;
    updateData.verified_at = admin.firestore.FieldValue.serverTimestamp();
    const currentTrustScore = userData.trust_score || 50;
    updateData.trust_score = Math.min(100, currentTrustScore + 20);
  }

  await userRef.update(updateData);

  return { success: true, status: verificationStatus, message, isVerified };
});

// ── Callable: checkVerificationStatus ────────────────────────────

const checkVerificationStatus = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Must be authenticated.");
  }
  return checkLockout(context.auth.uid);
});

module.exports = { verifyIdentity, checkVerificationStatus };
