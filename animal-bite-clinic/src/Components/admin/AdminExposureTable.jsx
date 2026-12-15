import { useState } from "react";
import { Pencil, X } from "lucide-react";
import { fromBool } from "../../utils/bool";
import { fullName } from "../../utils/names";
import Button from "../ui/Button";
import EmptyRow from "../ui/EmptyRow";
import SearchInput from "../ui/SearchInput";
import Table from "../ui/Table";

export default function AdminExposureTable({
  exposures,
  patients,
  adminMode,
  onEdit,
  onDelete,
}) {
  const [filter, setFilter] = useState("");

  const patientOf = (x) => patients.find((p) => p.patient_id === x.patient_id);

  const shown = [...exposures]
    .sort(
      (a, b) =>
        b.exposure_date.localeCompare(a.exposure_date) ||
        b.exposure_id - a.exposure_id,
    )
    .filter((x) =>
      `${fullName(patientOf(x))} ${x.exposure_type} ${x.animal ?? ""} ${x.exposure_date}`
        .toLowerCase()
        .includes(filter.trim().toLowerCase()),
    );

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-bold">Manage exposure records</h3>
          <p className="mt-1 text-xs text-slate-500">
            {filter
              ? `${shown.length} of ${exposures.length}`
              : exposures.length}{" "}
            exposure records
          </p>
        </div>
        <SearchInput
          value={filter}
          onChange={setFilter}
          placeholder="Search by patient, type or animal"
        />
      </div>
      <Table
        columns={[
          "Patient",
          "Exposure",
          "Animal",
          "WHO category",
          "Admin action",
        ]}
      >
        {shown.length === 0 ? (
          <EmptyRow
            columns={5}
            message={
              filter ? "No exposures match your search." : "No records found."
            }
          />
        ) : (
          shown.map((x) => (
            <tr key={x.exposure_id} className="hover:bg-slate-50">
              <td className="px-5 py-4">
                <p className="font-semibold">{fullName(patientOf(x))}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {patientOf(x)?.contact_no}
                </p>
              </td>
              <td className="px-5 py-4">
                {x.exposure_type}
                <p className="mt-1 text-xs text-slate-500">
                  {x.exposure_date} · Bleeding: {fromBool(x.is_bleeding)}
                </p>
              </td>
              <td className="px-5 py-4">
                {x.animal ?? "—"}
                <p className="mt-1 text-xs text-slate-500">
                  {x.ownership ?? ""}
                </p>
              </td>
              <td className="px-5 py-4">
                Category {["", "I", "II", "III"][x.who_category]}
              </td>
              <td className="px-5 py-4">
                {adminMode ? (
                  <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" onClick={() => onEdit(x)}>
                      <Pencil size={16} /> Edit
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => onDelete(x.exposure_id)}
                    >
                      <X size={16} /> Delete
                    </Button>
                  </div>
                ) : (
                  <span className="text-xs text-slate-400">
                    Admin access required
                  </span>
                )}
              </td>
            </tr>
          ))
        )}
      </Table>
    </section>
  );
}
