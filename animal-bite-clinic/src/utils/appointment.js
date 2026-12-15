export const isOverdue = (a, todayStr) =>
  a.status === "Pending" && a.appt_date < todayStr;

export const filterFollowUps = (appointments, range, todayStr) => {
  const end = new Date(`${todayStr}T00:00:00`);
  if (range !== "overdue" && range !== "all") {
    end.setDate(end.getDate() + Number(range));
  }
  const endStr = end.toLocaleDateString("en-CA");

  return appointments
    .filter((a) => {
      if (a.status !== "Pending" || !a.appt_date) return false;
      if (range === "overdue") return a.appt_date < todayStr;
      if (range === "all") return true;
      return a.appt_date >= todayStr && a.appt_date <= endStr;
    })
    .sort(
      (a, b) =>
        a.appt_date.localeCompare(b.appt_date) ||
        a.appt_time.localeCompare(b.appt_time),
    );
};
