import { peso } from "../../utils/money";

export default function RecentPayments({ bills }) {
  const recent = [...bills].sort((a, b) => b.bill_id - a.bill_id).slice(0, 5);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="border-b border-slate-100 p-5">
        <h3 className="font-bold">Recent payments</h3>
        <p className="mt-1 text-xs text-slate-500">Latest billing records</p>
      </div>
      {recent.length === 0 ? (
        <p className="p-8 text-sm text-slate-400">No payments yet.</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {recent.map((b) => (
            <div
              key={b.bill_id}
              className="flex items-center justify-between gap-3 p-5"
            >
              <div>
                <p className="font-semibold">
                  {b.first_name} {b.last_name}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {b.service} · {b.method}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold">{peso(b.net_amount)}</p>
                <p className="text-xs text-slate-400">{b.payment_date}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
