import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { fromBool } from "../utils/bool";
import { peso } from "../utils/money";
import Badge from "../Components/ui/Badge";

const fullName = (p) =>
  [p.first_name, p.middle_name, p.last_name].filter(Boolean).join(" ");

const address = (p) =>
  [p.street, p.barangay, p.municipality_name, p.province_name]
    .filter(Boolean)
    .join(", ") || "—";

function Info({ label, children }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium text-slate-800">
        {children || "—"}
      </p>
    </div>
  );
}

function Card({ title, children }) {
  return (
    <section className="mb-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
      <h3 className="mb-4 font-bold">{title}</h3>
      {children}
    </section>
  );
}

function Empty({ text }) {
  return <p className="text-sm text-slate-500">{text}</p>;
}

export default function PatientDetailPage({
  patients = [],
  exposures = [],
  appointments = [],
  bills = [],
}) {
  const { patientId } = useParams();
  const patient = patients.find((p) => String(p.patient_id) === patientId);

  if (!patient) {
    return (
      <div className="rounded-2xl border border-slate-100 bg-white p-7 shadow-sm">
        <p className="text-sm text-slate-600">Patient not found.</p>
        <Link
          to="/patients"
          className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-blue-600"
        >
          <ArrowLeft size={16} /> Back to patients
        </Link>
      </div>
    );
  }

  const myExposures = exposures.filter(
    (x) => x.patient_id === patient.patient_id,
  );
  const myAppointments = appointments.filter(
    (a) => a.patient_id === patient.patient_id,
  );
  const myBills = bills.filter((b) => b.patient_id === patient.patient_id);

  return (
    <>
      <Link
        to="/patients"
        className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
      >
        <ArrowLeft size={16} /> Back to patients
      </Link>

      <div className="mb-6">
        <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
          Patient profile
        </p>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          {fullName(patient)}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Registered {new Date(patient.created_at).toLocaleDateString("en-CA")}
        </p>
      </div>

      <Card title="Personal information">
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <Info label="Sex">{patient.sex}</Info>
          <Info label="Age">{patient.age}</Info>
          <Info label="Birth date">{patient.birth_date}</Info>
          <Info label="Contact no.">{patient.contact_no}</Info>
          <Info label="Email">{patient.email}</Info>
          <Info label="Address">{address(patient)}</Info>
        </div>
      </Card>

      <Card title="Medical information">
        <div className="grid gap-5 sm:grid-cols-2">
          <Info label="Hypertension">{fromBool(patient.has_hypertension)}</Info>
          <Info label="Allergies">{patient.allergies}</Info>
        </div>
      </Card>

      <Card title="ID cards">
        {patient.cards?.length ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {patient.cards.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-slate-100 p-4"
              >
                <p className="font-semibold">{c.card_name}</p>
                <p className="mt-1 text-sm text-slate-500">{c.id_number}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {c.expiry_date ? `Expires ${c.expiry_date}` : "No expiry"}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <Empty text="No ID cards on file." />
        )}
      </Card>

      <Card title={`Exposures (${myExposures.length})`}>
        {myExposures.length ? (
          <ul className="divide-y divide-slate-100 text-sm">
            {myExposures.map((x) => (
              <li
                key={x.exposure_id}
                className="flex justify-between gap-4 py-3"
              >
                <span className="font-medium">{x.exposure_type}</span>
                <span className="text-slate-500">
                  {[x.animal, x.exposure_date].filter(Boolean).join(" · ")}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <Empty text="No exposure records." />
        )}
      </Card>

      <Card title={`Appointments (${myAppointments.length})`}>
        {myAppointments.length ? (
          <ul className="divide-y divide-slate-100 text-sm">
            {myAppointments.map((a) => (
              <li
                key={a.appt_id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <span>
                  <span className="font-medium">{a.purpose}</span>
                  <span className="ml-2 text-slate-500">{a.appt_date}</span>
                </span>
                <Badge>{a.status}</Badge>
              </li>
            ))}
          </ul>
        ) : (
          <Empty text="No appointments." />
        )}
      </Card>

      <Card title={`Billing (${myBills.length})`}>
        {myBills.length ? (
          <ul className="divide-y divide-slate-100 text-sm">
            {myBills.map((b) => (
              <li key={b.bill_id} className="flex justify-between gap-4 py-3">
                <span>
                  <span className="font-medium">{b.service}</span>
                  <span className="ml-2 text-slate-500">{b.payment_date}</span>
                </span>
                <span className="font-semibold">{peso(b.net_amount)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <Empty text="No billing records." />
        )}
      </Card>
    </>
  );
}
