import { Plus } from "lucide-react";
import BillingForm from "../Components/billing/BillingForm";
import BillingTable from "../Components/billing/BillingTable";
import Button from "../Components/ui/Button";
import SectionTitle from "../Components/ui/SectionTitle";
import ReceiptModal from "../Components/billing/ReceiptModal";
export default function BillingPage({
  patients,
  exposures,
  lookups,
  bills,
  showForm,
  onToggleForm,
  form,
  onFormChange,
  onSubmit,
  receiptBill,
  onViewReceipt,
  onCloseReceipt,
}) {
  return (
    <>
      <SectionTitle
        eyebrow="Payments and invoices"
        title="Billing Management"
        description="Record clinic services, payment method, reference numbers, and dates."
        action={
          <Button onClick={onToggleForm}>
            <Plus size={18} /> Add billing record
          </Button>
        }
      />
      {showForm && (
        <BillingForm
          form={form}
          patients={patients}
          exposures={exposures}
          lookups={lookups}
          onChange={onFormChange}
          onSubmit={onSubmit}
          onCancel={onToggleForm}
        />
      )}
      <BillingTable bills={bills} onViewReceipt={onViewReceipt} />
      <ReceiptModal bill={receiptBill} onClose={onCloseReceipt} />
    </>
  );
}
