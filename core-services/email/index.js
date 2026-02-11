/**
 * Email Service — sendResponseEmail
 *
 * Callable Cloud Function that sends an email via SendGrid SMTP,
 * optionally with a file attachment fetched from Firebase Storage.
 * All sends are audit-logged to Firestore.
 *
 * Config (one-time):
 *   firebase functions:config:set sendgrid.api_key="SG.xxxx"
 *   firebase functions:config:set app.name="Your App" app.email="noreply@yourdomain.com"
 */

const functions = require("firebase-functions");
const admin = require("../lib/admin");
const transporter = require("../lib/transporter");
const https = require("https");
const { URL } = require("url");

exports.sendResponseEmail = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "Must be authenticated to send emails.",
    );
  }

  const { to, subject, htmlBody, attachmentUrl } = data;

  if (!to || !subject || !htmlBody) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "Missing required fields: to, subject, htmlBody",
    );
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(to)) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "Invalid email address",
    );
  }

  try {
    const appName = functions.config().app?.name || "AppSet";
    const appEmail = functions.config().app?.email || "noreply@example.com";

    const mailOptions = {
      from: `"${appName}" <${appEmail}>`,
      to,
      subject,
      html: htmlBody,
    };

    // Fetch and attach file from Firebase Storage URL if provided
    if (attachmentUrl) {
      const { buffer: fileBuffer, contentType } = await new Promise(
        (resolve, reject) => {
          const url = new URL(attachmentUrl);
          https
            .get(url, (res) => {
              const ct = res.headers["content-type"] || "application/octet-stream";
              const chunks = [];
              res.on("data", (chunk) => chunks.push(chunk));
              res.on("end", () =>
                resolve({ buffer: Buffer.concat(chunks), contentType: ct }),
              );
              res.on("error", reject);
            })
            .on("error", reject);
        },
      );

      const decodedUrl = decodeURIComponent(attachmentUrl);
      const filenameMatch = decodedUrl.match(/\/([^/?]+)\?/);
      const filename = filenameMatch
        ? filenameMatch[1].replace(/^\d+_/, "")
        : "attachment";

      mailOptions.attachments = [
        {
          filename,
          content: fileBuffer,
          contentType,
        },
      ];
    }

    await transporter.sendMail(mailOptions);

    // Audit log — successful send
    await admin.firestore().collection("email_logs").add({
      to,
      subject,
      sentBy: context.auth.uid,
      sentAt: admin.firestore.FieldValue.serverTimestamp(),
      hasAttachment: !!attachmentUrl,
      status: "sent",
    });

    return { success: true };
  } catch (error) {
    console.error("Error sending email:", error);

    // Audit log — failed send
    await admin.firestore().collection("email_logs").add({
      to,
      subject,
      sentBy: context.auth.uid,
      sentAt: admin.firestore.FieldValue.serverTimestamp(),
      status: "failed",
      error: error.message,
    });

    throw new functions.https.HttpsError(
      "internal",
      "Failed to send email. Please try again.",
    );
  }
});
