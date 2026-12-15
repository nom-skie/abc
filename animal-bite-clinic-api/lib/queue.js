const amqp = require("amqplib");
const logger = require("./logger");

let ch = null;
const QUEUES = ["audit_logs", "notifications", "emails"];

async function connect() {
  const conn = await amqp.connect(process.env.AMQP_URL);
  conn.on("error", (e) => logger.error("RabbitMQ: " + e.message));
  conn.on("close", () => {
    ch = null;
    logger.error("RabbitMQ connection closed");
  });
  ch = await conn.createChannel();

  await ch.assertExchange("dlx", "direct", { durable: true });
  await ch.assertQueue("dead_letters", { durable: true });
  await ch.bindQueue("dead_letters", "dlx", "failed");

  for (const q of QUEUES) {
    await ch.assertQueue(q, {
      durable: true,
      arguments: {
        "x-dead-letter-exchange": "dlx",
        "x-dead-letter-routing-key": "failed",
      },
    });
  }
  logger.info("RabbitMQ connected");
}

const publish = (queue, payload, retries = 0) => {
  if (!ch) throw new Error("RabbitMQ channel not ready");
  return ch.sendToQueue(queue, Buffer.from(JSON.stringify(payload)), {
    persistent: true,
    headers: { retries },
  });
};

const consume = (queue, handler, maxRetries = 3) =>
  ch.consume(queue, async (msg) => {
    if (!msg) return;
    const payload = JSON.parse(msg.content.toString());
    try {
      await handler(payload);
      ch.ack(msg);
    } catch (err) {
      const retries = msg.properties.headers?.retries ?? 0;
      logger.error(`${queue} failed (try ${retries + 1}): ${err.message}`);
      if (retries + 1 < maxRetries) {
        publish(queue, payload, retries + 1);
        ch.ack(msg);
      } else {
        logger.error(`${queue} sent to DLQ`);
        ch.nack(msg, false, false);
      }
    }
  });

module.exports = { connect, publish, consume };
