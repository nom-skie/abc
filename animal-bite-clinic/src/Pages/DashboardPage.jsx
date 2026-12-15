import { Activity, AlertTriangle, PawPrint, Users, Wallet } from "lucide-react";
import { today } from "../utils/date";
import { peso } from "../utils/money";
import RecentPayments from "../Components/dashboard/RecentPayments";
import QuickActions from "../Components/dashboard/QuickActions";
import StatCard from "../Components/dashboard/StatCard";
import UpcomingFollowUps from "../Components/dashboard/UpcomingFollowUps";
import SectionTitle from "../Components/ui/SectionTitle";


export default function DashboardPage({
  user,
  patients,
  exposures,
  appointments,
  bills,
  adminMode,
  onViewAppointments,
  onAddPatient,
  onAddExposure,
  onAddAppointment,
  onAddBill,
  onOpenAdmin,
}) {
  const todayStr = today();

  const pendingAppointments = appointments
    .filter((a) => a.status === "Pending")
    .sort(
      (a, b) =>
        a.appt_date.localeCompare(b.appt_date) ||
        a.appt_time.localeCompare(b.appt_time),
    );

  const overdueCount = pendingAppointments.filter(
    (a) => a.appt_date < todayStr,
  ).length;

  const monthTotal = bills
    .filter((b) => b.payment_date?.startsWith(todayStr.slice(0, 7)))
    .reduce((sum, b) => sum + Number(b.net_amount || 0), 0);

  const stats = [
    {
      label: "Total Patients",
      value: patients.length,
      icon: Users,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Total Exposure Cases",
      value: exposures.length,
      icon: PawPrint,
      color: "bg-red-50 text-red-600",
    },
    {
      label: "Pending Follow-ups",
      value: pendingAppointments.length,
      icon: Activity,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Overdue Follow-ups",
      value: overdueCount,
      icon: AlertTriangle,
      color: "bg-red-50 text-red-600",
    },
    {
      label: "Collected This Month",
      value: peso(monthTotal),
      icon: Wallet,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <>
      <SectionTitle
        eyebrow="Clinic overview"
        title={`Good day, ${user?.name?? 'Clinic Staff'}`}
        description="Here's an overview of your animal bite clinic records."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>
      <div className="mt-7 grid gap-6 xl:grid-cols-2">
        <UpcomingFollowUps
          pendingAppointments={pendingAppointments}
          onViewAll={onViewAppointments}
        />
        <QuickActions
          adminMode={adminMode}
          onAddPatient={onAddPatient}
          onAddExposure={onAddExposure}
          onAddAppointment={onAddAppointment}
          onAddBill={onAddBill}
          onOpenAdmin={onOpenAdmin}
        />
      </div>
      <div className="mt-6">
        <RecentPayments bills={bills} />
      </div>
    </>
  );
}
