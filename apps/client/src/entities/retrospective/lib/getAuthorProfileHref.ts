import type { ListRetrospectiveResponse } from "../model/type";

// 회고록 작성자 프로필 경로 — 내 글은 편집 가능한 마이페이지로, 남의 글은 공개 프로필로 보낸다.
// authorId 가 없으면(서버 배포 전) 링크를 걸지 않는다.
// 선생님 계정은 프로필 조회가 404라 프로필 화면에서 "찾을 수 없음"으로 보인다.
export function getAuthorProfileHref(
  retrospective: Pick<ListRetrospectiveResponse, "isMine" | "authorId">,
): string | null {
  if (retrospective.isMine) return "/mypage";
  if (retrospective.authorId === undefined) return null;
  return `/users/${retrospective.authorId}`;
}
