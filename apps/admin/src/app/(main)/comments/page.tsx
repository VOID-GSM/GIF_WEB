import { redirect } from "next/navigation";

// 댓글 관리는 통계 페이지 안(/stats/comments)으로 옮겼다. 기존 주소·북마크는 새 위치로 보낸다.
export default function CommentsPage() {
  redirect("/stats/comments");
}
