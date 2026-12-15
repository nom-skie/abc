import { motion } from "motion/react";
export default function StatCard({ label, value, icon: Icon, color }) {
  return (
    <motion.div
      className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <div className="flex items-center justify-between">
        <span
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}
        >
          <Icon size={21} />
        </span>
        <span className="text-xs text-slate-400">Current records</span>
      </div>
      <p className="mt-5 text-3xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-sm text-slate-500">{label}</p>
    </motion.div>
  );
}
