/**
 * Documents Service — PDF Generation
 *
 * Generic PDF receipt/document builder for Cloud Functions.
 * Generates base64-encoded PDFs suitable for email attachments.
 *
 * Dependencies: pdfkit
 */

const { buildReceipt } = require("./receipt-builder");

exports.buildReceipt = buildReceipt;
