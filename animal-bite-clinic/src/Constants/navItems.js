import {
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  ShieldCheck,
  Users,
  PawPrint
} from "lucide-react";

export const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { path: "/patients", label: "Patients", icon: Users },
  { path: "/exposures", label: "Exposures", icon: PawPrint },
  { path: "/appointments", label: "Appointments", icon: CalendarDays },
  { path: "/billing", label: "Billing", icon: CreditCard },
  {
    path: "/admin",
    label: "Admin Dashboard",
    icon: ShieldCheck,
    adminOnly: true,
  },
];
