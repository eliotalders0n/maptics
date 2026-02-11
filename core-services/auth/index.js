/**
 * Auth Service — createUser
 *
 * Callable Cloud Function that creates a Firebase Auth user
 * and writes their profile to Firestore.
 * Runs server-side so the caller's auth session is never affected.
 */

const functions = require("firebase-functions");
const admin = require("../lib/admin");

exports.createUser = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "Must be authenticated to create users.",
    );
  }

  const {
    email, password, firstName, lastName, age, gender,
    role, address, ministry, employeeNumber, contact, status,
  } = data;

  if (!email || !password) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "Email and password are required.",
    );
  }

  try {
    const userRecord = await admin.auth().createUser({
      email,
      password,
      displayName: `${firstName} ${lastName}`.trim(),
    });

    await admin.firestore().collection("Users").doc(userRecord.uid).set({
      firstName: firstName || "",
      lastName: lastName || "",
      age: age || "",
      gender: gender || "",
      role: role || "",
      address: address || "",
      ministry: ministry || "",
      employeeNumber: employeeNumber || "",
      contact: contact || "",
      email,
      status: status || "",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      createdBy: context.auth.uid,
    });

    return { success: true, uid: userRecord.uid };
  } catch (error) {
    console.error("Error creating user:", error);

    if (error.code === "auth/email-already-exists") {
      throw new functions.https.HttpsError(
        "already-exists",
        "A user with this email already exists.",
      );
    }
    if (error.code === "auth/invalid-password") {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Password must be at least 6 characters.",
      );
    }

    throw new functions.https.HttpsError(
      "internal",
      error.message || "Failed to create user.",
    );
  }
});
