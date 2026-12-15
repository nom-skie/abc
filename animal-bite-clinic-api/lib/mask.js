const mask = (s) => {
  if (s == null) return s;
  const t = String(s);
  return t.length <= 2
    ? "**"
    : t.slice(0, 2) + "*".repeat(Math.min(t.length - 2, 6));
};

const maskText = (t) =>
  t
    ?.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email]")
    .replace(/\b\d{6,}\b/g, (m) => "*".repeat(m.length - 4) + m.slice(-4));

const maskCards = (rows, role) =>
  role === "admin"
    ? rows
    : rows.map((r) => ({
        ...r,
        cards: r.cards.map((c) => ({
          ...c,
          id_number: "****" + String(c.id_number).slice(-4),
        })),
      }));

module.exports = { mask, maskText, maskCards };
