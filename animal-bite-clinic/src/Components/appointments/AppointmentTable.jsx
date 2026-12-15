import { useState } from "react";
import { isOverdue } from "../../utils/appointment";
import { today } from "../../utils/date";
import EmptyRow from "../ui/EmptyRow";
import SearchInput from "../ui/SearchInput";
import Select from "../ui/Select";
import Table from "../ui/Table";

const RANGES = [
  { value: "3", label: "3 days" },
  { value: "7", label: "7 days" },
  { value: "14", label: "14 days" },
  { value: "30", label: "30 days" },
  { value: "overdue", label: "Overdue" },
  { value: "all", label: "All pending" },
];

const hintFor = (range) => {
  if (range === "overdue")
    return "Pending follow-ups whose date has already passed.";
  if (range === "all")
    return "Every pending follow-up, including overdue ones.";
  return `Pending follow-ups in the next ${range} days.`;
};

export default function AppointmentTable({
  appointments,
  followUpDays,
  onFollowUpDaysChange,
  onStatusChange,
}) {
  const [filter, setFilter] = useState("");
  const todayStr = today();

  const nameOf = (a) => `${a.first_name} ${a.last_name}`;

  const shown = appointments.filter((a) =>
    `${nameOf(a)} ${a.contact_no} ${a.purpose} ${a.appt_date} ${a.notes ?? ""}`
      .toLowerCase()
      .includes(filter.trim().toLowerCase()),
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h3 className="font-bold">Follow-up appointments</h3>
          <p className="mt-1 text-xs text-slate-500">
            {filter
              ? `${shown.length} of ${appointments.length} pending appointments`
              : hintFor(followUpDays)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {RANGES.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => onFollowUpDaysChange(value)}
              className={`min-h-10 rounded-xl px-4 text-sm font-semibold ${followUpDays === value ? "bg-blue-600 text-white" : "border border-slate-200 text-slate-600 hover:bg-slate-50"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="border-b border-slate-100 p-5">
        <SearchInput
          value={filter}
          onChange={setFilter}
          placeholder="Search by patient, contact or date"
        />
      </div>

      <Table
        columns={[
          "Patient / Contact",
          "Date",
          "Time",
          "Purpose / Notes",
          "Status",
        ]}
      >
        {shown.length === 0 ? (
          <EmptyRow
            columns={5}
            message={
              filter
                ? "No appointments match your search."
                : "No pending follow-ups in this range."
            }
          />
        ) : (
          shown.map((a) => (
            <tr key={a.appt_id} className="hover:bg-slate-50">
              <td className="px-5 py-4">
                <p className="font-semibold">{nameOf(a)}</p>
                <p className="mt-1 text-xs text-slate-500">{a.contact_no}</p>
              </td>
              <td className="whitespace-nowrap px-5 py-4">
                {isOverdue(a, todayStr) ? (
                  <>
                    <span className="font-semibold text-red-600">
                      {a.appt_date}
                    </span>
                    <p className="mt-1 text-xs font-semibold text-red-600">
                      Overdue
                    </p>
                  </>
                ) : (
                  a.appt_date
                )}
              </td>
              <td className="whitespace-nowrap px-5 py-4">{a.appt_time}</td>
              <td className="px-5 py-4">
                <p>{a.purpose}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {a.notes || "No notes"}
                </p>
              </td>
              <td className="px-5 py-4">
                <Select
                  aria-label={`Status for ${nameOf(a)}`}
                  value={a.status}
                  onChange={(e) => onStatusChange(a.appt_id, e.target.value)}
                >
                  <option>Pending</option>
                  <option>Completed</option>
                  <option>Cancelled</option>
                </Select>
              </td>
            </tr>
          ))
        )}
      </Table>
      <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-400">
        Appointment deletion is available only in the Admin Dashboard.
      </p>
    </section>
  );
}
