import LandingPage from "@/components/marketing/LandingPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Klipp | SaaS para negocios digitales",
  description: "Plataforma SaaS multi-tenant para gestionar ventas, inventario, clientes y operaciones con seguridad y escalabilidad.",
};

export default function HomePage() {
  return <LandingPage />;
}
