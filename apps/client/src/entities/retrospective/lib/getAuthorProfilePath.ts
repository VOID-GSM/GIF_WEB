import type { ListRetrospectiveResponse } from "../model/type";

/**
 * 회고 작성자 프로필 경로.
 * 서버가 authorId를 주면 /users/{id}, 아직 없을 때 내 글이면 /mypage, 둘 다 아니면 링크를 걸지 않는다.
 */
export function getAuthorProfilePath({
  authorId,
  isMine,
}: Pick<ListRetrospectiveResponse, "authorId" | "isMine">): string | null {
  if (authorId !== undefined) return `/users/${authorId}`;
  if (isMine) return "/mypage";
  return null;
}
