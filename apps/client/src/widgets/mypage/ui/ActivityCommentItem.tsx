import Link from "next/link";
import type { ReactNode } from "react";

import { formatTimestamp } from "@/entities/form";

interface ActivityCommentItemProps {
  href: string;
  /** 댓글이 달린 곳 (프로젝트·회고록 제목) */
  title: string;
  timestamp: string;
  content: string;
  /** 본문 아래 부가 정보 (작성자·좋아요 수·숨김 안내) */
  children?: ReactNode;
}

export default function ActivityCommentItem({
  href,
  title,
  timestamp,
  content,
  children,
}: ActivityCommentItemProps) {
  return (
    <li>
      <Link
        href={href}
        className="flex flex-col gap-1.5 rounded-lg border border-gray-100 px-4 py-3 transition-colors hover:bg-gray-100"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="truncate text-[13px] font-medium text-gray-700">
            {title}
          </span>
          <span className="shrink-0 text-[12px] text-gray-600">
            {formatTimestamp(timestamp)}
          </span>
        </div>
        <p className="whitespace-pre-wrap break-words text-[14px] text-gray-900">
          {content}
        </p>
        {children}
      </Link>
    </li>
  );
}
