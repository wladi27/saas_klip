import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardOverview from "@/components/dashboard/DashboardOverview";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard | Klipp",
  description: "Panel protegido para gestionar tu negocio.",
};

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardOverview />
    </ProtectedRoute>
  );
}
