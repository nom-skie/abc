require("dotenv").config();
const { sendEmail } = require("./lib/email");

sendEmail({
  to: "your.real.email@gmail.com",
  subject: "BiteCare test",
  text: "If you can read this, email works.",
})
  .then(() => console.log("Sent!"))
  .catch((e) => console.error("Failed:", e.message));
