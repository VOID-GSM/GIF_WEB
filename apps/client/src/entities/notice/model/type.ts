// 공지에 태그된 선생님 — GetNoticeTeacherResponse
export interface NoticeTeacher {
  userId: number;
  name: string;
}

// POST /api/notice — 공지 등록 (선생님과 학생회 학생이 작성 가능, 범위 동일)
// targetGrades·targetProjectIds가 모두 비어 있으면 전체 공지로 처리된다.
// taggedTeacherIds는 공지 대상과 별개로, 태그된 선생님에게 알림을 보낸다(최대 20명, 본인 제외).
// tagAllTeachers가 true면 선생님 전원을 태그하며, taggedTeacherIds와 함께 지정하면 400이다.
// teacherOnly가 true면 학생에게 보이지 않는 선생님 전용 공지다(학년·팀과 함께 지정하면 400, 디스코드 미전송).
export interface PostNoticeRequest {
  title: string;
  content: string;
  targetGrades: number[];
  targetProjectIds: number[];
  taggedTeacherIds: number[];
  tagAllTeachers: boolean;
  teacherOnly: boolean;
  // POST /api/notice/image로 올린 이미지 URL. 보여줄 순서대로 최대 10개, 중복이면 400이다.
  imageUrls: string[];
}

// GET /api/notice — 공지 목록
export interface ListNoticeResponse {
  id: number;
  title: string;
  targetGrades: number[];
  targetTeamNames: string[];
  // 서버 배포 전 응답에는 없을 수 있어 optional로 둔다.
  taggedTeachers?: NoticeTeacher[];
  // true면 선생님 전체 태그 — 이때 taggedTeachers는 빈 배열이다.
  taggedAllTeachers?: boolean;
  // 선생님 전용 공지 — 일반 학생에게는 내려오지 않고, 학생회·선생님에게만 내려온다 (GIF_SERVER#321).
  teacherOnly?: boolean;
  // 첨부 이미지 URL(올린 순서). 서버 배포 전 응답에는 없을 수 있어 optional로 둔다.
  imageUrls?: string[];
  createdAt: string;
}

// GET /api/notice/{noticeId} — 공지 상세
export interface DetailNoticeResponse {
  id: number;
  title: string;
  content: string;
  targetGrades: number[];
  targetTeamNames: string[];
  // 서버 배포 전 응답에는 없을 수 있어 optional로 둔다.
  taggedTeachers?: NoticeTeacher[];
  // true면 선생님 전체 태그 — 이때 taggedTeachers는 빈 배열이다.
  taggedAllTeachers?: boolean;
  // 선생님 전용 공지 — 일반 학생에게는 내려오지 않고, 학생회·선생님에게만 내려온다 (GIF_SERVER#321).
  teacherOnly?: boolean;
  // 첨부 이미지 URL(올린 순서). 서버 배포 전 응답에는 없을 수 있어 optional로 둔다.
  imageUrls?: string[];
  createdAt: string;
}
