"use client";

import { useState } from "react";

interface ProfileAvatarProps {
  src: string | null | undefined;
  /** 크기·모양 클래스 (예: "h-8 w-8") */
  className?: string;
  /** 이미지 대체 텍스트 — 옆에 이름이 함께 보이면 비워 둔다 */
  alt?: string;
}

// 프로필 사진 — 없거나 주소가 깨졌으면 기본 프로필(사람 실루엣)을 보여준다.
export default function ProfileAvatar({
  src,
  className = "h-8 w-8",
  alt = "",
}: ProfileAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (src && failedSrc !== src) {
    return (
      // 프로필 이미지는 외부 URL이라 next/image 대신 img 사용
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        onError={() => setFailedSrc(src)}
        className={`shrink-0 rounded-full bg-gray-100 object-cover ${className}`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`shrink-0 overflow-hidden rounded-full bg-gray-200 text-gray-400 ${className}`}
    >
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-full w-full">
        <circle cx="12" cy="9.5" r="4" />
        {/* 몸통은 원 바닥 밖까지 그려서, 바깥 원(rounded-full)의 곡선을 따라 잘리게 한다 */}
        <ellipse cx="12" cy="24.5" rx="8.5" ry="9" />
      </svg>
    </div>
  );
}
