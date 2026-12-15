import { useState } from "react";
import { peso } from "../../utils/money";
import EmptyRow from "../ui/EmptyRow";
import SearchInput from "../ui/SearchInput";
import Table from "../ui/Table";
import { Receipt } from "lucide-react";

export default function BillingTable({ bills, onViewReceipt }) {
  const [filter, setFilter] = useState("");

  const nameOf = (b) => `${b.first_name} ${b.last_name}`;

  const shown = [...bills]
    .sort((a, b) => b.bill_id - a.bill_id)
    .filter((b) =>
      `${nameOf(b)} ${b.service} ${b.method} ${b.ref_no ?? ""} ${b.payment_date}`
        .toLowerCase()
        .includes(filter.trim().toLowerCase()),
    );

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-bold">Billing records</h3>
          <p className="mt-1 text-xs text-slate-500">
            {filter ? `${shown.length} of ${bills.length}` : bills.length}{" "}
            billing records
          </p>
        </div>
        <SearchInput
          value={filter}
          onChange={setFilter}
          placeholder="Search by patient, service or payment"
        />
      </div>
      <Table
        columns={[
          "Bill ID",
          "Patient",
          "Service",
          "Payment",
          "Reference",
          "Date",
          "Amount",
          "Receipt",
        ]}
      >
        {shown.length === 0 ? (
          <EmptyRow
            columns={8}
            message={
              filter
                ? "No billing records match your search."
                : "No records found."
            }
          />
        ) : (
          shown.map((b) => (
            <tr key={b.bill_id} className="hover:bg-slate-50">
              <td className="whitespace-nowrap px-5 py-4 font-semibold">
                BILL-{String(b.bill_id).padStart(6, "0")}
              </td>
              <td className="px-5 py-4">{nameOf(b)}</td>
              <td className="px-5 py-4">{b.service}</td>
              <td className="px-5 py-4">{b.method}</td>
              <td className="px-5 py-4">{b.ref_no || "—"}</td>
              <td className="whitespace-nowrap px-5 py-4">{b.payment_date}</td>
              <td className="whitespace-nowrap px-5 py-4">
                <p className="font-semibold">{peso(b.net_amount)}</p>
                {Number(b.discount_amount) > 0 && (
                  <p className="mt-1 text-xs text-slate-500">
                    {peso(b.amount)} − {peso(b.discount_amount)} (
                    {b.discount_type})
                  </p>
                )}
              </td>
              <td className="px-5 py-4">
                <button
                  type="button"
                  onClick={() => onViewReceipt(b)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Receipt size={14} /> View
                </button>
              </td>
            </tr>
          ))
        )}
      </Table>
    </section>
  );
}
