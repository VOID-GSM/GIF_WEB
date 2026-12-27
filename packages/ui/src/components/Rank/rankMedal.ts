// 1위 금, 2위 주황, 3위 은색. 공동 순위는 같은 rank라 같은 메달을 받는다.
// 메달 배지와 카드 테두리(frame)·바탕(surface)을 같은 색 계열로 맞춘다.
const MEDAL_SHADOW =
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_4px_10px_-4px_rgba(0,0,0,0.35)]";

export const MEDAL_STYLES = {
  1: {
    medal: `bg-gradient-to-br from-yellow-300 via-yellow-600 to-orange-400 ${MEDAL_SHADOW}`,
    frame:
      "bg-gradient-to-br from-yellow-500 via-orange-300 to-yellow-100 shadow-[0_24px_48px_-28px_rgba(237,180,38,0.6)] dark:to-yellow-600/20",
    surface:
      "bg-gradient-to-br from-yellow-50 via-white to-white dark:from-yellow-600/10 dark:via-gray-900 dark:to-gray-900",
    delay: "[animation-delay:0ms]",
  },
  2: {
    medal: `bg-gradient-to-br from-orange-200 via-orange-400 to-orange-800 ${MEDAL_SHADOW}`,
    frame:
      "bg-gradient-to-br from-orange-400 via-orange-200 to-orange-50 shadow-[0_20px_40px_-28px_rgba(234,120,40,0.45)] dark:to-orange-500/20",
    surface:
      "bg-gradient-to-br from-orange-50 via-white to-white dark:from-orange-500/10 dark:via-gray-900 dark:to-gray-900",
    delay: "[animation-delay:80ms]",
  },
  3: {
    medal: `bg-gradient-to-br from-gray-200 via-gray-400 to-gray-600 ${MEDAL_SHADOW}`,
    frame:
      "bg-gradient-to-br from-gray-500 via-gray-300 to-gray-200 shadow-[0_20px_40px_-28px_rgba(0,0,0,0.35)] dark:from-gray-500 dark:via-gray-700 dark:to-gray-800",
    surface:
      "bg-gradient-to-br from-gray-200 via-white to-white dark:from-white/5 dark:via-gray-900 dark:to-gray-900",
    delay: "[animation-delay:160ms]",
  },
} as const;

export type MedalPlace = keyof typeof MEDAL_STYLES;

export function toMedalPlace(rank: number): MedalPlace | null {
  return rank >= 1 && rank <= 3 ? (rank as MedalPlace) : null;
}
