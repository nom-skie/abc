const axios = require("axios");

const sendSms = (m) =>
  axios.post(process.env.SMS_API_URL, { to: m.contact_no, message: m.text });

module.exports = { sendSms };
