require("dotenv").config();
const { mask, maskText, maskCards } = require("./lib/mask");
const logger = require("./lib/logger");
const { cached, bust } = require("./lib/cache");
const { connect, publish } = require("./lib/queue");
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { rateLimit } = require("express-rate-limit");
const { Pool, types } = require("pg");

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  console.error("JWT_SECRET is not set in .env");
  process.exit(1);
}

types.setTypeParser(1082, (v) => v);
types.setTypeParser(1083, (v) => v.slice(0, 5));

const pool = new Pool({
  options: "-c timezone=Asia/Manila",
});

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

const one = async (sql, params) => (await pool.query(sql, params)).rows[0];

const missing = (body, fields) =>
  fields.filter(
    (f) => body[f] === undefined || body[f] === null || body[f] === "",
  );

const insertRow = async (table, allowed, body) => {
  const keys = allowed.filter((k) => body[k] !== undefined && body[k] !== "");
  const cols = keys.join(", ");
  const marks = keys.map((_, i) => `$${i + 1}`).join(", ");
  const { rows } = await pool.query(
    `insert into ${table} (${cols}) values (${marks}) returning *`,
    keys.map((k) => body[k]),
  );
  return rows[0];
};

const updateRow = async (table, idCol, id, allowed, body) => {
  const keys = allowed.filter((k) => body[k] !== undefined);
  if (keys.length === 0) return undefined;
  const sets = keys.map((k, i) => `${k} = $${i + 1}`).join(", ");
  const values = keys.map((k) => (body[k] === "" ? null : body[k]));
  const { rows } = await pool.query(
    `update ${table} set ${sets} where ${idCol} = $${keys.length + 1} returning *`,
    [...values, id],
  );
  return rows[0];
};

const audit = async (req, action, entityType, entityId, description) => {
  const m = {
    userId: req.user?.id ?? null,
    username: req.user?.username ?? null,
    action,
    entityType,
    entityId,
    description: maskText(description),
  };
  try {
    publish("audit_logs", m);
  } catch (e) {
    logger.error("Queue unavailable, writing log directly: " + e.message);
    await pool
      .query(
        `insert into logs (user_id, username, action, entity_type, entity_id, description) values ($1, $2, $3, $4, $5, $6)`,
        [
          m.userId,
          m.username,
          m.action,
          m.entityType,
          m.entityId,
          m.description,
        ],
      )
      .catch((err) => logger.error("Could not write log: " + err.message));
  }
};
const saveAddress = async (body, currentId) => {
  if (!ADDRESS_FIELDS.some((k) => body[k] !== undefined)) return currentId;
  if (currentId) {
    await updateRow("address", "address_id", currentId, ADDRESS_FIELDS, body);
    return currentId;
  }
  const created = await insertRow("address", ADDRESS_FIELDS, body);
  return created.address_id;
};

const ADDRESS_FIELDS = ["municipality_id", "barangay", "street"];

const PATIENT_SQL = `
  select p.*, date_part('year', age(p.birth_date))::int as age,
    a.municipality_id, a.barangay, a.street,
    m.municipality_name, pr.province_id, pr.province_name,
    coalesce((
      select json_agg(json_build_object(
        'id', c.id,
        'id_type', c.id_type,
        'card_name', ct.card_name,
        'id_number', c.id_number,
        'expiry_date', to_char(c.expiry_date, 'YYYY-MM-DD')
      ) order by c.id)
      from patient_card c
      left join card_type ct on ct.card_id = c.id_type
      where c.patient_id = p.patient_id
    ), '[]'::json) as cards
  from patient p
  left join address a on a.address_id = p.address_id
  left join municipality m on m.municipality_id = a.municipality_id
  left join province pr on pr.province_id = m.province_id`;

const EXPOSURE_SQL = `select e.*, et.type_name as exposure_type, a.animal_name as animal, o.label as ownership
  from exposure e
  join exposure_type et on et.exposure_type_id = e.exposure_type_id
  left join animal_type a on a.animal_type_id = e.animal_type_id
  left join animal_ownership o on o.ownership_id = e.animal_ownership_id`;

const APPOINTMENT_SQL = `
  select ap.*, p.patient_id, p.first_name, p.last_name, p.contact_no, p.email
  from appointment ap
  join exposure e on e.exposure_id = ap.exposure_id
  join patient p on p.patient_id = e.patient_id`;

const BILL_SQL = `
  select b.*, s.service_name as service, p.first_name, p.last_name
  from bill b
  join service s on s.service_id = b.service_id
  join patient p on p.patient_id = b.patient_id`;

const PATIENT_FIELDS = [
  "first_name",
  "last_name",
  "middle_name",
  "sex",
  "birth_date",
  "contact_no",
  "email",
  "allergies",
  "has_hypertension",
  "address_id",
];

const EXPOSURE_FIELDS = [
  "patient_id",
  "exposure_type_id",
  "animal_type_id",
  "exposure_date",
  "animal_ownership_id",
  "who_category",
  "weight",
  "is_bleeding",
  "notes",
];
const EXPOSURE_EDIT_FIELDS = EXPOSURE_FIELDS.filter((f) => f !== "patient_id");
const APPOINTMENT_FIELDS = [
  "exposure_id",
  "appt_date",
  "appt_time",
  "purpose",
  "status",
  "notes",
];
const BILL_FIELDS = [
  "patient_id",
  "exposure_id",
  "service_id",
  "amount",
  "discount_type",
  "discount_amount",
  "method",
  "ref_no",
  "payment_date",
];
const BILL_EDIT_FIELDS = BILL_FIELDS.filter(
  (f) => !["patient_id", "exposure_id"].includes(f),
);

app.param("id", (req, res, next, value) => {
  if (!/^\d{1,9}$/.test(value))
    return res.status(404).json({ message: "Not found" });
  next();
});

// Authentication
const requireAuth = wrap(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token)
    return res.status(401).json({
      message: "Login required",
    });

  let decoded;

  try {
    decoded = jwt.verify(token, JWT_SECRET);
  } catch {
    return res.status(401).json({
      message: "Session expired. Please log in again",
    });
  }

  const user = await one(
    "select user_id as id, username, name, role from users where user_id = $1",
    [decoded.id],
  );

  if (!user)
    return res.status(401).json({
      message: "Your account no longer exists",
    });

  req.user = user;
  next();
});

const requireRole =
  (...roles) =>
  (req, res, next) =>
    roles.includes(req.user.role)
      ? next()
      : res.status(403).json({
          message: "You do not have permission to do this",
        });

app.get(
  "/api/health",
  wrap(async (req, res) => {
    await pool.query("select 1");
    res.json({
      status: "ok",
    });
  }),
);

const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 10,
  message: { message: "Too many login attempts. Try again later" },
});

app.post(
  "/api/auth/login",
  loginLimiter,
  wrap(async (req, res) => {
    const { username, password } = req.body;
    if (typeof username !== "string" || typeof password !== "string") {
      return res.status(400).json({
        message: "Username and password are required",
      });
    }

    const user = await one("select * from users where username = $1", [
      username,
    ]);

    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      await pool.query(
        "insert into logs (username, action, description) values ($1, 'LOGIN_FAILED', 'Invalid username or password')",
        [mask(username.slice(0, 100))],
      );
      return res.status(401).json({
        message: "Invalid username or password",
      });
    }

    const payload = {
      id: user.user_id,
      username: user.username,
      name: user.name,
      role: user.role,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "8h" });

    await audit(
      {
        user: payload,
      },
      "LOGIN",
      "user",
      user.user_id,
      null,
    );

    res.json({
      token,
      user: payload,
    });
  }),
);

app.use("/api", requireAuth);

app.get("/api/auth/me", (req, res) => res.json(req.user));

app.post(
  "/api/auth/logout",
  wrap(async (req, res) => {
    await audit(req, "LOGOUT", "user", req.user.id, null);
    res.status(204).end();
  }),
);

app.get(
  "/api/lookups",
  wrap(async (req, res) => {
    const data = await cached("lookups", 600, async () => {
      const [animals, exposureTypes, ownerships, services, cardTypes] =
        await Promise.all([
          pool.query("select * from animal_type order by animal_type_id"),
          pool.query("select * from exposure_type order by exposure_type_id"),
          pool.query("select * from animal_ownership order by ownership_id"),
          pool.query(
            "select * from service where is_active order by service_id",
          ),
          pool.query("select * from card_type order by card_id"),
        ]);
      return {
        animal_types: animals.rows,
        exposure_types: exposureTypes.rows,
        ownerships: ownerships.rows,
        services: services.rows,
        card_type: cardTypes.rows,
      };
    });
    res.json(data);
  }),
);

app.get(
  "/api/provinces",
  wrap(async (req, res) => {
    res.json(
      await cached(
        "provinces",
        3600,
        async () =>
          (await pool.query("select * from province order by province_name"))
            .rows,
      ),
    );
  }),
);

app.get(
  "/api/provinces/:id/municipalities",
  wrap(async (req, res) => {
    res.json(
      await cached(
        `munis:${req.params.id}`,
        3600,
        async () =>
          (
            await pool.query(
              "select * from municipality where province_id = $1 order by municipality_name",
              [req.params.id],
            )
          ).rows,
      ),
    );
  }),
);

// Patients
app.get(
  "/api/patients",
  wrap(async (req, res) => {
    const rows = await cached(
      "patients:all",
      60,
      async () =>
        (await pool.query(`${PATIENT_SQL} order by p.patient_id`)).rows,
    );
    res.json(maskCards(rows, req.user.role));
  }),
);

app.post(
  "/api/patients",
  wrap(async (req, res) => {
    const lacking = missing(req.body, ["first_name", "last_name", "sex"]);
    if (lacking.length) {
      return res.status(400).json({
        message: `${lacking.join(", ")} required`,
      });
    }

    const firstName = String(req.body.first_name).trim();
    const lastName = String(req.body.last_name).trim();
    const birthDate = req.body.birth_date || null;

    const existing = await one(
      `SELECT patient_id
       FROM patient
       WHERE LOWER(TRIM(first_name)) = LOWER($1)
         AND LOWER(TRIM(last_name)) = LOWER($2)
         AND birth_date IS NOT DISTINCT FROM $3::date`,
      [firstName, lastName, birthDate],
    );

    if (existing) {
      return res.status(409).json({
        message:
          "A patient with the same first name, last name, and birth date already exists.",
      });
    }

    if (req.body.address_id === undefined)
      req.body.address_id = await saveAddress(req.body);
    const created = await insertRow("patient", PATIENT_FIELDS, req.body);

    if (req.body.card_id && req.body.card_number?.trim()) {
      await pool.query(
        `insert into patient_card (patient_id, id_type, id_number, expiry_date)
         values ($1, $2, $3, $4)`,
        [
          created.patient_id,
          req.body.card_id,
          req.body.card_number.trim(),
          req.body.card_expiry || null,
        ],
      );
    }
    await audit(
      req,
      "CREATE",
      "patient",
      created.patient_id,
      "Patient created",
    );
    const row = await one(`${PATIENT_SQL} where p.patient_id = $1`, [
      created.patient_id,
    ]);
    await bust("patients:all");
    res.status(201).json(maskCards([row], req.user.role)[0]);
  }),
);

app.patch(
  "/api/patients/:id",
  requireRole("admin"),
  wrap(async (req, res) => {
    const existing = await one(
      "select address_id from patient where patient_id = $1",
      [req.params.id],
    );
    if (!existing)
      return res.status(404).json({ message: "Patient not found" });

    if (req.body.address_id === undefined) {
      req.body.address_id = await saveAddress(req.body, existing.address_id);
    }

    const updated = await updateRow(
      "patient",
      "patient_id",
      req.params.id,
      PATIENT_FIELDS,
      req.body,
    );

    await audit(
      req,
      "UPDATE",
      "patient",
      updated.patient_id,
      "Patient updated",
    );
    const row = await one(`${PATIENT_SQL} where p.patient_id = $1`, [
      updated.patient_id,
    ]);
    await bust("patients:all");
    res.json(maskCards([row], req.user.role)[0]);
  }),
);

app.delete(
  "/api/patients/:id",
  requireRole("admin"),
  wrap(async (req, res) => {
    const result = await pool.query(
      "delete from patient where patient_id = $1",
      [req.params.id],
    );
    if (result.rowCount === 0)
      return res.status(404).json({
        message: "Patient not found",
      });
    await audit(
      req,
      "DELETE",
      "patient",
      Number(req.params.id),
      "Patient deleted",
    );
    await bust("patients:all");
    res.status(204).end();
  }),
);
app.get(
  "/api/exposures",
  wrap(async (req, res) => {
    const { rows } = await pool.query(`${EXPOSURE_SQL} order by e.exposure_id`);
    res.json(rows);
  }),
);

app.post(
  "/api/exposures",
  wrap(async (req, res) => {
    const lacking = missing(req.body, [
      "patient_id",
      "exposure_type_id",
      "exposure_date",
      "who_category",
    ]);
    if (lacking.length) {
      return res
        .status(400)
        .json({ message: `${lacking.join(", ")} required` });
    }
    const created = await insertRow("exposure", EXPOSURE_FIELDS, req.body);
    await audit(
      req,
      "CREATE",
      "exposure",
      created.exposure_id,
      "Exposure created",
    );
    res
      .status(201)
      .json(
        await one(`${EXPOSURE_SQL} where e.exposure_id = $1`, [
          created.exposure_id,
        ]),
      );
  }),
);

app.patch(
  "/api/exposures/:id",
  requireRole("admin"),
  wrap(async (req, res) => {
    const updated = await updateRow(
      "exposure",
      "exposure_id",
      req.params.id,
      EXPOSURE_EDIT_FIELDS,
      req.body,
    );
    if (!updated)
      return res.status(404).json({ message: "Exposure not found" });
    await audit(
      req,
      "UPDATE",
      "exposure",
      updated.exposure_id,
      "Exposure updated",
    );
    res.json(
      await one(`${EXPOSURE_SQL} where e.exposure_id = $1`, [
        updated.exposure_id,
      ]),
    );
  }),
);

app.delete(
  "/api/exposures/:id",
  requireRole("admin"),
  wrap(async (req, res) => {
    const result = await pool.query(
      "delete from exposure where exposure_id = $1",
      [req.params.id],
    );
    if (result.rowCount === 0)
      return res.status(404).json({ message: "Exposure not found" });
    await audit(
      req,
      "DELETE",
      "exposure",
      Number(req.params.id),
      "Exposure deleted",
    );
    res.status(204).end();
  }),
);

// Appointment
app.get(
  "/api/appointments",
  wrap(async (req, res) => {
    const { rows } = await pool.query(
      `${APPOINTMENT_SQL} order by ap.appt_date, ap.appt_time`,
    );
    res.json(rows);
  }),
);

app.post(
  "/api/appointments",
  wrap(async (req, res) => {
    const lacking = missing(req.body, [
      "exposure_id",
      "appt_date",
      "appt_time",
    ]);
    if (lacking.length) {
      return res
        .status(400)
        .json({ message: `${lacking.join(", ")} required` });
    }
    const created = await insertRow(
      "appointment",
      APPOINTMENT_FIELDS,
      req.body,
    );
    await audit(
      req,
      "CREATE",
      "appointment",
      created.appt_id,
      "Appointment created",
    );

    const appt = await one(`${APPOINTMENT_SQL} where ap.appt_id = $1`, [
      created.appt_id,
    ]);
    try {
      publish("notifications", {
        contact_no: appt.contact_no,
        text: `Hi ${appt.first_name}, your follow-up is on ${appt.appt_date} at ${appt.appt_time}.`,
      });

      if (appt.email) {
        publish("emails", {
          to: appt.email,
          subject: "Your follow-up appointment",
          text: `Hi ${appt.first_name},\n\nYour follow-up is on ${appt.appt_date} at ${appt.appt_time}.\n\nThank you,\nBiteCare`,
        });
      }
    } catch (e) {
      logger.error("Could not queue notification: " + e.message);
    }
    res.status(201).json(appt);
  }),
);

app.patch(
  "/api/appointments/:id",
  wrap(async (req, res) => {
    const updated = await updateRow(
      "appointment",
      "appt_id",
      req.params.id,
      APPOINTMENT_FIELDS,
      req.body,
    );
    if (!updated)
      return res.status(404).json({ message: "Appointment not found" });
    await audit(
      req,
      "UPDATE",
      "appointment",
      updated.appt_id,
      "Appointment updated",
    );
    res.json(
      await one(`${APPOINTMENT_SQL} where ap.appt_id = $1`, [updated.appt_id]),
    );
  }),
);

app.delete(
  "/api/appointments/:id",
  requireRole("admin"),
  wrap(async (req, res) => {
    const result = await pool.query(
      "delete from appointment where appt_id = $1",
      [req.params.id],
    );
    if (result.rowCount === 0)
      return res.status(404).json({ message: "Appointment not found" });
    await audit(
      req,
      "DELETE",
      "appointment",
      Number(req.params.id),
      "Appointment deleted",
    );
    res.status(204).end();
  }),
);

// Bills
app.get(
  "/api/bills",
  wrap(async (req, res) => {
    const { rows } = await pool.query(`${BILL_SQL} order by b.bill_id`);
    res.json(rows);
  }),
);

app.post(
  "/api/bills",
  wrap(async (req, res) => {
    const lacking = missing(req.body, [
      "patient_id",
      "exposure_id",
      "service_id",
      "amount",
      "method",
    ]);
    if (lacking.length) {
      return res
        .status(400)
        .json({ message: `${lacking.join(", ")} required` });
    }
    const created = await insertRow("bill", BILL_FIELDS, req.body);
    await audit(req, "CREATE", "bill", created.bill_id, "Bill created");
    res
      .status(201)
      .json(await one(`${BILL_SQL} where b.bill_id = $1`, [created.bill_id]));
  }),
);

app.patch(
  "/api/bills/:id",
  requireRole("admin"),
  wrap(async (req, res) => {
    const updated = await updateRow(
      "bill",
      "bill_id",
      req.params.id,
      BILL_EDIT_FIELDS,
      req.body,
    );
    if (!updated) return res.status(404).json({ message: "Bill not found" });
    await audit(req, "UPDATE", "bill", updated.bill_id, "Bill updated");
    res.json(await one(`${BILL_SQL} where b.bill_id = $1`, [updated.bill_id]));
  }),
);

app.delete(
  "/api/bills/:id",
  requireRole("admin"),
  wrap(async (req, res) => {
    const result = await pool.query("delete from bill where bill_id = $1", [
      req.params.id,
    ]);
    if (result.rowCount === 0)
      return res.status(404).json({ message: "Bill not found" });
    await audit(req, "DELETE", "bill", Number(req.params.id), "Bill deleted");
    res.status(204).end();
  }),
);

// Users

app.get(
  "/api/users",
  requireRole("admin"),
  wrap(async (req, res) => {
    const { rows } = await pool.query(
      "select user_id as id, username, name, role, created_at from users order by user_id",
    );
    res.json(rows);
  }),
);

app.post(
  "/api/users",
  requireRole("admin"),
  wrap(async (req, res) => {
    const { username, name, password, role } = req.body;
    if (!username || !name || !password) {
      return res
        .status(400)
        .json({ message: "Name, username and password are required" });
    }
    if (typeof password !== "string" || password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }
    if (!["admin", "staff"].includes(role)) {
      return res.status(400).json({ message: "Role must be admin or staff" });
    }

    const user = await one(
      `insert into users (username, name, role, password_hash)
     values ($1, $2, $3, $4)
     returning user_id as id, username, name, role, created_at`,
      [username.trim(), name.trim(), role, bcrypt.hashSync(password, 10)],
    );
    await audit(req, "CREATE", "user", user.id, "User created");
    res.status(201).json(user);
  }),
);

app.delete(
  "/api/users/:id",
  requireRole("admin"),
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    if (id === req.user.id) {
      return res
        .status(400)
        .json({ message: "You cannot delete your own account" });
    }
    const result = await pool.query("delete from users where user_id = $1", [
      id,
    ]);
    if (result.rowCount === 0)
      return res.status(404).json({ message: "User not found" });
    await audit(req, "DELETE", "user", id, "User deleted");
    res.status(204).end();
  }),
);

app.get(
  "/api/logs",
  requireRole("admin"),
  wrap(async (req, res) => {
    const { action, entity_type, q, from, to, before } = req.query;
    const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 200);

    const params = [];
    const add = (value) => {
      params.push(value);
      return `$${params.length}`;
    };
    const where = [];

    if (action) where.push(`action = ${add(action)}`);
    if (entity_type) where.push(`entity_type = ${add(entity_type)}`);
    if (q) {
      const like = add(`%${q}%`);
      where.push(`(username ilike ${like} or description ilike ${like})`);
    }
    if (from) where.push(`created_at >= ${add(from)}::date`);
    if (to) where.push(`created_at < ${add(to)}::date + 1`);
    if (before) where.push(`log_id < ${add(before)}`);

    const { rows } = await pool.query(
      `select * from logs
       ${where.length ? "where " + where.join(" and ") : ""}
       order by log_id desc
       limit ${add(limit + 1)}`,
      params,
    );
    res.json({ logs: rows.slice(0, limit), hasMore: rows.length > limit });
  }),
);

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON" });
  }
  if (err.constraint === "users_username_key") {
    return res.status(409).json({ message: "Username already taken" });
  }

  switch (err.code) {
    case "23505":
      return res.status(409).json({ message: "That record already exists" });
    case "23503":
      return res.status(409).json({
        message: err.detail?.includes("still referenced")
          ? "This record is used by other records, so it cannot be deleted"
          : "A selected patient, exposure, service or municipality does not exist",
      });
    case "23514":
      return res
        .status(400)
        .json({ message: "A value is not allowed. Please check the fields" });
    case "23502":
      return res.status(400).json({ message: "A required field is missing" });
    case "22P02":
    case "22003":
    case "22007":
    case "22008":
      return res.status(400).json({ message: "A value has the wrong format" });
  }

  logger.error(err.message, {
    stack: err.stack,
    path: req.path,
    user: req.user?.id,
  });
  res.status(500).json({ message: "Server error" });
});

if (require.main === module) {
  (async () => {
    (async () => {
      try {
        await pool.query("select 1");
        console.log("Database connected");
        try {
          await connect();
        } catch (err) {
          logger.error("RabbitMQ unavailable: " + err.message);
        }
      } catch (err) {
        console.error("Could not start:", err.message);
        process.exit(1);
      }
      app.listen(PORT, (err) => {
        if (err) {
          console.error("Could not listen on port", PORT, "-", err.message);
          process.exit(1);
        }
        console.log(`API running on http://localhost:${PORT}`);
      });
    })();
  })();
}

module.exports = app;
