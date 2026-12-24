import { AdminRoleGuard } from "@/widgets/admin-role-guard";
import AdminNavbar from "@/widgets/navbar/ui/AdminNavbar";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 쿠키를 client 와 공유하므로 토큰만으로는 부족하다. ADMIN 계정만 들인다.
  return (
    <AdminRoleGuard>
      <AdminNavbar />
      <main className="md:pl-[220px]">{children}</main>
    </AdminRoleGuard>
  );
}
