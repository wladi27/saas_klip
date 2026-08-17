import type { Metadata } from "next";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardOverview from "@/components/dashboard/DashboardOverview";

export const metadata: Metadata = {
  title: "Dashboard | Klipp",
  description: "Panel protegido para gestionar tu negocio.",
};

export default function Ecommerce() {
  return (
    <ProtectedRoute>
      <DashboardOverview />
    </ProtectedRoute>
  );
}
