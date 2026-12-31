import type { CommentReportReason } from "./type";

export const COMMENT_REPORT_REASON_LABEL: Record<CommentReportReason, string> =
  {
    SPAM: "광고·도배",
    ABUSE: "욕설·비방",
    SEXUAL: "음란물",
    PRIVACY: "개인정보 노출",
    OTHER: "기타",
  };
