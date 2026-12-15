require("dotenv").config();
const { Pool } = require("pg");
const logger = require("./lib/logger");
const { sendSms } = require("./lib/sms");
const { connect, consume } = require("./lib/queue");
const { sendEmail } = require("./lib/email");
const { startReminders } = require("./lib/reminders");

const pool = new Pool({ options: "-c timezone=Asia/Manila" });

(async () => {
  await connect();

  consume("audit_logs", (m) =>
    pool.query(
      `insert into logs (user_id, username, action, entity_type, entity_id, description)
       values ($1, $2, $3, $4, $5, $6)`,
      [m.userId, m.username, m.action, m.entityType, m.entityId, m.description],
    ),
  );

  consume("notifications", sendSms);
  consume("emails", sendEmail);
  startReminders(pool);
  logger.info("Worker running");
})();
