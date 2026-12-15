import { today } from "../../utils/date";
import { exposureOptions } from "../../utils/names";
import SearchSelect from "../ui/SearchSelect";
import Button from "../ui/Button";
import Field from "../ui/Field";
import Input from "../ui/Input";
import Select from "../ui/Select";

const METHODS = ["Cash", "Online payment", "Card"];

const DISCOUNT_BY_CARD = {
  "Senior Citizen ID": "Senior",
  "PWD ID": "PWD",
  "PhilHealth ID": "PhilHealth",
};

export default function BillingForm({
  form,
  patients = [],
  exposures = [],
  lookups = { services: [] },
  onChange,
  onSubmit,
  onCancel,
}) {
  const selectedCase = exposures.find(
    (x) => String(x.exposure_id) === String(form.exposure_id),
  );
  const patientCards =
    patients.find((p) => p.patient_id === selectedCase?.patient_id)?.cards ??
    [];

  const handleServiceChange = (serviceId) => {
    onChange("service_id", serviceId);
    const service = lookups.services.find(
      (s) => String(s.service_id) === serviceId,
    );
    if (Number(service?.unit_price) > 0) {
      onChange("amount", String(Number(service.unit_price)));
    }
  };

  const handleMethodChange = (method) => {
    onChange("method", method);
    if (method === "Cash") onChange("ref_no", "");
  };

  const handleDiscountType = (type) => {
    onChange("discount_type", type);
    if (type === "None") onChange("discount_amount", "0");
  };

  const net = Math.max(
    0,
    (Number(form.amount) || 0) - (Number(form.discount_amount) || 0),
  );

  return (
    <form
      onSubmit={onSubmit}
      className="mb-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7"
    >
      <h3 className="mb-5 font-bold">New billing record</h3>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Field label="Patient case">
          <SearchSelect
            required
            ariaLabel="Patient case"
            value={form.exposure_id}
            onChange={(v) => onChange("exposure_id", v)}
            options={exposureOptions(exposures, patients)}
            placeholder={
              exposures.length
                ? "Search by patient, type or date"
                : "Record an exposure first"
            }
          />
        </Field>
        <Field label="Service">
          <Select
            required
            value={form.service_id}
            onChange={(e) => handleServiceChange(e.target.value)}
          >
            <option value="">Select service</option>
            {lookups.services.map((s) => (
              <option key={s.service_id} value={s.service_id}>
                {s.service_name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Payment method">
          <Select
            value={form.method}
            onChange={(e) => handleMethodChange(e.target.value)}
          >
            {METHODS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </Select>
        </Field>
        {form.method !== "Cash" && (
          <Field label="Payment reference number">
            <Input
              required
              value={form.ref_no}
              onChange={(e) => onChange("ref_no", e.target.value)}
              placeholder="Enter transaction reference"
            />
          </Field>
        )}
        <Field label="Payment date">
          <Input
            required
            type="date"
            max={today()}
            value={form.payment_date}
            onChange={(e) => onChange("payment_date", e.target.value)}
          />
        </Field>
        <Field label="Amount (PHP)">
          <Input
            required
            type="number"
            min="0"
            step="0.01"
            value={form.amount}
            onChange={(e) => onChange("amount", e.target.value)}
            placeholder="0.00"
          />
        </Field>
        <Field label="Discount (patient ID card)">
          <Select
            value={form.discount_type}
            onChange={(e) => handleDiscountType(e.target.value)}
          >
            <option value="None">None</option>
            {patientCards.map((c) => {
              const expired = c.expiry_date && c.expiry_date < today();
              return (
                <option
                  key={c.id}
                  value={DISCOUNT_BY_CARD[c.card_name]}
                  disabled={expired}
                >
                  {c.card_name} ({c.id_number}){expired ? " - expired" : ""}
                </option>
              );
            })}
          </Select>
        </Field>
        <Field label="Discount amount (PHP)">
          <Input
            type="number"
            min="0"
            max={form.amount || undefined}
            step="0.01"
            disabled={form.discount_type === "None"}
            value={form.discount_amount}
            onChange={(e) => onChange("discount_amount", e.target.value)}
          />
        </Field>
        <Field label="Net amount (PHP)">
          <Input disabled value={net.toFixed(2)} />
        </Field>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button type="submit">Save billing record</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
