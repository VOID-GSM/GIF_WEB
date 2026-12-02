// 공지에 태그된 선생님 — GetNoticeTeacherResponse
export interface NoticeTeacher {
  userId: number;
  name: string;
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
  // 선생님 전용 공지 — 학생에게는 서버가 내려주지 않으므로 표시용으로만 둔다.
  teacherOnly?: boolean;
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
  // 선생님 전용 공지 — 학생에게는 서버가 내려주지 않으므로 표시용으로만 둔다.
  teacherOnly?: boolean;
  createdAt: string;
}
