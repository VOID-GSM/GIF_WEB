<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="apps/client/public/dark.GIF.logo.png">
  <img src="apps/client/public/GIF.logo.png" alt="GIF 로고" width="220">
</picture>

### GSM Idea Festival

**광주소프트웨어마이스터고등학교 아이디어 페스티벌 통합 운영 플랫폼**

팀 구성부터 자료 제출, 평가, 점수 집계까지 — 아이디어 페스티벌의 모든 과정을 GIF 하나로.

<br>

[![Website](https://img.shields.io/badge/gif.io.kr-FFE14D?style=for-the-badge&logo=googlechrome&logoColor=black)](https://gif.io.kr)
[![Issues](https://img.shields.io/github/issues/VOID-GSM/GIF_WEB?style=for-the-badge&color=222222)](https://github.com/VOID-GSM/GIF_WEB/issues)
[![Pull Requests](https://img.shields.io/github/issues-pr-closed/VOID-GSM/GIF_WEB?style=for-the-badge&color=222222&label=merged%20PRs)](https://github.com/VOID-GSM/GIF_WEB/pulls?q=is%3Apr+is%3Aclosed)

<br>

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript_5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Turborepo](https://img.shields.io/badge/Turborepo-EF4444?style=flat-square&logo=turborepo&logoColor=white)
![TanStack Query](https://img.shields.io/badge/TanStack_Query_5-FF4154?style=flat-square&logo=reactquery&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)

</div>

<br>

## 📌 소개

**GIF**는 매년 열리는 교내 **아이디어 페스티벌**을 운영하기 위해 만든 서비스예요.
종이와 메신저로 흩어져 있던 기획서 제출, 양식 배포, 심사, 점수 합산을 하나의 웹 플랫폼으로 옮겨
**학생은 프로젝트에만 집중하고, 선생님은 클릭 몇 번으로 평가와 집계를 끝낼 수 있도록** 했습니다.

> 교내에서 실제로 사용 중이며, 웹 개발 동아리 **VOID**가 개발·유지보수하고 있어요.

<br>

## ✨ 주요 기능

<table>
  <tr>
    <th width="50%">🎓 학생 (Client)</th>
    <th width="50%">🧑‍🏫 선생님 (Admin)</th>
  </tr>
  <tr valign="top">
    <td>
      <b>팀 프로젝트 관리</b><br>
      팀 구성부터 프로젝트 소개·진행 상황까지 한 곳에서 관리
      <br><br>
      <b>자료 제출</b><br>
      선생님이 만든 양식에 맞춰 기획서·발표자료를 온라인으로 제출
      <br><br>
      <b>회고록 · 역량검사</b><br>
      프로젝트 회고를 남기고, 미니게임 형식의 역량검사에 참여
      <br><br>
      <b>공지 · 등수 확인 · 문의</b><br>
      공지와 최종 등수를 확인하고, 궁금한 점은 바로 문의
    </td>
    <td>
      <b>맞춤 양식 생성</b><br>
      제출받을 양식을 직접 만들고 수정·공지
      <br><br>
      <b>제출 현황 추적</b><br>
      팀별 제출 여부와 마감 준수 여부를 한눈에 확인
      <br><br>
      <b>영역별 평가 · 점수 자동 집계</b><br>
      심사 기준과 항목을 설정하고, 영역별 점수를 자동 합산
      <br><br>
      <b>AI 요약 · 통계 · 등수 공지</b><br>
      프로젝트와 답변을 AI가 요약해 심사를 돕고, 집계 후 등수 공지
    </td>
  </tr>
</table>

- 🔐 **DataGSM OAuth / Google 로그인** — 교내 계정으로 안전하게 로그인
- 👥 **역할별 권한** — 아이디어페스티벌 담당, 전공 교과, 보통 교과, 학년부장 선생님과 학생회까지 역할에 맞는 화면 제공
- 🌏 **다국어 지원** — 한국어 / 일본어 (`next-intl`)
- 🌗 **다크 모드** 지원

<br>

## 🗂️ 프로젝트 구조

Turborepo 기반 **모노레포**로, 세 개의 앱과 공유 패키지로 구성되어 있어요.

```
GIF_WEB
├── apps
│   ├── client      # 학생용 웹        → localhost:3000
│   ├── admin       # 선생님용 웹      → localhost:3001
│   └── devfest     # 교내 프로젝트 소개 페이지 → localhost:3002
└── packages
    ├── ui                 # @repo/ui     공통 컴포넌트 (Button, Dropdown, FileUpload ...)
    ├── lib                # @repo/lib    axios 인스턴스, 인증, 쿠키, Query Client 등
    ├── i18n               # @repo/i18n   다국어 메시지(ko/ja)와 설정
    └── typescript-config  # 공통 tsconfig
```

각 앱은 **FSD(Feature-Sliced Design)** 구조를 따릅니다.

| 레이어 | 역할 |
|---|---|
| `app` | 라우트 진입점, 레이아웃, 라우트 가드 |
| `views` | 페이지 단위 조합 |
| `widgets` | 재사용 가능한 페이지 섹션 |
| `features` | 사용자 행동 단위 기능 |
| `entities` | 도메인 타입, API 훅, 엔티티 UI |
| `shared` | 공통 클라이언트, 훅, 스토어, 스타일, 유틸 |

<br>

## 🛠️ 기술 스택

| 분류 | 기술 |
|---|---|
| **Framework** | Next.js 16 (App Router), React 19, TypeScript 5 |
| **Monorepo** | Turborepo 2, npm workspaces |
| **Data Fetching** | TanStack Query 5, Axios |
| **Styling** | Tailwind CSS 4, Pretendard, Sonner |
| **i18n** | next-intl |
| **Infra / CI·CD** | Docker, GitHub Actions, Discord 알림 |

<br>

## 🚀 시작하기

### 요구 사항

- Node.js 18 이상
- npm 10.9.2 (`packageManager` 명시 버전)

### 설치 및 실행

```bash
git clone https://github.com/VOID-GSM/GIF_WEB.git
cd GIF_WEB
npm install

# 전체 앱 실행
npm run dev

# 특정 앱만 실행
npm run dev -w apps/client   # 학생용
npm run dev -w apps/admin    # 선생님용
```

### 그 밖의 명령어

```bash
npm run build   # 전체 빌드
npm run lint    # 전체 린트
docker compose up --build   # client(3000) · admin(3001) 컨테이너 실행
```

<br>

## 🔄 배포 흐름

```
feature 브랜치 ──PR──▶ develop ──PR──▶ main
                         │               │
                    CI: Docker 빌드   CD: 서버 배포 (SSH)
                         └──── Discord 알림 ────┘
```

<br>

## 🤝 기여하기

1. 이슈를 먼저 등록해요 — [🐞 버그 제보](https://github.com/VOID-GSM/GIF_WEB/issues/new?template=%F0%9F%90%9Ebug.md) · [💡 작업 등록](https://github.com/VOID-GSM/GIF_WEB/issues/new?template=%F0%9F%92%A1task.md)
2. `develop`에서 브랜치를 만들어요 (예: `feat/issue-251-deadline-card-link`)
3. 커밋 메시지는 아래 prefix를 사용해요
4. PR 템플릿에 맞춰 `develop`으로 PR을 올려요

| prefix | 용도 |
|---|---|
| `feat` | 새로운 기능 |
| `fix` | 버그 수정 |
| `design` | UI·스타일 변경 |
| `refactor` | 동작 변화 없는 코드 개선 |
| `chore` | 설정, 패키지 등 기타 작업 |
| `docs` | 문서 수정 |

버그를 제보할 때는 **재현 방법, 기대 동작과 실제 동작, 영향받는 앱(`client` / `admin`), 환경 정보(브라우저, OS)** 를 함께 적어 주세요.

<br>

## 👥 Contributors

<a href="https://github.com/VOID-GSM/GIF_WEB/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=VOID-GSM/GIF_WEB" alt="contributors">
</a>

<br><br>

<div align="center">

<a href="https://github.com/VOID-GSM"><img src="apps/admin/public/void-avatar.png" alt="VOID" width="56"></a>

**Made with by [VOID](https://github.com/VOID-GSM)**

</div>
