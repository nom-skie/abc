import { useState } from "react";
import { api } from "../../services/api";
import { today } from "../../utils/date";
import Button from "../ui/Button";
import Field from "../ui/Field";
import Input from "../ui/Input";
import Select from "../ui/Select";
import TextArea from "../ui/TextArea";

export default function PatientForm({
  form,
  provinces,
  cardTypes = [],
  onChange,
  onSubmit,
  onCancel,
}) {
  const [municipalities, setMunicipalities] = useState([]);

  const handleProvince = async (provinceId) => {
    onChange("province_id", provinceId);
    onChange("municipality_id", "");
    if (!provinceId) return setMunicipalities([]);
    try {
      setMunicipalities(await api.getMunicipalities(provinceId));
    } catch {
      setMunicipalities([]);
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      className="mb-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7"
    >
      <h3 className="mb-5 font-bold">New patient record</h3>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Field label="First name">
          <Input
            required
            value={form.first_name}
            onChange={(e) => onChange("first_name", e.target.value)}
          />
        </Field>
        <Field label="Middle name (optional)">
          <Input
            value={form.middle_name}
            onChange={(e) => onChange("middle_name", e.target.value)}
          />
        </Field>
        <Field label="Last name">
          <Input
            required
            value={form.last_name}
            onChange={(e) => onChange("last_name", e.target.value)}
          />
        </Field>
        <Field label="Sex">
          <Select
            required
            value={form.sex}
            onChange={(e) => onChange("sex", e.target.value)}
          >
            <option value="">Select</option>
            <option>Male</option>
            <option>Female</option>
          </Select>
        </Field>
        <Field label="Birth date">
          <Input
            required
            type="date"
            max={today()}
            value={form.birth_date}
            onChange={(e) => onChange("birth_date", e.target.value)}
          />
        </Field>
        <Field label="Contact number">
          <Input
            required
            type="tel"
            pattern="^(09|\+639)\d{9}$"
            title="Use 09XXXXXXXXX or +639XXXXXXXXX"
            maxLength={11}
            value={form.contact_no}
            onChange={(e) => onChange("contact_no", e.target.value)}
            placeholder="09XXXXXXXXX"
          />
        </Field>
        <Field label="Email (optional)">
          <Input
            type="email"
            maxLength={100}
            value={form.email}
            onChange={(e) => onChange("email", e.target.value)}
            placeholder="name@example.com"
          />
        </Field>
        <Field label="History of hypertension?">
          <Select
            value={form.has_hypertension}
            onChange={(e) => onChange("has_hypertension", e.target.value)}
          >
            <option>No</option>
            <option>Yes</option>
            <option>Unknown</option>
          </Select>
        </Field>
        <div className="sm:col-span-2 xl:col-span-3">
          <Field label="Allergies (optional)">
            <TextArea
              maxLength={300}
              value={form.allergies}
              onChange={(e) => onChange("allergies", e.target.value)}
              placeholder="e.g. penicillin, tetanus toxoid, none known"
            />
          </Field>
        </div>
      </div>

      <h4 className="mb-3 mt-6 text-sm font-bold text-slate-700">Address</h4>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Field label="Province">
          <Select
            required
            value={form.province_id}
            onChange={(e) => handleProvince(e.target.value)}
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
            required
            disabled={!form.province_id}
            value={form.municipality_id}
            onChange={(e) => onChange("municipality_id", e.target.value)}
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
            onChange={(e) => onChange("barangay", e.target.value)}
          />
        </Field>
        <Field label="Street / house no. (optional)">
          <Input
            value={form.street}
            onChange={(e) => onChange("street", e.target.value)}
          />
        </Field>
      </div>
      <h4 className="mb-3 mt-6 text-sm font-bold text-slate-700">
        ID card (optional)
      </h4>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Field label="Card type">
          <Select
            value={form.card_id}
            onChange={(e) => onChange("card_id", e.target.value)}
          >
            <option value="">No card</option>
            {cardTypes.map((t) => (
              <option key={t.card_id} value={t.card_id}>
                {t.card_name}
              </option>
            ))}
          </Select>
        </Field>
        {form.card_id && (
          <>
            <Field label="ID number">
              <Input
                required
                value={form.card_number}
                onChange={(e) => onChange("card_number", e.target.value)}
              />
            </Field>
            <Field label="Expiry date (optional)">
              <Input
                type="date"
                value={form.card_expiry}
                onChange={(e) => onChange("card_expiry", e.target.value)}
              />
            </Field>
          </>
        )}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button type="submit">Save patient</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
