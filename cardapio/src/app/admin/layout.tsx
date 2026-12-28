import { AdminShell } from "@/components/admin/AdminShell";
import { getStoreSettings } from "@/lib/home-data";
import { requirePageAuth } from "@/middleware/auth";
import type { UserRole } from "@/types/user";
import styles from "./layout.module.css";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requirePageAuth();
  const role = (session.user as { role?: UserRole }).role;
  const storeSettings = await getStoreSettings();

  return (
    <div className={styles.layout}>
      <AdminShell storeSettings={storeSettings} role={role}>
          {children}
        </AdminShell>
    </div>
  );
}
