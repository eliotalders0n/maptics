/**
 * Triggers Service — Firestore Document-Change Automation
 *
 * Factory functions that create Firestore onDocumentWritten triggers
 * for common lifecycle patterns:
 *
 *   1. onStatusChange  — run a handler when a field transitions between values
 *   2. onFieldSet      — run a handler when a field is first set (or changes)
 *
 * These return firebase-functions/v2 trigger definitions. Wire them
 * into your main index.js like any other Cloud Function export.
 *
 * Example:
 *   const { onStatusChange } = require("./triggers");
 *
 *   exports.onBookingActive = onStatusChange({
 *     collection: "bookings",
 *     field: "status",
 *     from: "payment_processing",
 *     to: "active",
 *     handler: async (snap, context) => { ... },
 *   });
 */

const { onDocumentWritten } = require("firebase-functions/v2/firestore");

/**
 * Create a trigger that fires when a document field changes to a target value.
 *
 * @param {Object} opts
 * @param {string} opts.collection  - Firestore collection path (e.g. "bookings")
 * @param {string} opts.field       - Field name to watch (e.g. "status")
 * @param {string} [opts.from]      - Optional: only fire if previous value matches
 * @param {string} opts.to          - Fire when field equals this value
 * @param {string} [opts.guard]     - Optional: field that must be falsy (prevents re-runs)
 * @param {Function} opts.handler   - async (newData, { previousData, docRef, params, db }) => void
 * @returns {CloudFunction} Firebase Cloud Function trigger
 */
function onStatusChange({ collection, field, from, to, guard, handler }) {
  const path = `${collection}/{docId}`;

  return onDocumentWritten(path, async (event) => {
    const newData = event.data?.after?.data();
    const previousData = event.data?.before?.data();

    if (!newData) return; // deleted

    const oldVal = previousData?.[field];
    const newVal = newData[field];

    // Field didn't change
    if (oldVal === newVal) return;

    // "from" constraint
    if (from !== undefined && oldVal !== from) return;

    // "to" constraint
    if (newVal !== to) return;

    // Guard: skip if already processed
    if (guard && newData[guard]) return;

    const admin = require("firebase-admin");
    const db = admin.firestore();
    const docRef = event.data.after.ref;

    try {
      await handler(newData, {
        previousData,
        docRef,
        params: event.params,
        db,
        admin,
      });
    } catch (error) {
      console.error(`Trigger error [${collection}/${event.params.docId}]:`, error);
    }
  });
}

/**
 * Create a trigger that fires when a field is first set (changes from falsy to truthy).
 *
 * @param {Object} opts
 * @param {string} opts.collection  - Firestore collection path
 * @param {string} opts.field       - Field to watch
 * @param {string} [opts.guard]     - Prevents re-runs (must be falsy)
 * @param {Function} opts.handler   - async (newData, ctx) => void
 * @returns {CloudFunction}
 */
function onFieldSet({ collection, field, guard, handler }) {
  const path = `${collection}/{docId}`;

  return onDocumentWritten(path, async (event) => {
    const newData = event.data?.after?.data();
    const previousData = event.data?.before?.data();

    if (!newData) return;

    const wasSet = !!previousData?.[field];
    const isSet = !!newData[field];

    // Only fire on transition from unset → set
    if (wasSet || !isSet) return;

    if (guard && newData[guard]) return;

    const admin = require("firebase-admin");
    const db = admin.firestore();
    const docRef = event.data.after.ref;

    try {
      await handler(newData, {
        previousData,
        docRef,
        params: event.params,
        db,
        admin,
      });
    } catch (error) {
      console.error(`Trigger error [${collection}/${event.params.docId}]:`, error);
    }
  });
}

module.exports = { onStatusChange, onFieldSet };
