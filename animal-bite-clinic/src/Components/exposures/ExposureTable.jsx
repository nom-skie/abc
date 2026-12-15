import { useState } from "react";
import { Search } from "lucide-react";
import { fromBool } from "../../utils/bool";
import { fullName } from "../../utils/names";
import EmptyRow from "../ui/EmptyRow";
import Input from "../ui/Input";
import Table from "../ui/Table";

const CATEGORY_STYLE = {
  1: "bg-emerald-50 text-emerald-700",
  2: "bg-amber-50 text-amber-700",
  3: "bg-red-50 text-red-700",
};

export default function ExposureTable({ exposures, patients }) {
  const [filter, setFilter] = useState("");

  const patientOf = (x) => patients.find((p) => p.patient_id === x.patient_id);

  const rows = [...exposures]
    .sort(
      (a, b) =>
        b.exposure_date.localeCompare(a.exposure_date) ||
        b.exposure_id - a.exposure_id,
    )
    .filter((x) =>
      `${fullName(patientOf(x))} ${x.exposure_type} ${x.animal ?? ""}`
        .toLowerCase()
        .includes(filter.toLowerCase()),
    );

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-bold">Exposure history</h3>
          <p className="mt-1 text-xs text-slate-500">
            {exposures.length} exposure records
          </p>
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search
            size={17}
            className="absolute left-3 top-3.5 text-slate-400"
          />
          <Input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter by patient, type or animal"
            className="pl-9"
          />
        </div>
      </div>
      <Table
        columns={["Patient", "Exposure", "Animal", "WHO category", "Bleeding"]}
      >
        {rows.length === 0 ? (
          <EmptyRow columns={5} />
        ) : (
          rows.map((x) => (
            <tr key={x.exposure_id} className="hover:bg-slate-50">
              <td className="px-5 py-4">
                <p className="font-semibold">{fullName(patientOf(x))}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {patientOf(x)?.contact_no}
                </p>
              </td>
              <td className="px-5 py-4">
                {x.exposure_type}
                <p className="mt-1 text-xs text-slate-500">{x.exposure_date}</p>
                {x.notes && (
                  <p className="mt-1 max-w-xs text-xs text-slate-500">
                    {x.notes}
                  </p>
                )}
              </td>
              <td className="px-5 py-4">
                {x.animal ?? "—"}
                <p className="mt-1 text-xs text-slate-500">
                  {x.ownership ?? ""}
                </p>
              </td>
              <td className="px-5 py-4">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${CATEGORY_STYLE[x.who_category]}`}
                >
                  Category {["", "I", "II", "III"][x.who_category]}
                </span>
              </td>
              <td className="px-5 py-4">{fromBool(x.is_bleeding)}</td>
            </tr>
          ))
        )}
      </Table>
    </section>
  );
}
