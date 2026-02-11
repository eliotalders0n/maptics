/**
 * Shared Nodemailer transporter — SendGrid SMTP.
 *
 * Requires Firebase Functions config:
 *   firebase functions:config:set sendgrid.api_key="SG.xxxx"
 */

const functions = require("firebase-functions");
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: "smtp.sendgrid.net",
  port: 587,
  secure: false,
  auth: {
    user: "apikey",
    pass: functions.config().sendgrid.api_key,
  },
});

module.exports = transporter;
