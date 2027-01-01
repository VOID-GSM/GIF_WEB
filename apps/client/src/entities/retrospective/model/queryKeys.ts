// 회고록 쿼리 키 — 기존 훅이 쓰는 ["retrospective", ...] 키와 같은 모양을 유지한다.
// 댓글은 별도 루트를 써서 북마크·삭제 후 ["retrospective"] 무효화에 함께 다시 불리지 않게 한다.
export const retrospectiveQueryKeys = {
  all: ["retrospective"] as const,
  detail: (id: number) => ["retrospective", id] as const,
  comments: (id: number) => ["retrospective-comments", id] as const,
  likeUsers: (id: number) => ["retrospective-likes", id] as const,
  commentLikeUsers: (id: number, commentId: number) =>
    ["retrospective-likes", id, "comments", commentId] as const,
  // 마이페이지 활동 목록 — myActivity 는 아래 세 목록의 공통 prefix 로, 회고록·댓글·좋아요가 바뀌면 함께 무효화한다.
  myActivity: ["users", "me", "retrospective"] as const,
  myComments: ["users", "me", "retrospective", "comments"] as const,
  myLikes: ["users", "me", "retrospective", "likes"] as const,
  myCommentLikes: ["users", "me", "retrospective", "comment-likes"] as const,
};

// 이미지 업로드는 에디터·썸네일 선택이 각자 요청하므로, 작성 화면이 업로드 중인지 한 키로 확인한다.
export const retrospectiveMutationKeys = {
  uploadImage: ["retrospective-image-upload"] as const,
};
