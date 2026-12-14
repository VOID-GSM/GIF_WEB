import { notFound } from "next/navigation";

import UserProfileView from "@/views/user-profile/ui/UserProfileView";

export default async function UserProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  // 서버 라우트와 같이 숫자 ID 만 받는다
  if (!/^\d+$/.test(userId)) notFound();
  return <UserProfileView userId={Number(userId)} />;
}
