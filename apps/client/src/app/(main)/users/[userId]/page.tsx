import UserProfileView from "@/views/user-profile/ui/UserProfileView";

export default async function UserProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  return <UserProfileView userId={Number(userId)} />;
}
