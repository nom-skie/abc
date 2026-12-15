import { useEffect, useState } from "react";
import AdminAppointmentTable from "../Components/admin/AdminAppointmentTable";
import AdminBillTable from "../Components/admin/AdminBillTable";
import AdminEditForm, {
  getFields,
  toForm,
  toPayload,
} from "../Components/admin/AdminEditForm";
import AdminExposureTable from "../Components/admin/AdminExposureTable";
import AdminPatientTable from "../Components/admin/AdminPatientTable";
import AdminUserTable from "../Components/admin/AdminUserTable";
import SectionTitle from "../Components/ui/SectionTitle";
import { api } from "../services/api";
import { fullName } from "../utils/names";
import AdminLogTable from "../Components/admin/AdminLogsTable";

const editTitles = {
  patients: "Edit patient record",
  exposures: "Edit exposure record",
  appointments: "Edit appointment",
  bills: "Edit billing record",
};

// the name of the ID field of each kind of record
const idKeys = {
  patients: "patient_id",
  exposures: "exposure_id",
  appointments: "appt_id",
  bills: "bill_id",
};

export default function AdminPage({
  patients,
  exposures,
  appointments,
  bills,
  lookups,
  provinces,
  adminMode,
  currentUserId,
  onUpdatePatient,
  onUpdateExposure,
  onUpdateAppointment,
  onUpdateBill,
  onDeletePatient,
  onDeleteExposure,
  onDeleteAppointment,
  onDeleteBill,
}) {
  const [tab, setTab] = useState("patients");
  const [users, setUsers] = useState([]);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    api
      .getUsers()
      .then(setUsers)
      .catch(() => {});
  }, []);

  const updaters = {
    patients: onUpdatePatient,
    exposures: onUpdateExposure,
    appointments: onUpdateAppointment,
    bills: onUpdateBill,
  };

  const tabs = [
    { id: "patients", label: `Patients (${patients.length})` },
    { id: "exposures", label: `Exposures (${exposures.length})` },
    { id: "appointments", label: `Appointments (${appointments.length})` },
    { id: "bills", label: `Bills (${bills.length})` },
    { id: "users", label: `Users (${users.length})` },
    { id: "logs", label: "Logs" },
  ];

  const startEdit = (kind) => (record) => setEditing({ kind, record });

  // name of the patient the record belongs to, shown in the edit form title
  const ownerOf = (record) =>
    record.first_name
      ? fullName(record)
      : fullName(patients.find((p) => p.patient_id === record.patient_id));

  return (
    <>
      <SectionTitle
        eyebrow="Restricted management"
        title="Records management"
        description="Review, edit and remove records and manage accounts. Admin only."
      />

      <div className="mb-6 flex flex-wrap gap-2" role="tablist">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => {
              setTab(id);
              setEditing(null);
            }}
            className={`min-h-10 rounded-xl px-4 text-sm font-semibold transition ${
              tab === id
                ? "bg-blue-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {editing && editing.kind === tab && (
        <AdminEditForm
          key={editing.record[idKeys[tab]]}
          title={
            tab === "patients"
              ? editTitles[tab]
              : `${editTitles[tab]} · ${ownerOf(editing.record)}`
          }
          fields={getFields(tab, { lookups, provinces })}
          record={toForm(tab, editing.record)}
          onCancel={() => setEditing(null)}
          onSave={async (form) => {
            const ok = await updaters[tab](
              editing.record[idKeys[tab]],
              toPayload(tab, form),
            );
            if (ok) setEditing(null);
            return ok;
          }}
        />
      )}

      {tab === "patients" && (
        <AdminPatientTable
          patients={patients}
          adminMode={adminMode}
          onEdit={startEdit("patients")}
          onDelete={onDeletePatient}
        />
      )}
      {tab === "exposures" && (
        <AdminExposureTable
          exposures={exposures}
          patients={patients}
          adminMode={adminMode}
          onEdit={startEdit("exposures")}
          onDelete={onDeleteExposure}
        />
      )}
      {tab === "appointments" && (
        <AdminAppointmentTable
          appointments={appointments}
          adminMode={adminMode}
          onEdit={startEdit("appointments")}
          onDelete={onDeleteAppointment}
        />
      )}
      {tab === "bills" && (
        <AdminBillTable
          bills={bills}
          adminMode={adminMode}
          onEdit={startEdit("bills")}
          onDelete={onDeleteBill}
        />
      )}
      {tab === "users" && (
        <AdminUserTable
          users={users}
          setUsers={setUsers}
          currentUserId={currentUserId}
        />
      )}
      {tab === "logs" && <AdminLogTable />}
    </>
  );
}
