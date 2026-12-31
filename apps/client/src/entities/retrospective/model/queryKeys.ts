// 회고록 쿼리 키 — 기존 훅이 쓰는 ["retrospective", ...] 키와 같은 모양을 유지한다.
// 댓글은 별도 루트를 써서 북마크·삭제 후 ["retrospective"] 무효화에 함께 다시 불리지 않게 한다.
export const retrospectiveQueryKeys = {
  all: ["retrospective"] as const,
  detail: (id: number) => ["retrospective", id] as const,
  comments: (id: number) => ["retrospective-comments", id] as const,
};
