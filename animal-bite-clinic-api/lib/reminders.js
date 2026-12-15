const cron = require("node-cron");
const logger = require("./logger");
const { publish } = require("./queue");

const startReminders = (pool) => {
  // every day at 8:00 AM Manila time
  cron.schedule(
    "0 8 * * *",
    async () => {
      try {
        const { rows } = await pool.query(
          `select ap.appt_id, ap.appt_date, ap.appt_time, p.first_name, p.email
           from appointment ap
           join exposure e on e.exposure_id = ap.exposure_id
           join patient p on p.patient_id = e.patient_id
           where ap.status = 'Pending'
             and ap.reminder_sent = false
             and p.email is not null
             and ap.appt_date = (current_date + 1)`,
        );

        for (const a of rows) {
          publish("emails", {
            to: a.email,
            subject: "Reminder: your follow-up is tomorrow",
            text: `Hi ${a.first_name},\n\nThis is a reminder that your follow-up is tomorrow, ${a.appt_date} at ${a.appt_time}.\n\nThank you,\nBiteCare`,
          });
          await pool.query(
            "update appointment set reminder_sent = true where appt_id = $1",
            [a.appt_id],
          );
        }
        logger.info(`Reminders queued: ${rows.length}`);
      } catch (e) {
        logger.error("Reminder job failed: " + e.message);
      }
    },
    { timezone: "Asia/Manila" },
  );
};

module.exports = { startReminders };