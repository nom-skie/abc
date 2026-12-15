import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

const STYLES = {
  success: {
    box: "border-emerald-200 bg-emerald-50 text-emerald-800",
    Icon: CheckCircle2,
    icon: "text-emerald-600",
  },
  error: {
    box: "border-red-200 bg-red-50 text-red-800",
    Icon: AlertCircle,
    icon: "text-red-600",
  },
};

export default function ToastContainer({ toasts, onDismiss }) {
  return (
    <div
      className="pointer-events-none fixed right-4 top-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((t) => {
          const s = STYLES[t.type] ?? STYLES.success;
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 40, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              role={t.type === "error" ? "alert" : "status"}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${s.box}`}
            >
              <s.Icon size={20} className={`mt-0.5 shrink-0 ${s.icon}`} />
              <p className="flex-1">{t.message}</p>
              <button
                type="button"
                onClick={() => onDismiss(t.id)}
                aria-label="Dismiss"
                className="shrink-0 opacity-60 hover:opacity-100"
              >
                <X size={16} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
