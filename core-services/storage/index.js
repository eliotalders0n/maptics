/**
 * Storage Service — Signed Download URLs
 *
 * Generates short-lived signed URLs for protected files in Cloud Storage.
 * Supports ownership checks via a configurable "vault" pattern:
 *
 *   users/{uid}/vault/collection → { ownedItemIds: [...] }
 *
 * Configure:
 *   firebase functions:config:set \
 *     storage.url_ttl_minutes="10" \
 *     storage.max_file_size_mb="500"
 */

const functions = require("firebase-functions");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const admin = require("../lib/admin");
const { extractStoragePath } = require("../payments/helpers");

const cfg = functions.config().storage || {};
const URL_TTL_MINUTES = Number(cfg.url_ttl_minutes) || 10;

/**
 * Generate a short-lived signed download URL for an owned resource.
 *
 * Expected data:
 *   itemId       — the Firestore document ID of the resource
 *   collection   — the Firestore collection the resource lives in (default: "items")
 *   subItemId?   — optional sub-item within the resource (e.g. a track inside an album)
 *   subItemField?— the array field name that holds sub-items (default: "items")
 *   audioField?  — the field name for the file path/URL (default: "audioPath" / "audioUrl")
 *
 * Ownership is checked against:
 *   users/{uid}/vault/collection → { ownedItemIds: [...], ownedSubItemIds: [...] }
 *
 * If the resource is free (price == 0 or missing), ownership check is skipped.
 */
exports.getDownloadUrl = onCall({ cors: true }, async (request) => {
  try {
    const data = request.data || {};
    const {
      itemId,
      collection: collectionName = "items",
      subItemId,
      subItemField = "items",
      audioField,
    } = data;

    if (!itemId) {
      throw new HttpsError("invalid-argument", "itemId is required");
    }

    const db = admin.firestore();
    const bucket = admin.storage().bucket();
    const bucketName = bucket.name;

    // Fetch the resource document
    const docSnap = await db.collection(collectionName).doc(itemId).get();
    if (!docSnap.exists) {
      throw new HttpsError("not-found", "Resource not found");
    }

    const doc = docSnap.data() || {};
    const docPrice = Number(doc.price ?? 0);
    const isFree = !docPrice || docPrice === 0;

    // Ownership check
    let isOwner = false;
    if (request.auth) {
      const uid = request.auth.uid;

      // Check vault
      const vaultSnap = await db
        .collection("users")
        .doc(uid)
        .collection("vault")
        .doc("collection")
        .get();

      const vault = vaultSnap.data() || {};
      const ownedItemIds = new Set(vault.ownedItemIds || []);
      const ownedSubItemIds = new Set(vault.ownedSubItemIds || []);

      isOwner =
        ownedItemIds.has(itemId) ||
        (subItemId ? ownedSubItemIds.has(subItemId) : false);

      // Check if user is the creator/owner of the resource
      if (!isOwner && doc.creatorId) {
        isOwner = doc.creatorId === uid;
      }
      if (!isOwner && doc.userId) {
        isOwner = doc.userId === uid;
      }
    }

    // Auth gate
    if (!request.auth && !isFree) {
      throw new HttpsError("unauthenticated", "Sign in required for downloads");
    }

    // Resolve file path
    let path = null;
    const pathField = audioField || "audioPath";
    const urlField = audioField ? audioField.replace("Path", "Url") : "audioUrl";

    if (subItemId) {
      const subItems = Array.isArray(doc[subItemField]) ? doc[subItemField] : [];
      const subItem = subItems.find((s) => s.id === subItemId);

      if (!subItem) {
        throw new HttpsError("not-found", "Sub-item not found");
      }

      const subPrice = Number(subItem.price ?? docPrice ?? 0);
      const isSubFree = !subPrice || subPrice === 0;

      if (!isOwner && !isFree && !isSubFree) {
        throw new HttpsError("permission-denied", "You do not own this item");
      }

      path = subItem[pathField] || extractStoragePath(subItem[urlField], bucketName);
    } else {
      if (!isOwner && !isFree) {
        throw new HttpsError("permission-denied", "You do not own this item");
      }

      path = doc[pathField] || extractStoragePath(doc[urlField], bucketName);
    }

    if (!path || path.includes("..") || path.startsWith("http")) {
      throw new HttpsError("failed-precondition", "File not available");
    }

    const file = bucket.file(path);
    const [exists] = await file.exists();
    if (!exists) {
      throw new HttpsError("not-found", "File missing from storage");
    }

    const expiresAt = Date.now() + URL_TTL_MINUTES * 60 * 1000;
    const [url] = await file.getSignedUrl({
      action: "read",
      expires: expiresAt,
    });

    return { url, expiresAt };
  } catch (error) {
    console.error("getDownloadUrl error:", error);
    if (error instanceof HttpsError) throw error;
    throw new HttpsError(
      "internal",
      error instanceof Error ? error.message : "Failed to generate download URL"
    );
  }
});
