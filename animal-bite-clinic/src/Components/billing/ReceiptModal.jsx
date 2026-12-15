import { useEffect } from "react";
import { CheckCircle2, Printer, X } from "lucide-react";
import { peso } from "../../utils/money";
import Button from "../ui/Button";

const receiptNo = (id) => `OR-${String(id).padStart(6, "0")}`;

function Row({ label, children }) {
  return (
    <div className="flex justify-between gap-4 py-1.5 text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="text-right font-medium text-slate-800">{children}</span>
    </div>
  );
}

export default function ReceiptModal({ bill, onClose }) {
  useEffect(() => {
    if (!bill) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [bill, onClose]);

  if (!bill) return null;

  const discount = Number(bill.discount_amount) || 0;
  const patient = `${bill.first_name ?? ""} ${bill.last_name ?? ""}`.trim();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Payment receipt"
    >
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #receipt-print, #receipt-print * { visibility: visible !important; }
          #receipt-print { position: absolute; left: 0; top: 0; width: 100%; }
          .no-print { display: none !important; }
        }
      `}</style>

      <div
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div id="receipt-print" className="p-6 sm:p-7">
          <div className="text-center">
            <CheckCircle2 className="mx-auto text-emerald-600" size={40} />
            <h2 className="mt-2 text-lg font-bold">Payment Received</h2>
            <p className="text-xs text-slate-500">
              Animal Bite Center · Official Receipt
            </p>
          </div>

          <div className="mt-5 border-y border-dashed border-slate-300 py-3">
            <Row label="Receipt no.">{receiptNo(bill.bill_id)}</Row>
            <Row label="Date">{bill.payment_date}</Row>
            <Row label="Patient">{patient}</Row>
          </div>

          <div className="border-b border-dashed border-slate-300 py-3">
            <Row label="Service">{bill.service}</Row>
            <Row label="Payment method">{bill.method}</Row>
            {bill.ref_no && <Row label="Reference no.">{bill.ref_no}</Row>}
          </div>

          <div className="py-3">
            <Row label="Amount">{peso(bill.amount)}</Row>
            {discount > 0 && (
              <Row label={`Discount (${bill.discount_type})`}>
                − {peso(discount)}
              </Row>
            )}
            <div className="mt-2 flex justify-between border-t border-slate-200 pt-3 text-base font-bold">
              <span>Total paid</span>
              <span>{peso(bill.net_amount)}</span>
            </div>
          </div>

          <p className="mt-2 text-center text-xs text-slate-400">
            Thank you. Please keep this receipt for your records.
          </p>
        </div>

        <div className="no-print flex gap-3 border-t border-slate-100 p-4">
          <Button className="flex-1" onClick={() => window.print()}>
            <Printer size={18} /> Print
          </Button>
          <Button variant="secondary" className="flex-1" onClick={onClose}>
            <X size={18} /> Close
          </Button>
        </div>
      </div>
    </div>
  );
}
