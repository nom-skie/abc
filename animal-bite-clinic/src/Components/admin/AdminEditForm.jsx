import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { fromBool, toBool } from "../../utils/bool";
import { today } from "../../utils/date";
import Button from "../ui/Button";
import Field from "../ui/Field";
import Input from "../ui/Input";
import Select from "../ui/Select";
import TextArea from "../ui/TextArea";

const yesNoUnknown = ["No", "Yes", "Unknown"];
const statuses = ["Pending", "Completed", "Cancelled"];
const whoCategories = [
  { value: "1", label: "Category I" },
  { value: "2", label: "Category II" },
  { value: "3", label: "Category III" },
];

const str = (v) => (v == null ? "" : String(v));
const asOptions = (list, valueKey, labelKey) =>
  list.map((x) => ({ value: String(x[valueKey]), label: x[labelKey] }));

/* ---------- which fields each tab edits ---------- */
export function getFields(kind, { lookups, provinces } = {}) {
  if (kind === "patients") {
    return [
      { name: "first_name", label: "First name", type: "text", required: true },
      { name: "middle_name", label: "Middle name", type: "text" },
      { name: "last_name", label: "Last name", type: "text", required: true },
      {
        name: "sex",
        label: "Sex",
        type: "select",
        options: ["Male", "Female"],
      },
      { name: "birth_date", label: "Birth date", type: "date", max: today() },
      {
        name: "contact_no",
        label: "Contact number",
        type: "tel",
        required: true,
      },
      { name: "email", label: "Email", type: "email" },
      {
        name: "has_hypertension",
        label: "History of hypertension?",
        type: "select",
        options: yesNoUnknown,
      },
      { name: "address", type: "address", provinces },
    ];
  }

  if (kind === "exposures") {
    return [
      {
        name: "exposure_type_id",
        label: "Exposure type",
        type: "select",
        required: true,
        options: asOptions(
          lookups.exposure_types,
          "exposure_type_id",
          "type_name",
        ),
      },
      {
        name: "exposure_date",
        label: "Exposure date",
        type: "date",
        required: true,
        max: today(),
      },
      {
        name: "who_category",
        label: "WHO category",
        type: "select",
        required: true,
        options: whoCategories,
      },
      {
        name: "animal_type_id",
        label: "Animal type",
        type: "select",
        placeholder: "Not recorded",
        options: asOptions(
          lookups.animal_types,
          "animal_type_id",
          "animal_name",
        ),
      },
      {
        name: "animal_ownership_id",
        label: "Animal ownership",
        type: "select",
        placeholder: "Not recorded",
        options: asOptions(lookups.ownerships, "ownership_id", "label"),
      },
      {
        name: "is_bleeding",
        label: "Bleeding?",
        type: "select",
        options: yesNoUnknown,
      },
      {
        name: "weight",
        label: "Patient weight (kg)",
        type: "number",
        min: "0.1",
        step: "0.1",
      },
      { name: "notes", label: "Notes", type: "textarea", wide: true },
    ];
  }

  if (kind === "appointments") {
    return [
      {
        name: "appt_date",
        label: "Follow-up date",
        type: "date",
        required: true,
      },
      {
        name: "appt_time",
        label: "Appointment time",
        type: "time",
        required: true,
      },
      {
        name: "purpose",
        label: "Purpose / service",
        type: "select",
        options: [
          "Vaccination follow-up",
          "Initial consultation",
          "Wound assessment",
          "Other",
        ],
      },
      { name: "status", label: "Status", type: "select", options: statuses },
      { name: "notes", label: "Notes", type: "textarea", wide: true },
    ];
  }

  // bills
  return [
    {
      name: "service_id",
      label: "Service",
      type: "select",
      required: true,
      options: asOptions(lookups.services, "service_id", "service_name"),
    },
    {
      name: "method",
      label: "Payment method",
      type: "select",
      options: ["Cash", "Online payment", "Card"],
    },
    {
      name: "ref_no",
      label: "Payment reference number",
      type: "text",
      required: true,
      showIf: (f) => f.method !== "Cash",
    },
    {
      name: "payment_date",
      label: "Payment date",
      type: "date",
      required: true,
    },
    {
      name: "amount",
      label: "Amount (PHP)",
      type: "number",
      required: true,
      step: "0.01",
    },
    {
      name: "discount_type",
      label: "Discount",
      type: "select",
      options: ["None", "PWD", "Senior", "PhilHealth"],
    },
    {
      name: "discount_amount",
      label: "Discount amount (PHP)",
      type: "number",
      step: "0.01",
      showIf: (f) => f.discount_type !== "None",
    },
  ];
}

/* ---------- record from the server  ->  values shown in the form ---------- */
export function toForm(kind, r) {
  if (kind === "patients") {
    return {
      first_name: r.first_name,
      middle_name: str(r.middle_name),
      last_name: r.last_name,
      sex: r.sex,
      birth_date: str(r.birth_date),
      contact_no: str(r.contact_no),
      email: str(r.email),
      has_hypertension: fromBool(r.has_hypertension),
      province_id: str(r.province_id),
      municipality_id: str(r.municipality_id),
      barangay: str(r.barangay),
      street: str(r.street),
    };
  }
  if (kind === "exposures") {
    return {
      exposure_type_id: str(r.exposure_type_id),
      exposure_date: r.exposure_date,
      who_category: str(r.who_category),
      animal_type_id: str(r.animal_type_id),
      animal_ownership_id: str(r.animal_ownership_id),
      is_bleeding: fromBool(r.is_bleeding),
      weight: str(r.weight),
      notes: str(r.notes),
    };
  }
  if (kind === "appointments") {
    return {
      appt_date: r.appt_date,
      appt_time: r.appt_time,
      purpose: str(r.purpose),
      status: r.status,
      notes: str(r.notes),
    };
  }
  return {
    service_id: str(r.service_id),
    method: r.method,
    ref_no: str(r.ref_no),
    payment_date: r.payment_date,
    amount: str(r.amount),
    discount_type: r.discount_type,
    discount_amount: str(r.discount_amount),
  };
}

/* ---------- form values  ->  what the server expects ---------- */
export function toPayload(kind, form) {
  if (kind === "patients") {
    const {
      province_id,
      municipality_id,
      barangay,
      street,
      has_hypertension,
      ...rest
    } = form;
    const payload = { ...rest, has_hypertension: toBool(has_hypertension) };
    if (municipality_id)
      Object.assign(payload, { municipality_id, barangay, street });
    return payload;
  }
  if (kind === "exposures") {
    return { ...form, is_bleeding: toBool(form.is_bleeding) };
  }
  if (kind === "bills") {
    return {
      ...form,
      ref_no: form.method === "Cash" ? "" : form.ref_no,
      discount_amount:
        form.discount_type === "None" ? "0" : form.discount_amount,
    };
  }
  return form;
}

function AddressFields({ form, change, provinces = [] }) {
  const [municipalities, setMunicipalities] = useState([]);

  useEffect(() => {
    if (!form.province_id) {
      setMunicipalities([]);
      return;
    }
    let ignore = false;
    api
      .getMunicipalities(form.province_id)
      .then((list) => !ignore && setMunicipalities(list))
      .catch(() => !ignore && setMunicipalities([]));
    return () => {
      ignore = true;
    };
  }, [form.province_id]);

  return (
    <div className="sm:col-span-2 xl:col-span-3">
      <p className="mb-3 text-sm font-bold text-slate-700">Address</p>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Field label="Province">
          <Select
            value={form.province_id}
            onChange={(e) => {
              change("province_id", e.target.value);
              change("municipality_id", "");
            }}
          >
            <option value="">Select province</option>
            {provinces.map((p) => (
              <option key={p.province_id} value={p.province_id}>
                {p.province_name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Municipality / city">
          <Select
            required={!!form.province_id}
            disabled={!form.province_id}
            value={form.municipality_id}
            onChange={(e) => change("municipality_id", e.target.value)}
          >
            <option value="">Select municipality</option>
            {municipalities.map((m) => (
              <option key={m.municipality_id} value={m.municipality_id}>
                {m.municipality_name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Barangay">
          <Input
            value={form.barangay}
            onChange={(e) => change("barangay", e.target.value)}
          />
        </Field>
        <Field label="Street / house no.">
          <Input
            value={form.street}
            onChange={(e) => change("street", e.target.value)}
          />
        </Field>
      </div>
    </div>
  );
}

export default function AdminEditForm({
  title,
  fields,
  record,
  onSave,
  onCancel,
}) {
  const [form, setForm] = useState(record);
  const [saving, setSaving] = useState(false);

  const change = (name, value) => setForm((old) => ({ ...old, [name]: value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  const control = (f) => {
    const common = {
      required: f.required,
      value: form[f.name] ?? "",
      onChange: (e) => change(f.name, e.target.value),
    };
    if (f.type === "select") {
      return (
        <Select {...common}>
          {f.placeholder && <option value="">{f.placeholder}</option>}
          {f.options.map((o) =>
            typeof o === "object" ? (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ) : (
              <option key={o}>{o}</option>
            ),
          )}
        </Select>
      );
    }
    if (f.type === "textarea") return <TextArea {...common} />;
    return (
      <Input
        type={f.type}
        {...common}
        {...(f.max && { max: f.max })}
        {...(f.type === "number" && { min: f.min ?? "0", step: f.step })}
      />
    );
  };

  return (
    <form
      onSubmit={submit}
      className="mb-6 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-7"
    >
      <h3 className="mb-5 font-bold">{title}</h3>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {fields
          .filter((f) => !f.showIf || f.showIf(form))
          .map((f) =>
            f.type === "address" ? (
              <AddressFields
                key={f.name}
                form={form}
                change={change}
                provinces={f.provinces}
              />
            ) : (
              <div
                key={f.name}
                className={f.wide ? "sm:col-span-2 xl:col-span-3" : ""}
              >
                <Field label={f.label}>{control(f)}</Field>
              </div>
            ),
          )}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save changes"}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
