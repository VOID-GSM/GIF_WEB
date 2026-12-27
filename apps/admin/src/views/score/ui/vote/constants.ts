import { VOTE_RANK_POINTS, type VoteSlot } from "@/entities/score";

// 순위 선정·득표 집계 탭이 같은 학년을 기억하도록 키를 공유한다.
export const SCORE_GRADE_STORAGE_KEY = "score_assign_grade";

// 담당 선생님이 준 심사 관점. 순위를 고를 때 참고만 하고 항목별 점수는 매기지 않는다.
export const VOTE_GUIDE_SECTIONS: {
  title: string;
  items: { label?: string; question: string }[];
}[] = [
  {
    title: "가. 창의성 및 독창성",
    items: [
      {
        label: "아이디어의 참신성",
        question:
          "기존 작품이나 일반적인 아이디어와 차별화되는 새로운 발상이나 접근 방식이 있는가?",
      },
      {
        label: "기술 활용의 독창성",
        question:
          "소프트웨어 기술, 알고리즘, 데이터, 도구 등을 창의적으로 활용하였는가?",
      },
      {
        label: "문제 해결 방식의 차별성",
        question:
          "주어진 문제를 해결하는 과정이나 방법이 기존 방식과 다르게 설계되었는가?",
      },
    ],
  },
  {
    title: "나. 작품 완성도",
    items: [
      {
        label: "기능 구현 완성도",
        question:
          "기획한 주요 기능이 실제로 구현되어 있으며, 사용자가 정상적으로 실행할 수 있는가?",
      },
      {
        label: "프로그램 안정성",
        question:
          "실행 중 오류나 버그가 적고, 다양한 상황에서도 안정적으로 작동하는가?",
      },
      {
        label: "사용자 편의성 및 완성도",
        question:
          "화면 구성, 메뉴, 버튼 등이 직관적이며 사용자가 쉽게 이해하고 사용할 수 있는가?",
      },
    ],
  },
  {
    title: "다. 작품 설명",
    items: [
      { question: "부스 운영자가 작품을 명확하고 체계적으로 설명했는가?" },
      {
        question:
          "작품의 기술적 특징을 충분히 설명하고 부스 참가자의 이해를 돕는가?",
      },
      {
        question:
          "완성된 작품의 계획 단계부터 완성 과정까지의 흐름을 잘 설명했는가?",
      },
    ],
  },
];

// 선생님 한 명이 주는 표는 최종 순위(1등·2등·3등)와 헷갈리지 않도록 "1·2·3순위"라고 부른다.
// 색은 브랜드 노랑 한 가지를 진하기만 달리해 쓴다(1순위가 가장 진함).
// solid: 선택된 순위 버튼·순위 칸(다크모드에서도 색이 바뀌지 않도록 임의값 사용)
export const SLOT_META: Record<VoteSlot, { label: string; short: string; points: number; solid: string }> = {
  first: {
    label: "1순위",
    short: "1",
    points: VOTE_RANK_POINTS.first,
    solid: "border-[#edc926] bg-[#edc926] text-[#262626]",
  },
  second: {
    label: "2순위",
    short: "2",
    points: VOTE_RANK_POINTS.second,
    solid: "border-[#f2d65a] bg-[#f8e9a5] text-[#262626]",
  },
  third: {
    label: "3순위",
    short: "3",
    points: VOTE_RANK_POINTS.third,
    solid: "border-[#f8e9a5] bg-[#fdf9e7] text-[#5c4a00]",
  },
};
