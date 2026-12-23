import { VOTE_RANK_POINTS, type VoteSlot } from "@/entities/score";

// 순위 선정·득표 집계 탭이 같은 학년을 기억하도록 키를 공유한다.
export const SCORE_GRADE_STORAGE_KEY = "score_assign_grade";

// 담당 선생님이 준 심사 관점. 순위를 고를 때 참고만 하고 항목별 점수는 매기지 않는다.
export const VOTE_GUIDE_SECTIONS: { title: string; items: { label?: string; question: string }[] }[] = [
  {
    title: "가. 창의성 및 독창성",
    items: [
      {
        label: "아이디어의 참신성",
        question: "기존 작품이나 일반적인 아이디어와 차별화되는 새로운 발상이나 접근 방식이 있는가?",
      },
      {
        label: "기술 활용의 독창성",
        question: "소프트웨어 기술, 알고리즘, 데이터, 도구 등을 창의적으로 활용하였는가?",
      },
      {
        label: "문제 해결 방식의 차별성",
        question: "주어진 문제를 해결하는 과정이나 방법이 기존 방식과 다르게 설계되었는가?",
      },
    ],
  },
  {
    title: "나. 작품 완성도",
    items: [
      {
        label: "기능 구현 완성도",
        question: "기획한 주요 기능이 실제로 구현되어 있으며, 사용자가 정상적으로 실행할 수 있는가?",
      },
      {
        label: "프로그램 안정성",
        question: "실행 중 오류나 버그가 적고, 다양한 상황에서도 안정적으로 작동하는가?",
      },
      {
        label: "사용자 편의성 및 완성도",
        question: "화면 구성, 메뉴, 버튼 등이 직관적이며 사용자가 쉽게 이해하고 사용할 수 있는가?",
      },
    ],
  },
  {
    title: "다. 작품 설명",
    items: [
      { question: "부스 운영자가 작품을 명확하고 체계적으로 설명했는가?" },
      { question: "작품의 기술적 특징을 충분히 설명하고 부스 참가자의 이해를 돕는가?" },
      { question: "완성된 작품의 계획 단계부터 완성 과정까지의 흐름을 잘 설명했는가?" },
    ],
  },
];

export const SLOT_META: Record<VoteSlot, { label: string; points: number; tone: string }> = {
  first: {
    label: "1등",
    points: VOTE_RANK_POINTS.first,
    tone: "border-yellow-600 bg-yellow-50 text-yellow-800",
  },
  second: {
    label: "2등",
    points: VOTE_RANK_POINTS.second,
    tone: "border-gray-400 bg-gray-100 text-gray-700 dark:text-gray-200",
  },
  third: {
    label: "3등",
    points: VOTE_RANK_POINTS.third,
    tone: "border-orange-400 bg-orange-50 text-orange-700",
  },
};
