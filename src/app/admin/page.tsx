import type { Metadata } from "next";
import { AdminApp } from "@/components/admin/AdminApp";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin — Dnes · Zítra · Navždy", robots: { index: false, follow: false } };

export default function AdminPage() {
  return <AdminApp apiUrl={process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api"} />;
}
