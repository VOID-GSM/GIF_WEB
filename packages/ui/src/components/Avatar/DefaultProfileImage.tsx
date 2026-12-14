import React from "react";

// 프로필 이미지가 없는 사용자에게 보여주는 기본 이미지 (사람 실루엣).
// 부모 크기를 꽉 채우니 원형으로 자르는 래퍼(rounded-full overflow-hidden) 안에 넣는다.
export default function DefaultProfileImage({
  className = "",
  ...props
}: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 40 40"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`h-full w-full bg-gray-200 text-gray-400 ${className}`}
      {...props}
    >
      <circle cx="20" cy="15.5" r="7" fill="currentColor" />
      <path d="M5 40c0-8.3 6.7-14 15-14s15 5.7 15 14z" fill="currentColor" />
    </svg>
  );
}
