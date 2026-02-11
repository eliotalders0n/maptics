/**
 * Verification — ZRA (Zambia Revenue Authority) Provider
 *
 * Looks up taxpayers by TPIN or NRC via the ZRA public portal.
 * Returns a normalised result regardless of the raw API shape.
 *
 * This is a country-specific provider. Add new providers alongside
 * this file (e.g. zimra.js, kra.js) and register them in ../index.js.
 */

const ZRA_ENDPOINT = "https://portal.zra.org.zm/retrieveTaxpayersSearch";

// ── Format validators ────────────────────────────────────────────

/** TPIN: exactly 10 digits */
function validateTPIN(tpin) {
  return typeof tpin === "string" && /^\d{10}$/.test(tpin);
}

/** NRC: XXXXXX/XX/X */
function validateNRC(nrc) {
  return typeof nrc === "string" && /^\d{6}\/\d{2}\/\d$/.test(nrc);
}

// ── API call ─────────────────────────────────────────────────────

/**
 * Search ZRA by TPIN or NRC.
 *
 * @param {Object} opts
 * @param {string} [opts.tpin] - 10-digit TPIN
 * @param {string} [opts.nrc]  - NRC in XXXXXX/XX/X format
 * @returns {Object} Normalised result
 */
async function searchZRA({ tpin, nrc }) {
  try {
    if ((tpin && nrc) || (!tpin && !nrc)) {
      throw new Error("Provide exactly one of: tpin or nrc");
    }

    if (tpin && !validateTPIN(tpin)) {
      throw new Error("Invalid TPIN format. Must be 10 digits.");
    }
    if (nrc && !validateNRC(nrc)) {
      throw new Error("Invalid NRC format. Must be XXXXXX/XX/X");
    }

    const params = new URLSearchParams();
    if (tpin) {
      params.append("tpin", tpin);
      params.append("taxpayername", "");
      params.append("nrc", "");
      params.append("brn", "");
    } else {
      params.append("tpin", "");
      params.append("taxpayername", "");
      params.append("nrc", nrc);
      params.append("brn", "");
    }

    const response = await fetch(ZRA_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
    });

    if (!response.ok) {
      throw new Error(`ZRA API returned status ${response.status}`);
    }

    return normaliseResponse(await response.json());
  } catch (error) {
    return { success: false, status: "ERROR", error: error.message, taxpayer: null };
  }
}

// ── Response normaliser ──────────────────────────────────────────

function normaliseResponse(raw) {
  const { status, message } = raw;

  if (status === "NOT_FOUND") {
    return { success: false, status: "NOT_FOUND", taxpayer: null };
  }

  if (status !== "FOUND" || !Array.isArray(message) || message.length === 0) {
    return { success: false, status: "UNKNOWN", taxpayer: null };
  }

  const tp = message[0];
  const taxpayer = {
    tpin: tp.tpin,
    name: tp.taxPayerName,
    taxTypes: tp.taxTypes,
    registrationDate: tp.effectiveDateOfReg,
    status: tp.status,
    isDeregistered: tp.isDeregistered === "1",
  };

  if (taxpayer.isDeregistered) {
    return { success: false, status: "DEREGISTERED", taxpayer };
  }
  if (taxpayer.status !== "ACTIVE") {
    return { success: false, status: "INACTIVE", taxpayer };
  }

  return { success: true, status: "VERIFIED", taxpayer };
}

module.exports = { searchZRA, validateTPIN, validateNRC };
