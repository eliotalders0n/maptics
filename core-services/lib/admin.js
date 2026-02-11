/**
 * Shared Firebase Admin SDK initialisation.
 *
 * Imported by every service module that needs Firestore, Auth Admin, or Storage.
 * Safe to require multiple times — admin.initializeApp() is idempotent here
 * because we guard with admin.apps.length.
 */

const admin = require("firebase-admin");

if (!admin.apps.length) {
  admin.initializeApp();
}

module.exports = admin;
