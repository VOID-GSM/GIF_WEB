import { AdminRoleGuard } from "@/widgets/admin-role-guard";

// 관리자 가입 화면은 role 이 ADMIN 인 계정(첫 로그인 선생님)만 볼 수 있다.
export default function SignupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminRoleGuard>{children}</AdminRoleGuard>;
}
