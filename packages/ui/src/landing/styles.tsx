import type { ReactNode } from "react";

// /intro 하위 페이지가 공유하는 스타일 조각.
// 다크모드 색은 tokens.css 의 .gif-intro 전용 팔레트를 따르고, 오버라이드가 없는 조합(bg-gray-900 버튼 등)만 dark: 로 보정한다.

/** 기본 버튼 — 짙은 알약형 */
export const BTN_PRIMARY =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gray-900 px-6 text-[15px] font-semibold text-white transition hover:bg-gray-800 active:scale-[0.98] dark:bg-yellow-600 dark:text-[#171717] dark:hover:bg-yellow-500";

/** 보조 버튼 — 테두리만 있는 알약형 */
export const BTN_SECONDARY =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full border border-gray-300 px-6 text-[15px] font-semibold text-gray-900 transition hover:border-gray-400 hover:bg-gray-100 active:scale-[0.98]";

/** 번역 문구의 <hl> 태그 — 글자 아래쪽에만 형광펜을 긋는다 */
export const highlight = (chunks: ReactNode) => (
  <span className="bg-[linear-gradient(transparent_62%,rgb(242_214_90/0.65)_62%)] px-0.5 dark:bg-[linear-gradient(transparent_86%,rgb(237_201_38)_86%)]">
    {chunks}
  </span>
);

interface SectionHeadingProps {
  title: ReactNode;
  description?: ReactNode;
  /** 페이지 최상단 제목이면 h1 로 렌더링한다 */
  as?: "h1" | "h2";
}

export function SectionHeading({
  title,
  description,
  as: Tag = "h2",
}: SectionHeadingProps) {
  return (
    <div>
      <Tag
        className={`break-keep font-bold leading-[1.2] tracking-[-0.03em] text-gray-900 ${
          Tag === "h1"
            ? "text-[36px] sm:text-[52px]"
            : "text-[30px] sm:text-[40px]"
        }`}
      >
        {title}
      </Tag>
      {description && (
        <p className="mt-4 max-w-2xl break-keep text-[16px] leading-relaxed text-gray-500 sm:text-[17px]">
          {description}
        </p>
      )}
    </div>
  );
}

/** GitHub 로고 */
export function GithubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.36-3.87-1.36-.53-1.34-1.3-1.7-1.3-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.79 2.73 1.27 3.4.97.1-.76.4-1.27.74-1.56-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.78 1.05.78 2.12v3.14c0 .31.2.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}
