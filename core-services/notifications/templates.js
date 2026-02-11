/**
 * Notifications — Email Template Builder
 *
 * Generates branded HTML emails from configuration objects.
 * Replaces hardcoded HTML templates with a composable builder.
 *
 * Usage:
 *   const { buildEmail } = require("./templates");
 *   const html = buildEmail({
 *     brandName: "MyApp",
 *     brandTagline: "Smart Service",
 *     companyLine: "A product of My Company Ltd",
 *     headerBg: "#111827",        // dark header
 *     successBg: "#16a34a",       // green header (for success emails)
 *     recipientName: "John Doe",
 *     intro: "Your payment was received.",
 *     sections: [
 *       { title: "Order Information", rows: [["Order ID", "ORD-123"], ["Item", "Widget"]] },
 *       { title: "Payment Summary (ZMW)", rows: [["Total", "K50.00"]], totalRow: ["Total Paid", "K50.00"] },
 *     ],
 *     callout: { type: "success", text: "Payment confirmed!" },
 *     steps: { title: "Next Steps", ordered: true, items: ["Wait for delivery", "Enjoy!"] },
 *     closing: "Thank you for choosing MyApp.",
 *   });
 */

// ── Helpers ──────────────────────────────────────────────────────

function esc(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderRows(rows) {
  return rows
    .map(
      ([label, value]) => `
      <tr>
        <td style="padding:6px 0; color:#6b7280;">${esc(label)}</td>
        <td style="padding:6px 0; text-align:right;">${esc(value)}</td>
      </tr>`
    )
    .join("");
}

function renderTotalRow(row) {
  if (!row) return "";
  return `
    <tr>
      <td style="padding:10px 0; border-top:1px solid #e5e7eb; font-weight:bold;">${esc(row[0])}</td>
      <td style="padding:10px 0; border-top:1px solid #e5e7eb; text-align:right; font-weight:bold;">${esc(row[1])}</td>
    </tr>`;
}

function renderSection({ title, rows, totalRow }) {
  return `
    <h3 style="margin:24px 0 8px; font-size:15px; border-bottom:1px solid #e5e7eb; padding-bottom:6px;">
      ${esc(title)}
    </h3>
    <table width="100%" style="font-size:14px;">
      ${renderRows(rows || [])}
      ${renderTotalRow(totalRow)}
    </table>`;
}

function renderCallout({ type, text }) {
  const colors = {
    success: { bg: "#f0fdf4", border: "#16a34a", text: "#15803d" },
    warning: { bg: "#fef3c7", border: "#f59e0b", text: "#92400e" },
    info: { bg: "#eff6ff", border: "#3b82f6", text: "#1e40af" },
    error: { bg: "#fef2f2", border: "#ef4444", text: "#991b1b" },
  };
  const c = colors[type] || colors.info;
  return `
    <div style="background:${c.bg}; border-left:4px solid ${c.border}; padding:16px; margin:20px 0; border-radius:4px;">
      <p style="margin:0; font-size:14px; color:${c.text}; font-weight:600;">${esc(text)}</p>
    </div>`;
}

function renderSteps({ title, ordered, items }) {
  const tag = ordered ? "ol" : "ul";
  const listItems = items.map((i) => `<li>${esc(i)}</li>`).join("\n");
  return `
    <h3 style="margin:24px 0 8px; font-size:15px;">${esc(title || "Next Steps")}</h3>
    <${tag} style="margin:0; padding-left:18px; font-size:14px; line-height:1.8;">
      ${listItems}
    </${tag}>`;
}

function renderNote({ title, lines }) {
  const body = lines.map((l) => `${esc(l)}<br />`).join("\n");
  return `
    <div style="margin-top:20px; padding:14px; background:#f9fafb; border-radius:6px; font-size:13px; line-height:1.6;">
      <strong>${esc(title)}</strong><br />
      ${body}
    </div>`;
}

// ── Main builder ─────────────────────────────────────────────────

/**
 * Build a branded HTML email.
 *
 * @param {Object} opts - See module docstring for full shape.
 * @returns {string} Complete HTML email string
 */
function buildEmail(opts) {
  const {
    brandName = "AppSet",
    brandTagline = "",
    companyLine = "",
    headerBg = "#111827",
    headerTextColor = "#ffffff",
    headerSubColor = "#9ca3af",
    recipientName = "Valued Customer",
    intro = "",
    sections = [],
    callout,
    steps,
    note,
    closing = "",
  } = opts;

  const sectionHtml = sections.map(renderSection).join("");
  const calloutHtml = callout ? renderCallout(callout) : "";
  const stepsHtml = steps ? renderSteps(steps) : "";
  const noteHtml = note ? renderNote(note) : "";

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><title>${esc(brandName)}</title></head>
<body style="margin:0; padding:0; background-color:#f6f7f9; font-family:Arial, Helvetica, sans-serif; color:#1f2937;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f6f7f9; padding:24px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff; border-radius:8px; overflow:hidden; box-shadow:0 4px 12px rgba(0,0,0,0.08);">
        <tr>
          <td style="background:${headerBg}; padding:20px 24px;">
            <h1 style="margin:0; font-size:20px; color:${headerTextColor};">${esc(brandName)}</h1>
            ${brandTagline ? `<p style="margin:4px 0 0; font-size:13px; color:${headerSubColor};">${esc(brandTagline)}</p>` : ""}
          </td>
        </tr>
        <tr>
          <td style="padding:24px;">
            <p style="margin:0 0 12px; font-size:14px;">Dear <strong>${esc(recipientName)}</strong>,</p>
            ${intro ? `<p style="margin:0 0 20px; font-size:14px; line-height:1.6;">${esc(intro)}</p>` : ""}
            ${calloutHtml}
            ${sectionHtml}
            ${stepsHtml}
            ${noteHtml}
            ${closing ? `<p style="margin:24px 0 0; font-size:14px;">${esc(closing)}</p>` : ""}
          </td>
        </tr>
        ${companyLine ? `
        <tr>
          <td style="background:#f3f4f6; padding:16px 24px; font-size:12px; color:#6b7280; text-align:center;">
            ${esc(brandName)}${brandTagline ? ` &ndash; ${esc(brandTagline)}` : ""}<br />
            ${esc(companyLine)}
          </td>
        </tr>` : ""}
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

module.exports = { buildEmail };
