import { today } from "../../utils/date";
import { patientOptions } from "../../utils/names";
import SearchSelect from "../ui/SearchSelect";
import Button from "../ui/Button";
import Field from "../ui/Field";
import Input from "../ui/Input";
import Select from "../ui/Select";
import TextArea from "../ui/TextArea";

const WHO_CATEGORIES = [
  { value: 1, label: "Category I – touching or feeding; lick on intact skin" },
  { value: 2, label: "Category II – nibbling or minor scratch, no bleeding" },
  {
    value: 3,
    label:
      "Category III – bite or scratch that breaks the skin; lick on broken skin or mucous membrane",
  },
];

export default function ExposureForm({
  form,
  patients,
  lookups,
  onChange,
  onSubmit,
  onCancel,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="mb-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7"
    >
      <h3 className="mb-5 font-bold">New exposure record</h3>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Field label="Patient">
          <SearchSelect
            required
            ariaLabel="Patient"
            value={form.patient_id}
            onChange={(v) => onChange("patient_id", v)}
            options={patientOptions(patients)}
            placeholder={
              patients.length
                ? "Search patient by name or contact"
                : "Register a patient first"
            }
          />
        </Field>
        <Field label="Exposure type">
          <Select
            required
            value={form.exposure_type_id}
            onChange={(e) => onChange("exposure_type_id", e.target.value)}
          >
            <option value="">Select type</option>
            {lookups.exposure_types.map((t) => (
              <option key={t.exposure_type_id} value={t.exposure_type_id}>
                {t.type_name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Exposure date">
          <Input
            required
            type="date"
            max={today()}
            value={form.exposure_date}
            onChange={(e) => onChange("exposure_date", e.target.value)}
          />
        </Field>
        <Field label="Animal type">
          <Select
            value={form.animal_type_id}
            onChange={(e) => onChange("animal_type_id", e.target.value)}
          >
            <option value="">Select animal</option>
            {lookups.animal_types.map((a) => (
              <option key={a.animal_type_id} value={a.animal_type_id}>
                {a.animal_name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Animal ownership">
          <Select
            value={form.animal_ownership_id}
            onChange={(e) => onChange("animal_ownership_id", e.target.value)}
          >
            <option value="">Select ownership</option>
            {lookups.ownerships.map((o) => (
              <option key={o.ownership_id} value={o.ownership_id}>
                {o.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="WHO category">
          <Select
            required
            value={form.who_category}
            onChange={(e) => onChange("who_category", e.target.value)}
          >
            <option value="">Select category</option>
            {WHO_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Bleeding?">
          <Select
            value={form.is_bleeding}
            onChange={(e) => onChange("is_bleeding", e.target.value)}
          >
            <option>No</option>
            <option>Yes</option>
            <option>Unknown</option>
          </Select>
        </Field>
        <Field label="Patient weight in kg (optional)">
          <Input
            type="number"
            min="0.1"
            max="500"
            step="0.1"
            value={form.weight}
            onChange={(e) => onChange("weight", e.target.value)}
          />
        </Field>
        <div className="sm:col-span-2 xl:col-span-3">
          <Field label="Notes (optional)">
            <TextArea
              value={form.notes}
              onChange={(e) => onChange("notes", e.target.value)}
              placeholder="Wound location, first aid given, other details..."
            />
          </Field>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button type="submit">Save exposure</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
