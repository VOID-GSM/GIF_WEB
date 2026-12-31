"use client";

import { useState } from "react";

interface RetrospectiveCardThumbnailProps {
  src: string;
}

// 카드 상단 대표 이미지 — 불러오지 못하면 빈 회색 칸 대신 아예 숨긴다
export default function RetrospectiveCardThumbnail({
  src,
}: RetrospectiveCardThumbnailProps) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <div className="aspect-[16/9] w-full overflow-hidden rounded-[8px] bg-gray-100">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
