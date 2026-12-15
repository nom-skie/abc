process.env.JWT_SECRET = "test-secret";
process.env.SMS_API_URL = "http://sms.test/send";

const mockQuery = jest.fn();
jest.mock("pg", () => ({
  Pool: jest.fn(() => ({ query: (...a) => mockQuery(...a) })),
  types: { setTypeParser: jest.fn() },
}));
jest.mock("../lib/cache", () => ({
  cached: jest.fn((key, ttl, fn) => fn()),
  bust: jest.fn(),
}));
jest.mock("../lib/queue", () => ({ connect: jest.fn(), publish: jest.fn() }));
jest.mock("../lib/logger", () => ({ info: jest.fn(), error: jest.fn() }));
jest.mock("axios");

const request = require("supertest");
const axios = require("axios");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const app = require("../server");
const { cached } = require("../lib/cache");
const { publish } = require("../lib/queue");
const { sendSms } = require("../lib/sms");

// Pretend the database: each test can add rules for specific SQL.
const mockDb = (role, rules = []) => {
  mockQuery.mockImplementation(async (sql) => {
    if (sql.includes("from users where user_id"))
      return { rows: [{ id: 1, username: "tester", name: "Tester", role }] };
    for (const [match, result] of rules) if (sql.includes(match)) return result;
    return { rows: [], rowCount: 0 };
  });
  return jwt.sign({ id: 1 }, process.env.JWT_SECRET);
};

beforeEach(() => {
  mockQuery.mockReset();
  publish.mockClear();
  cached.mockClear();
  axios.post.mockReset();
});

describe("Authentication", () => {
  test("T1: valid login returns a JWT", async () => {
    const hash = bcrypt.hashSync("secret1", 4);
    mockQuery.mockResolvedValue({
      rows: [
        {
          user_id: 1,
          username: "admin",
          name: "Admin",
          role: "admin",
          password_hash: hash,
        },
      ],
    });
    const res = await request(app)
      .post("/api/auth/login")
      .send({ username: "admin", password: "secret1" });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test("T2: wrong password returns 401", async () => {
    const hash = bcrypt.hashSync("secret1", 4);
    mockQuery.mockResolvedValue({
      rows: [
        {
          user_id: 1,
          username: "admin",
          name: "Admin",
          role: "admin",
          password_hash: hash,
        },
      ],
    });
    const res = await request(app)
      .post("/api/auth/login")
      .send({ username: "admin", password: "wrong" });
    expect(res.status).toBe(401);
  });

  test("T3: request without a token returns 401", async () => {
    const res = await request(app).get("/api/patients");
    expect(res.status).toBe(401);
  });
});

describe("RBAC and validation", () => {
  test("T4: staff cannot delete a patient (403)", async () => {
    const token = mockDb("staff");
    const res = await request(app)
      .delete("/api/patients/1")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  test("T5: duplicate patient returns 409", async () => {
    const token = mockDb("staff", [
      ["SELECT patient_id", { rows: [{ patient_id: 7 }] }],
    ]);
    const res = await request(app)
      .post("/api/patients")
      .set("Authorization", `Bearer ${token}`)
      .send({
        first_name: "Ana",
        last_name: "Cruz",
        sex: "F",
        birth_date: "2000-01-01",
      });
    expect(res.status).toBe(409);
  });

  test("T6: exposure with missing fields returns 400", async () => {
    const token = mockDb("staff");
    const res = await request(app)
      .post("/api/exposures")
      .set("Authorization", `Bearer ${token}`)
      .send({ patient_id: 1 });
    expect(res.status).toBe(400);
  });
});

describe("Redis, RabbitMQ and masking", () => {
  test("T7: patient list uses the cache and masks card numbers for staff", async () => {
    const row = { patient_id: 1, cards: [{ id: 1, id_number: "1234567890" }] };
    const token = mockDb("staff", [["from patient p", { rows: [row] }]]);
    const res = await request(app)
      .get("/api/patients")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(cached).toHaveBeenCalledWith(
      "patients:all",
      60,
      expect.any(Function),
    );
    expect(res.body[0].cards[0].id_number).toBe("****7890");
  });

  test("T8: creating an appointment queues an SMS notification", async () => {
    const token = mockDb("staff", [
      ["insert into appointment", { rows: [{ appt_id: 5 }] }],
      [
        "from appointment ap",
        {
          rows: [
            {
              appt_id: 5,
              first_name: "Ana",
              contact_no: "09171234567",
              appt_date: "2026-12-20",
              appt_time: "09:00",
            },
          ],
        },
      ],
    ]);
    const res = await request(app)
      .post("/api/appointments")
      .set("Authorization", `Bearer ${token}`)
      .send({ exposure_id: 1, appt_date: "2026-12-20", appt_time: "09:00" });
    expect(res.status).toBe(201);
    expect(publish).toHaveBeenCalledWith(
      "notifications",
      expect.objectContaining({ contact_no: "09171234567" }),
    );
  });

  test("T9: mocked SMS API returning 500 makes the send fail (retry/DLQ path)", async () => {
    axios.post.mockRejectedValueOnce(
      new Error("Request failed with status code 500"),
    );
    await expect(sendSms({ contact_no: "0917", text: "hi" })).rejects.toThrow(
      "500",
    );
    expect(axios.post).toHaveBeenCalledWith("http://sms.test/send", {
      to: "0917",
      message: "hi",
    });
  });

  test("T10: failed login stores a masked username in the log", async () => {
    mockQuery.mockResolvedValue({ rows: [] });
    await request(app)
      .post("/api/auth/login")
      .send({ username: "administrator", password: "x" });
    const logCall = mockQuery.mock.calls.find(([sql]) =>
      sql.includes("LOGIN_FAILED"),
    );
    expect(logCall[1][0]).not.toBe("administrator");
    expect(logCall[1][0]).toContain("*");
  });
});
