/**
 * Documents — Generic PDF Receipt Builder
 *
 * Generates PDF receipts from a configuration object.
 * Uses PDFKit for server-side PDF generation.
 *
 * Usage:
 *   const { buildReceipt } = require("./receipt-builder");
 *   const base64 = await buildReceipt({
 *     appName: "MyApp",
 *     subtitle: "Payment Receipt",
 *     greeting: "Dear John,",
 *     intro: "Your payment has been received.",
 *     sections: [ { title: "Order Info", rows: [["ID", "ORD-123"], ["Item", "Widget"]] } ],
 *     footer: { line1: "MyApp — Tagline", line2: "A product of YourCo" },
 *   });
 */

const PDFDocument = require("pdfkit");

const DEFAULTS = {
  pageSize: "A4",
  margin: 50,
  colors: {
    heading: "#111827",
    label: "#6b7280",
    value: "#1f2937",
    rule: "#e5e7eb",
    footer: "#6b7280",
  },
  fonts: {
    heading: "Helvetica-Bold",
    body: "Helvetica",
  },
};

/**
 * Build a PDF receipt and return it as a base64 string.
 *
 * @param {object} config
 * @param {string} config.appName        — Brand name (top-left header)
 * @param {string} config.subtitle       — Sub-header line (e.g. "Payment Receipt")
 * @param {string} config.greeting       — e.g. "Dear John,"
 * @param {string} config.intro          — Paragraph under the greeting
 * @param {Array}  config.sections       — Array of { title, rows: [[label, value], ...] }
 * @param {object} [config.summary]      — Optional payment summary { rows, totalLabel, totalValue }
 * @param {string} [config.note]         — Optional note paragraph after summary
 * @param {object} [config.footer]       — { line1, line2 }
 * @param {string} [config.currency]     — Currency prefix (default: "K")
 * @param {object} [config.colors]       — Override default colors
 * @returns {Promise<string>} Base64-encoded PDF
 */
function buildReceipt(config) {
  return new Promise((resolve, reject) => {
    try {
      const colors = { ...DEFAULTS.colors, ...(config.colors || {}) };
      const fonts = { ...DEFAULTS.fonts, ...(config.fonts || {}) };

      const doc = new PDFDocument({
        size: config.pageSize || DEFAULTS.pageSize,
        margin: config.margin || DEFAULTS.margin,
      });

      const chunks = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks).toString("base64")));
      doc.on("error", reject);

      const margin = config.margin || DEFAULTS.margin;
      const rightEdge = doc.page.width - margin;

      // ── Header ──────────────────────────────────────────────
      doc.fillColor(colors.heading)
        .fontSize(24)
        .font(fonts.heading)
        .text(config.appName || "Receipt", { align: "left" });

      if (config.subtitle) {
        doc.fontSize(10)
          .font(fonts.body)
          .fillColor(colors.label)
          .text(config.subtitle, { align: "left" });
      }

      doc.moveDown(1.5);

      // ── Greeting + Intro ────────────────────────────────────
      if (config.greeting) {
        doc.fontSize(12)
          .fillColor(colors.value)
          .font(fonts.body)
          .text(config.greeting, { align: "left" });
        doc.moveDown(0.5);
      }

      if (config.intro) {
        doc.fontSize(10).text(config.intro, { align: "left", width: 500 });
        doc.moveDown(1.5);
      }

      // ── Sections ────────────────────────────────────────────
      if (config.sections) {
        for (const section of config.sections) {
          // Section title
          doc.fontSize(12)
            .font(fonts.heading)
            .fillColor(colors.heading)
            .text(section.title);

          doc.moveTo(margin, doc.y)
            .lineTo(rightEdge, doc.y)
            .strokeColor(colors.rule)
            .stroke();

          doc.moveDown(0.5);
          doc.fontSize(10).font(fonts.body);

          // Rows
          for (const [label, value] of section.rows) {
            const y = doc.y;
            doc.fillColor(colors.label).text(label, margin, y);
            doc.fillColor(colors.value).text(value, 200, y, { align: "right" });
            doc.moveDown(0.5);
          }

          doc.moveDown(1);
        }
      }

      // ── Payment Summary ─────────────────────────────────────
      if (config.summary) {
        doc.fontSize(12)
          .font(fonts.heading)
          .fillColor(colors.heading)
          .text(config.summary.title || "Payment Summary");

        doc.moveTo(margin, doc.y)
          .lineTo(rightEdge, doc.y)
          .strokeColor(colors.rule)
          .stroke();

        doc.moveDown(0.5);
        doc.fontSize(10).font(fonts.body);

        for (const [label, value] of config.summary.rows) {
          const y = doc.y;
          doc.fillColor(colors.value).text(label, margin, y);
          doc.text(value, 200, y, { align: "right" });
          doc.moveDown(0.5);
        }

        // Total line
        if (config.summary.totalLabel) {
          doc.moveTo(margin, doc.y)
            .lineTo(rightEdge, doc.y)
            .strokeColor(colors.rule)
            .stroke();

          doc.moveDown(0.5);
          const totalY = doc.y;
          doc.font(fonts.heading)
            .text(config.summary.totalLabel, margin, totalY);
          doc.text(config.summary.totalValue, 200, totalY, { align: "right" });
        }

        doc.moveDown(1.5);
      }

      // ── Note ────────────────────────────────────────────────
      if (config.note) {
        doc.fontSize(10)
          .font(fonts.body)
          .fillColor(colors.value)
          .text(config.note, { align: "left", width: 500 });
        doc.moveDown(1.5);
      }

      // ── Footer ──────────────────────────────────────────────
      if (config.footer) {
        doc.moveDown(2);
        doc.fontSize(10)
          .font(fonts.body)
          .fillColor(colors.footer)
          .text(config.footer.line1 || "", { align: "center" });

        if (config.footer.line2) {
          doc.fontSize(9).text(config.footer.line2, { align: "center" });
        }
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = { buildReceipt };
