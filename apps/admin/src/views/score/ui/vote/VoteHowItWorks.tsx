import { VOTE_RANK_POINTS } from "@/entities/score";

const STEPS = [
  { title: "팀 3곳에 1·2·3순위 투표", body: "가장 우수한 팀에 1순위를 줍니다." },
  {
    title: "모든 선생님 표 합산",
    body: `1순위 ${VOTE_RANK_POINTS.first}점, 2순위 ${VOTE_RANK_POINTS.second}점, 3순위 ${VOTE_RANK_POINTS.third}점으로 더합니다.`,
  },
  { title: "합산 점수로 최종 순위 결정", body: "최종 1·2·3위는 전체 결과로 정해집니다." },
];

// 처음 보면 "내가 최종 1·2·3등을 정하는 건가?"로 오해하기 쉬워, 투표가 어떻게 순위가 되는지 순서대로 보여준다.
export default function VoteHowItWorks() {
  return (
    <ol className="grid grid-cols-1 gap-4 border-y border-gray-200 py-5 sm:grid-cols-3 sm:gap-8">
      {STEPS.map((step, i) => (
        <li key={step.title} className="flex gap-3">
          <span className="text-[22px] font-extralight leading-none tabular-nums text-gray-400">{i + 1}</span>
          <div className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-gray-900 dark:text-white">{step.title}</span>
            <span className="text-[13px] leading-relaxed text-gray-500">{step.body}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}
