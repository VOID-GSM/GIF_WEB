"use client";

import { useState } from "react";

import DefaultProfileImage from "./DefaultProfileImage";

interface ProfileImageProps {
  // 업로드 이미지·GitHub 아바타 URL (없으면 null/undefined)
  src?: string | null;
  alt: string;
}

// 사용자 프로필 이미지 — URL 이 없거나 로드에 실패하면 기본 프로필 이미지를 보여준다.
// 부모 크기를 꽉 채우니 원형으로 자르는 래퍼(rounded-full overflow-hidden) 안에 넣는다.
export default function ProfileImage({ src, alt }: ProfileImageProps) {
  const [failed, setFailed] = useState(false);
  const [prevSrc, setPrevSrc] = useState(src);

  // src 가 새 URL 로 바뀌면 이전 실패 상태를 초기화한다(안 그러면 계속 기본 이미지 표시).
  if (src !== prevSrc) {
    setPrevSrc(src);
    setFailed(false);
  }

  if (!src || failed) {
    return <DefaultProfileImage />;
  }

  return (
    // 업로드 이미지·GitHub 아바타 등 출처가 다양해 next/image 대신 img 를 쓴다
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className="h-full w-full object-cover"
      onError={() => setFailed(true)}
    />
  );
}
