import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { fromBool } from "../../utils/bool";
import EmptyRow from "../ui/EmptyRow";
import Input from "../ui/Input";
import Table from "../ui/Table";

const fullName = (p) =>
  [p.first_name, p.middle_name, p.last_name].filter(Boolean).join(" ");

const address = (p) =>
  [p.street, p.barangay, p.municipality_name, p.province_name]
    .filter(Boolean)
    .join(", ") || "—";

export default function PatientTable({
  patients,
  totalCount,
  filter,
  onFilterChange,
}) {
  const navigate = useNavigate();
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-bold">Patient records</h3>
          <p className="mt-1 text-xs text-slate-500">
            {totalCount} patient records
          </p>
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search
            size={17}
            className="absolute left-3 top-3.5 text-slate-400"
          />
          <Input
            value={filter}
            onChange={(e) => onFilterChange(e.target.value)}
            placeholder="Filter patients by name/contact"
            className="pl-9"
          />
        </div>
      </div>
      <Table columns={["Patient", "Address", "Hypertension", "Registered"]}>
        {patients.length === 0 ? (
          <EmptyRow columns={4} />
        ) : (
          patients.map((p) => (
            <tr
              key={p.patient_id}
              onClick={() => navigate(`/patients/${p.patient_id}`)}
              className="cursor-pointer hover:bg-slate-50"
            >
              <td className="px-5 py-4">
                <p className="font-semibold">{fullName(p)}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {p.age != null ? `Age ${p.age}` : "Age —"} · {p.sex}
                </p>
                {p.email ? (
                  <p className="mt-1 text-xs text-slate-500">{p.email}</p>
                ) : (
                  <p className="mt-1 text-xs text-slate-500">{p.contact_no}</p>
                )}
              </td>
              <td className="px-5 py-4">{address(p)}</td>
              <td className="px-5 py-4">{fromBool(p.has_hypertension)}</td>
              <td className="px-5 py-4 whitespace-nowrap">
                {new Date(p.created_at).toLocaleDateString("en-CA")}
              </td>
            </tr>
          ))
        )}
      </Table>
    </section>
  );
}
