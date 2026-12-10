import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin-login-form";

export const metadata: Metadata = { title: "Admin login | GRAPHIC." };

export default function AdminLoginPage() {
  return (
    <main className="grid min-h-svh place-items-center bg-ink text-paper">
      <AdminLoginForm />
    </main>
  );
}
