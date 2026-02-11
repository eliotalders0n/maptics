/**
 * Payments — Shared Helpers
 *
 * Phone formatting, validation, reference generation, and Lenco account lookup.
 * Default configuration targets Zambia (+260). Override via functions config:
 *
 *   firebase functions:config:set \
 *     payments.country_code="260" \
 *     payments.ref_prefix="APP" \
 *     payments.currency="ZMW"
 */

const functions = require("firebase-functions");

// ---------------------------------------------------------------------------
// Config (overridable via firebase functions:config:set payments.*)
// ---------------------------------------------------------------------------

const cfg = functions.config().payments || {};
const COUNTRY_CODE = cfg.country_code || "260";
const REF_PREFIX = cfg.ref_prefix || "APP";
const DEFAULT_CURRENCY = cfg.currency || "ZMW";
const LENCO_API_BASE = "https://api.lenco.co/access/v2";

// Valid local prefixes (default: Zambian operators)
// Airtel: 97, MTN: 96, Zamtel: 95 / 77 / 76 / 75
const VALID_PREFIXES = (cfg.phone_prefixes || "97,96,95,77,76,75").split(",");

// ---------------------------------------------------------------------------
// Phone helpers
// ---------------------------------------------------------------------------

/**
 * Format a phone number to international E.164 format.
 */
function formatPhoneNumber(phone) {
  const digits = phone.replace(/\D/g, "");

  if (digits.startsWith("0")) {
    return `+${COUNTRY_CODE}${digits.slice(1)}`;
  }
  if (digits.startsWith(COUNTRY_CODE)) {
    return `+${digits}`;
  }
  if (phone.startsWith(`+${COUNTRY_CODE}`)) {
    return phone;
  }
  return `+${COUNTRY_CODE}${digits}`;
}

/**
 * Validate a phone number against known operator prefixes.
 */
function validatePhoneNumber(phone) {
  const digits = phone.replace(/\D/g, "");

  if (digits.length < 9 || digits.length > 12) {
    return { valid: false, message: "Invalid phone number length" };
  }

  const localNumber = digits.startsWith(COUNTRY_CODE)
    ? digits.slice(COUNTRY_CODE.length)
    : digits.startsWith("0")
      ? digits.slice(1)
      : digits;

  const prefix = localNumber.slice(0, 2);

  if (!VALID_PREFIXES.includes(prefix)) {
    return { valid: false, message: `Invalid operator prefix: ${prefix}` };
  }

  return { valid: true, message: "" };
}

// ---------------------------------------------------------------------------
// Reference / ID helpers
// ---------------------------------------------------------------------------

/**
 * Generate a unique payment reference.
 */
function generateReference() {
  const rand = Math.random().toString(36).substring(2, 11).toUpperCase();
  return `${REF_PREFIX}-${Date.now()}-${rand}`;
}

// ---------------------------------------------------------------------------
// Lenco API helpers
// ---------------------------------------------------------------------------

/**
 * Fetch the Lenco account ID for a given currency.
 */
async function getLencoAccountId(apiKey, currency) {
  const cur = currency || DEFAULT_CURRENCY;
  const response = await fetch(`${LENCO_API_BASE}/accounts`, {
    method: "GET",
    headers: { "Authorization": `Bearer ${apiKey}` },
  });

  const data = await response.json();

  if (!response.ok || !data.status || !data.data?.length) {
    throw new Error("Failed to fetch Lenco accounts");
  }

  const account = data.data.find((a) => a.currency === cur) || data.data[0];
  return account.id;
}

/**
 * Extract a Cloud Storage path from a download URL.
 */
function extractStoragePath(url, bucketName) {
  if (!url) return null;
  if (url.startsWith("gs://")) {
    return url.replace(`gs://${bucketName}/`, "");
  }
  if (!url.includes(bucketName)) return null;
  const parts = url.split("/o/");
  if (parts.length < 2) return null;
  const encodedPath = parts[1].split("?")[0];
  if (!encodedPath) return null;
  try {
    const decoded = decodeURIComponent(encodedPath);
    if (!decoded || decoded.includes("..")) return null;
    return decoded;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Operator maps (Lenco-specific, Zambia defaults)
// ---------------------------------------------------------------------------

const MOBILE_PROVIDER_MAP = {
  "MTN": "mtn_momo_zmw",
  "Airtel": "airtel_money_zmw",
  "Zamtel": "zamtel_kwacha_zmw",
};

const MOBILE_OPERATOR_MAP = {
  "MTN": "mtn",
  "Airtel": "airtel",
  "Zamtel": "zamtel",
};

const BANK_CODE_MAP = {
  "Stanbic Bank": "stanbic_zm",
  "Zanaco": "zanaco_zm",
  "FNB Zambia": "fnb_zm",
  "Standard Chartered": "scb_zm",
  "Absa Zambia": "absa_zm",
  "Access Bank": "access_zm",
  "Atlas Mara": "atlas_zm",
  "Indo Zambia Bank": "izb_zm",
};

module.exports = {
  LENCO_API_BASE,
  DEFAULT_CURRENCY,
  MOBILE_PROVIDER_MAP,
  MOBILE_OPERATOR_MAP,
  BANK_CODE_MAP,
  formatPhoneNumber,
  validatePhoneNumber,
  generateReference,
  getLencoAccountId,
  extractStoragePath,
};
