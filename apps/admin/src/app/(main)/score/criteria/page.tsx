import { redirect } from "next/navigation";

// 심사가 학년별 1·2·3등 순위 선정으로 바뀌어 기존 항목 채점·평가 기준 화면은 막아 둔다(#285).
// 뷰 코드는 남겨 두었으니 다시 쓸 때는 이 리다이렉트만 되돌리면 된다.
export default function LegacyScorePage() {
  redirect("/score");
}
