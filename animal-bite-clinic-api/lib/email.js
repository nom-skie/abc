const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

const sendEmail = (m) =>
  transporter.sendMail({
    from: process.env.MAIL_FROM,
    to: m.to,
    subject: m.subject,
    text: m.text,
  });

module.exports = { sendEmail };
