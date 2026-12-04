<div align="center">

<img src="public/favicon.svg" width="72" alt="행정 구조대 로고" />

# 행정 구조대

**진주시 사업 참여자 인건비 정산을 에이전트와 함께 처리하는 행정 업무 웹**

부서별 엑셀 취합 → 검증 → 인건비 계산 → 4대보험 귀속 → 지급·제출 양식 출력까지<br />
월 마감 흐름을 한 화면에서 따라갑니다.

[![CI](https://github.com/Junseung0526/haengjeong-rescue-web/actions/workflows/ci.yml/badge.svg)](https://github.com/Junseung0526/haengjeong-rescue-web/actions/workflows/ci.yml)
[![Vercel](https://img.shields.io/badge/Vercel-배포됨-000?logo=vercel&logoColor=white)](https://haengjeong-rescue-web.vercel.app)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-7-CA4245?logo=reactrouter&logoColor=white)

[**데모 보기**](https://haengjeong-rescue-web.vercel.app) · [주요 기능](#주요-기능) · [화면 목록](#화면-목록) · [시작하기](#시작하기)

<br />

<img src="docs/screenshots/dashboard.png" alt="현황 대시보드: 월 마감 5단계 진행, 오늘의 브리핑, 에이전트 활동" width="100%" />

</div>

<br />

> 개인 작업 중인 프론트엔드입니다. 백엔드(FastAPI)는 별도 저장소 [YC-CapstoneDesign-5/Back](https://github.com/YC-CapstoneDesign-5/Back)에 있고, 이 프론트는 그 API를 그대로 사용합니다.
> 이 문서의 화면은 모두 **임시 데이터**로 찍었습니다.

## 주요 기능

<table>
<tr>
<td width="50%" valign="top">

### 근거가 보이는 오늘의 브리핑
현황 수치에서 지금 처리할 일을 문장으로 정리합니다. 문장마다 **출처·사용한 수치·판단 규칙**을 펼쳐 보고, 담당자가 **확인 표시**를 남깁니다. 규칙 기반 요약이라 외부 언어 모델을 부르지 않습니다.

</td>
<td width="50%"><img src="docs/screenshots/briefing.png" alt="오늘의 브리핑 근거 펼침" /></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/payroll-breakdown.png" alt="개인별 인건비 계산 근거" /></td>
<td width="50%" valign="top">

### 계산 근거 보기
개인별 급여가 **기본급 → 유급휴가 → 주휴 → 공제 → 실지급** 순서로 쌓이는 과정을 보여주고, 화면에서 다시 검산해 서버 금액과 같으면 **검산 일치**로 표시합니다. 적용된 규칙 버전과 출결 근거도 함께 봅니다.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### ⌘K 빠른 이동
`⌘K`(Windows `Ctrl+K`)로 메뉴와 **추천 할 일**을 검색하고, `/`로 표 검색창에 바로 들어갑니다. 탭·필터·검색어는 주소에 남아 새로고침하거나 공유해도 그대로입니다.

</td>
<td width="50%"><img src="docs/screenshots/palette.jpg" alt="명령 창으로 화면 검색" /></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/privacy.png" alt="자리 비움 화면" /></td>
<td width="50%" valign="top">

### 자리 비움 화면
**5분 동안 작업이 없거나** 상단 버튼을 누르면 개인정보가 보이지 않게 화면을 가립니다. 뒤 화면은 흐리게 덮고 키보드·스크린리더로도 닿지 않게 하며, 돌아가면 보던 화면 그대로 이어집니다.

</td>
</tr>
</table>

### 그 밖에

- **월 마감 진행 카드**: 제출 → 검증 → 인건비 → 4대보험 → 지급 5단계를 실제 API 수치로 판정하고, 막힌 단계와 이유를 보여줍니다. 누르면 해당 화면으로 이동합니다.
- **에이전트 활동**: 30초마다 수치를 다시 확인하고, 이전과 달라진 결과는 '확인 필요'로 담당자에게 넘깁니다.
- **화면 안내 투어**: 처음 여는 화면마다 단계별 안내가 뜨고, 상단 `?` 버튼으로 다시 볼 수 있습니다.
- **코드 대신 이름으로**: 표·폼·제목 어디서나 사업·부서·기관을 코드(`P01`, `D01`) 대신 이름으로 보고 고릅니다. 코드는 이름에 마우스를 올리면 보입니다.
- **메뉴**: 묶음별로 접고 펼치며, 로고를 눌러 아이콘만 남길 수 있습니다. 작은 화면에서는 자동으로 접힙니다.
- **반응형**: 노트북부터 2560px 모니터까지 내용 폭과 메뉴가 맞춰집니다.
- KRDS(범정부 디자인 시스템) 색·타이포 기준, Pretendard 글꼴.

### 진주시 업무 시스템 화면

<img src="docs/screenshots/login.png" alt="로그인 화면: 참진주 로고와 슬로건, 월 마감 5단계, 촉석루와 남강 유등" width="100%" />

- **로그인**: 참진주 로고와 공식 슬로건 이미지, 진주시청 주소, 인가된 담당자 전용 안내와 접속 기록 고지. 비밀번호 칸은 Caps Lock이 켜져 있으면 알려줍니다.
- **월 마감 미리보기**: 왼쪽에서 취합 → 검증 → 계산 → 귀속 → 출력 단계가 차례로 넘어가며 에이전트가 하는 일을 보여줍니다. 마우스를 올리거나 누르면 그 단계에 멈춥니다.
- **촉석루와 남강**: 바닥에 촉석루를 선으로 그리고 남강 물결이 흐릅니다. 남강유등축제처럼 유등이 늘 떠서 흘러가고, 마우스가 강 위를 지나가면 더 띄웁니다.
- **앱 안**: 상단 바 왼쪽에 참진주 로고(누르면 진주시청 누리집), 사이드바 위 브랜드 4색 띠, 사이드바와 월 마감 카드에 로그인과 같은 은은한 빛.
- 움직임 줄이기 설정을 켜면 단계 자동 전환·물결·유등이 모두 멈춥니다.

> 참진주 로고(`public/jinju-logo.png`)와 슬로건(`public/jinju-slogan.png`)은 진주시 협약에 따라 진주시청 누리집의 이미지를 그대로 사용합니다.

## 화면 목록

| 경로 | 화면 | 기능 코드 |
|---|---|---|
| `/` | 현황 대시보드 (월 마감 진행, 오늘의 브리핑, 에이전트 활동) | FN-08 |
| `/participants` | 참여자 관리 | FN-01 |
| `/submissions` | 부서 제출 포털 (부서 역할에는 '부서 자료 제출': 웹 입력·표준 양식 업로드·임시저장·제출·반려 후 재제출) | FN-09 |
| `/approvals` | 부서장 승인함 (승인 대기 목록 → 내용 보기 → 승인·반려) | FN-10 |
| `/ingest` | 엑셀 취합 (미리보기 → 확정 반영 → 취소) | FN-02 |
| `/validation` | 검증 오류 | FN-05 |
| `/changes` | 전월 대비 변경 (계좌 변경 확인 등) | FN-11 |
| `/history` | 변경·감사 이력 (부서 역할은 우리 부서 전월 대비 변경만, 관리자는 감사 로그 탭 포함) | FN-11 |
| `/payroll` | 인건비 계산 (월별 집계·개인별 계산·계산 규칙, 계산 근거 보기) | FN-03 |
| `/settlements` | 중도 입·퇴사 정산 | FN-14 |
| `/insurance` | 4대보험 귀속 | FN-04 |
| `/board` | 제출 현황판 (승인 완료율 게이지, 상태별 부서 수와 필터, 제출 일정, 부서별 카드와 이력 창, 계좌 변경·검증 오류 알림) | FN-15 |
| `/exports` | 제출 양식 출력 | FN-07·16 |
| `/deadlines` | 마감·독촉 | FN-15 |
| `/notifications` | 알림 | FN-15 |
| `/admin/*` | 계정·권한, 부서, 감사 로그, 오류 이력, 개인정보 파기 | NFR-08·09·10·18 |

메뉴는 로그인한 사용자의 역할에 따라 보이는 항목이 달라집니다. 전자출석(FN-12)은 별도 앱으로 옮겨 이 사이트에서 뺐고, 스캔 출석부 대조(FN-06) 화면도 없앴습니다. 예전 주소(`/attendance`, `/ocr`)로 들어오면 처음 화면으로 갑니다.

### 역할별 메뉴

역할 정의는 `src/roles.js` 한 곳에 있습니다. 권한은 서버가 최종 판단하고, 화면에서는 쓸 수 없는 메뉴·버튼·⌘K 검색 항목을 감춥니다. 메뉴에 없는 화면 주소로 직접 들어오면 안내를 띄우고 처음 화면으로 보냅니다. 서버가 403을 돌려주면 원문 대신 권한 안내 문구를 보여 줍니다.

| 역할 | 처음 화면 | 메뉴 (개수) | 할 수 없는 일 (화면에서 숨김) |
|---|---|---|---|
| 부서 담당자 `department_staff` | 부서 자료 제출 | 부서 자료 제출, 변경·감사 이력 (2) | 승인·반려, 다른 부서 자료, 제출 현황판, 마감·독촉, 대시보드·참여자·인건비 등 |
| 부서장 `department_head` | 부서장 승인함 | 부서 자료 제출(읽기 전용), 부서장 승인함, 변경·감사 이력 (3) | 자료 입력·업로드·제출, 다른 부서 승인, 제출 현황판, 마감·독촉 |
| 인건비 담당자 `payroll_officer` | 현황 대시보드 | 현황 대시보드, 참여자 관리, 부서 제출 포털(조회), 엑셀 취합, 검증 오류, 전월 대비 변경, 인건비 계산, 중도 입·퇴사 정산, 4대보험 귀속, 제출 현황판, 제출 양식 출력, 마감·독촉 (12) | 관리 메뉴, 부서장 승인함, 부서 자료 입력·제출 |
| 시스템 관리자 `system_admin` | 현황 대시보드 | 위 업무 메뉴 전체 + 부서장 승인함 + 관리(계정·권한, 부서 관리, 변경·감사 이력, 감사 로그, 오류 이력, 개인정보 파기) (19) | 없음. 서버 시연 설정 `ADMIN_ALL_ROLES`로 제출·승인도 할 수 있습니다 |
| 조회 전용 `viewer` | 제출 현황판 | 참여자 관리, 부서 제출 포털, 전월 대비 변경, 인건비 계산, 중도 입·퇴사 정산, 제출 현황판 (6) — 모두 읽기 전용 | 등록·수정·계산·정산·확인 처리·제출·승인 등 모든 변경, 엑셀 취합·검증·4대보험·양식 출력·마감·관리 메뉴, 주민번호 원문 보기 |
| 그 밖의 역할 | 알림 | 알림 (1) | 모든 업무 화면 (가장 좁은 권한으로 시작) |

- 부서 담당자·부서장은 상단 조회 범위의 부서가 계정에 지정된 자기 부서로 고정되고, 다른 부서는 목록에 나오지 않습니다.
- 부서장은 '부서 자료 제출'에서 입력칸·업로드·임시저장·제출 버튼이 보이지 않고, 승인·반려는 '부서장 승인함'에서만 합니다.
- 변경 버튼·입력 창은 인건비 담당자·시스템 관리자(`canEdit`)와 각 업무의 담당 역할에게만 보입니다.

### 자리 비움

상단 눈 버튼을 누르거나 5분 동안 작업이 없으면 화면 전체를 반투명 덮개와 흐림으로 가립니다. 뒤 업무 화면은 그대로 두므로 입력 중이던 내용이 남고, 가린 동안에는 클릭·키보드·스크린리더가 닿지 않습니다. 새로고침해도 가림은 풀리지 않으며(새로고침하면 저장 전 입력은 사라집니다), '업무로 돌아가기'를 눌러야 풀립니다.

## 구조

```mermaid
flowchart LR
  U["담당자 브라우저"] --> V["Vercel<br/>정적 화면 (React SPA)"]
  V -- "/api · /health 프록시" --> B["백엔드 API<br/>(FastAPI)"]
  B --> D[("DB")]
  V -. "그 밖의 경로는 index.html" .-> U
```

월 마감은 아래 순서로 흘러가고, 대시보드가 지금 어느 단계인지 보여 줍니다.

```mermaid
flowchart LR
  A["부서 제출<br/>엑셀 취합"] --> B["검증<br/>오류 해소"] --> C["인건비 계산"] --> D["4대보험 귀속"] --> E["지급·제출<br/>양식 출력"]
```

## 기술 스택

- React 19, React Router 7, Vite 8
- lucide-react (아이콘), Oxlint (린트)
- 상태 관리 라이브러리 없이 React Context + `useApi` 훅

## 시작하기

Node.js 20 이상이 필요합니다.

```bash
npm install
```

백엔드 주소를 `.env.local`에 적습니다 (커밋하지 않는 파일).

```bash
API_URL=https://your-backend.example.com
```

```bash
npm run dev
```

개발 서버가 `/api`, `/health` 요청을 `API_URL`로 넘깁니다. `API_URL`이 없으면 `http://localhost:8000`(로컬 FastAPI)을 사용합니다.

| 명령 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run build` | `dist`에 배포용 빌드 |
| `npm run preview` | 빌드 결과 미리보기 |
| `npm run lint` | Oxlint 검사 |

## CI/CD · Vercel 배포

| 언제 | 하는 일 |
|---|---|
| PR을 올리거나 고칠 때 | GitHub Actions(`.github/workflows/ci.yml`)가 린트·빌드 검사, Vercel이 **미리보기** 배포 (PR에 주소 댓글) |
| `main`에 머지될 때 | 같은 검사 + Vercel **운영** 배포 |

배포는 Vercel의 GitHub 연동이 맡아서 별도 토큰·시크릿이 필요 없습니다.
`vercel.json`이 `/api`, `/health`를 백엔드로 넘기고, 나머지 경로는 `index.html`로 돌려줍니다.

> Actions 검사와 Vercel 배포는 따로 돌기 때문에, 검사가 실패해도 배포는 진행됩니다. 빨간 X가 뜬 PR은 머지하지 마세요.
> 막으려면 GitHub Settings → Branches에서 `main`에 "Require status checks to pass" 규칙을 거세요.

### 백엔드 주소 바꾸기

지금은 임시 터널(trycloudflare) 주소를 쓰고 있어서, 터널을 다시 열면 주소가 바뀝니다.
그때는 `vercel.json`의 두 `destination` 주소를 새 주소로 고쳐 PR로 올리면 됩니다.

## 배포할 때 주의

- 프론트는 API를 상대 경로(`/api`)로 호출하고, 백엔드에는 CORS 설정이 없습니다. 그래서 **정적 호스팅만으로는 동작하지 않습니다.**
  화면 파일과 `/api`를 같은 주소에서 제공해야 합니다. 예: nginx가 `dist`를 내보내고 `/api`를 백엔드로 넘기는 구성, 또는 Vercel/Netlify의 경로 프록시.
- 주소 기반 라우팅(`BrowserRouter`)이라, 서버가 모르는 경로는 `index.html`을 돌려주도록 설정해야 새로고침해도 404가 나지 않습니다.
- 개인정보·급여를 다루므로 실제 운영은 내부망 배포를 전제로 합니다 (NFR-05).

## 폴더 구조

```
.
├─ index.html
├─ vite.config.js        # 개발 서버 프록시 (/api → API_URL)
├─ public/               # 파비콘, 참진주 로고·슬로건
├─ docs/screenshots/     # README 화면 (임시 데이터)
└─ src/
   ├─ main.jsx
   ├─ App.jsx            # 로그인, 레이아웃(사이드바·상단 바), 라우팅, ⌘K 명령 창
   ├─ api.js             # fetch 래퍼, 토큰, 오류 메시지 정리
   ├─ ui.jsx             # 공통 컴포넌트(표·탭·모달·카드 등), useApi, useUrlState, 상태 라벨
   ├─ agents.jsx         # 에이전트 정의, 화면 안내 투어, 로그인 인트로
   ├─ scape.jsx          # 로그인 배경 촉석루·남강 선화
   ├─ index.css          # 전체 스타일
   └─ pages/             # 화면별 컴포넌트
```
