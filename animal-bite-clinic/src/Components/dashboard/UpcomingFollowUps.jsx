import { today } from "../../utils/date";
import Badge from "../ui/Badge";
import Button from "../ui/Button";

export default function UpcomingFollowUps({ pendingAppointments, onViewAll }) {
  const todayStr = today();

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 p-5">
        <div>
          <h3 className="font-bold">Upcoming follow-ups</h3>
          <p className="mt-1 text-xs text-slate-500">
            Pending vaccination appointments, soonest first
          </p>
        </div>
        <Button variant="secondary" onClick={onViewAll}>
          View all
        </Button>
      </div>
      {pendingAppointments.length === 0 ? (
        <p className="p-8 text-sm text-slate-400">No pending follow-ups.</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {pendingAppointments.slice(0, 5).map((a) => {
            const overdue = a.appt_date < todayStr;
            return (
              <div
                key={a.appt_id}
                className="flex items-center justify-between gap-3 p-5"
              >
                <div>
                  <p className="font-semibold">
                    {a.first_name} {a.last_name}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {a.purpose || "Follow-up"} · {a.appt_time}
                  </p>
                </div>
                <div className="text-right">
                  <p
                    className={`text-sm font-semibold ${overdue ? "text-red-600" : ""}`}
                  >
                    {a.appt_date}
                  </p>
                  {overdue ? (
                    <span className="text-xs font-semibold text-red-600">
                      Overdue
                    </span>
                  ) : (
                    <Badge>{a.status}</Badge>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
