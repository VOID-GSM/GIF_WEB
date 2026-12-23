import type { ListNoticeResponse } from "../model/type";

export interface NoticeViewer {
  /** 학번 앞자리에서 얻은 학년. 알 수 없으면 null */
  grade: number | null;
  /** 내가 속한 팀 이름. 팀이 없으면 null */
  teamName: string | null;
  /** 학생회 여부. 목록·상세에서 학생회 예외를 둘 때 쓴다 (isNoticeVisible은 보지 않는다) */
  isCouncil: boolean;
}

type NoticeTarget = Pick<
  ListNoticeResponse,
  "targetGrades" | "targetTeamNames" | "teacherOnly"
>;

/**
 * 공지가 "나한테 온 공지"인지 학년·팀 기준으로 판단한다.
 * - 선생님 전용 공지는 학생 대상이 아니므로 제외한다 (학생회에게만 내려온다, GIF_SERVER#321).
 * - 학년·팀 지정이 모두 없으면 전체 공지이므로 항상 보인다 (getNoticeTargetLabels의 "전체"와 같은 기준).
 * - 그 외에는 내 학년이나 내 팀이 대상에 포함될 때만 보인다.
 *
 * GET /api/notice가 요청자와 무관하게 전체 목록을 내려주기 때문에 클라이언트에서 걸러야 한다.
 * 학생회가 모든 공지를 보는 예외는 여기서 두지 않고, 목록·상세에서 viewer.isCouncil로 처리한다.
 * (배너처럼 "나한테 온 공지"만 보여야 하는 곳은 학생회도 이 기준을 따른다)
 */
export function isNoticeVisible(
  notice: NoticeTarget,
  viewer: NoticeViewer,
): boolean {
  if (notice.teacherOnly) return false;

  const targetGrades = notice.targetGrades ?? [];
  const targetTeamNames = notice.targetTeamNames ?? [];

  if (targetGrades.length === 0 && targetTeamNames.length === 0) return true;
  if (viewer.grade !== null && targetGrades.includes(viewer.grade)) return true;
  if (viewer.teamName !== null && targetTeamNames.includes(viewer.teamName)) {
    return true;
  }
  return false;
}
