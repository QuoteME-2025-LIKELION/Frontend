# <div align="center"> 나를 말하는 가장 짧고 깊은 방법, QuoteMe </div>

> ### Quote Me 프론트엔드 레포지토리
>
> 개발 기간 : 2025.11.17. ~ 2025.12.19.
>
> 리팩토링 및 데모 개발 기간 : 2026.08.09. ~ 2026.12.04.
>
> Android 앱 개발 진행 중

<br />

## <div align="center">🦁 프론트엔드 팀원 소개 🦁</div>

<table align="center">
  <thead>
    <tr>
      <th>
        <a href="https://github.com/zer0p01nt">
          <img src="https://avatars.githubusercontent.com/u/189887138?v=4" width="200" />
        </a>
      </th>
      <th>
        <a href="https://github.com/minaaa101">
          <img src="https://avatars.githubusercontent.com/u/183453942?v=4" width="200" />
        </a>
      </th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center">백민영</td>
      <td align="center">이민아</td>
    </tr>
    <tr>
      <td align="center">
        <div>개발환경 설정, 날짜별 아카이브 조회, 알림 기능</div>
        <div>그룹 생성 및 관리, 친구 추가 및 삭제</div>
        <div>명언 이미지 저장 기능</div>
        <div>페이지 타이틀 및 메타 태그 추가</div>
        <div>배포 및 CI/CD</div>
        <div>웹 리팩토링 및 포트폴리오 데모 개발</div>
      </td>
      <td align="center">
        <div>로그인, 프로필 관리, 설정</div>
        <div>긴 글/짧은 글 쓰기, 태그 요청(콕 찌르기, 수정)</div>
      </td>
    </tr>
  </tbody>
</table>

<br />

## <div align="center">🔧 기술 스택 🔧</div>

<table align="center">
  <thead>
    <tr>
      <th>
        용도
      </th>
      <th>
        사용한 스택
      </th>
      <th>
        선택 이유
      </th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center">Language</td>
      <td align="center">
        <img src="https://img.shields.io/badge/typescript-3178C6?style=for-the-badge&logo=typescript&logoColor=white"/>
      </td>
      <td align="center">정적 타입을 통한 런타임 에러 방지 및 코드 안정성 확보</td>
    </tr>
    <tr>
      <td align="center">Library</td>
      <td align="center">
        <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB">
      </td>
      <td align="center">컴포넌트 기반 UI 개발 및 선언적 프로그래밍을 통한 효율적 관리</td>
    </tr>
    <tr>
      <td align="center">Routing</td>
      <td align="center">
        <img src="https://img.shields.io/badge/reactrouter-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white">
      </td>
      <td align="center">SPA 환경에서 선언적인 라우팅 및 동적 경로 처리 구현</td>
    </tr>
    <tr>
      <td align="center">Data Fetching</td>
      <td align="center">
        <img src="https://img.shields.io/badge/axios-5A29E4?style=for-the-badge&logo=axios&logoColor=white"/>
        <img src="https://img.shields.io/badge/TanStack_Query-FF4154?style=for-the-badge&logo=reactquery&logoColor=white"/>
      </td>
      <td align="center">HTTP 요청 설정, 응답 캐싱 및 데이터 갱신</td>
    </tr>
    <tr>
      <td align="center">State Management</td>
      <td align="center">
        <img src="https://img.shields.io/badge/zustand-orange?style=for-the-badge&logo=zustand&logoColor=white">
      </td>
      <td align="center">쉬운 사용 방법과 직관적인 상태 업데이트 방식</td>
    </tr>
    <tr>
      <td align="center">Styling</td>
      <td align="center">
        <img src="https://img.shields.io/badge/emotion-DB7093?style=for-the-badge&logoColor=white"/>
      </td>
      <td align="center">CSS-in-JS를 통한 스타일 캡슐화 및 동적 스타일링 처리</td>
    </tr>
    <tr>
      <td align="center">Build</td>
      <td align="center">
        <img src="https://img.shields.io/badge/vite-646CFF?style=for-the-badge&logo=vite&logoColor=white"/>
      </td>
      <td align="center">빠른 빌드 속도로 쾌적한 개발 환경 구축</td>
    </tr>
    <tr>
      <td align="center">Deployment</td>
      <td align="center">
        <img src="https://img.shields.io/badge/vercel-000000?style=for-the-badge&logo=vercel&logoColor=white">
      </td>
      <td align="center">GitHub 연동으로 웹을 자동 배포하고 Vercel Functions에서 AI 추천 요청 처리</td>
    </tr>
    <tr>
      <td align="center">Demo</td>
      <td align="center">
        <img src="https://img.shields.io/badge/MSW-FF6A33?style=for-the-badge&logo=mockserviceworker&logoColor=white">
        <img src="https://img.shields.io/badge/localStorage-555555?style=for-the-badge">
      </td>
      <td align="center">브라우저에서 API 응답을 모킹하고 데모 프로필·명언·북마크 저장</td>
    </tr>
    <tr>
      <td align="center">AI Recommendation</td>
      <td align="center">
        <img src="https://img.shields.io/badge/Gemini-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white">
        <img src="https://img.shields.io/badge/Upstash_Redis-00E9A3?style=for-the-badge&logo=upstash&logoColor=white">
      </td>
      <td align="center">Gemini로 명언 문구를 추천하고 Redis로 일일 호출량 제한</td>
    </tr>
    <tr>
      <td align="center">Linter</td>
      <td align="center">
        <img src="https://img.shields.io/badge/eslint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white">
      </td>
      <td align="center">코드 잠재 오류 사전 방지 및 일관된 코드 품질 유지</td>
    </tr>
    <tr>
      <td align="center">Formatter</td>
      <td align="center">
        <img src="https://img.shields.io/badge/prettier-000000?style=for-the-badge&logo=prettier&logoColor=F7B93E">
      </td>
      <td align="center">협업 시 코드 스타일 자동 통일 및 가독성 향상</td>
    </tr>
    <tr>
      <td align="center">Project Management</td>
      <td align="center">
       <div>
        <img src="https://img.shields.io/badge/git-F05032?style=for-the-badge&logo=git&logoColor=white">
        <img src="https://img.shields.io/badge/github-181717?style=for-the-badge&logo=github&logoColor=white">
       </div>
       <div>
        <img src="https://img.shields.io/badge/notion-000000?style=for-the-badge&logo=notion&logoColor=white">
        <img src="https://img.shields.io/badge/figma-F24E1E?style=for-the-badge&logo=figma&logoColor=white">
       </div>
      </td>
      <td align="center">버전 관리 및 효율적인 문서화와 기획 협업</td>
    </tr>
  </tbody>
</table>

<br />

## <div align="center">📁 폴더 구조 📁</div>

```
Frontend/
├─ 📁 .github/
│  ├─ 📁 ISSUE_TEMPLATE/
│  │  ├─ 📃 config.yml (이슈 템플릿 설정 파일)
│  │  └─ 📃 issue_template.md (이슈 템플릿)
│  │
│  └─ 📃 pull_request_template.md (PR 템플릿)
│
├─ 📁 api/
│  └─ 📃 recommend.ts (AI 문구 추천 Vercel 함수)
│
├─ 📁 .vscode/
│  └─ 📃 settings.json (vs code 내 TS 설정 파일)
│
├─ 📁 public/
│  ├─ 📁 favicons/ (favicon 폴더)
│  │
│  ├─ 📁 images/ (공유 이미지 등 정적 이미지 관리)
│  │
│  ├─ 📁 fonts/ (폰트 파일 및 fonts.css)
│  └─ 📃 mockServiceWorker.js (MSW 브라우저 워커)
│
├─ 📁 src/
│  ├─ 📁 api/
│  │  └─ 📃 api.ts (axiosInstance 파일)
│  │
│  ├─ 📁 app/ (앱 초기화, Provider, 라우팅 관리)
│  │  ├─ 📁 bootstrap/
│  │  ├─ 📁 providers/
│  │  ├─ 📁 router/
│  │  └─ 📃 queryClient.ts
│  │
│  ├─ 📁 assets/ (아이콘 등 이미지 파일 관리)
│  │
│  ├─ 📁 components/ (재사용되는 컴포넌트 파일 모음 - 각 컴포넌트를 폴더로 관리)
│  │
│  ├─ 📁 data/ (더미 데이터 관리)
│  │  └─ 📁 mock/ (기능별 목 데이터 관리)
│  │
│  ├─ 📁 demo/ (데모 모드, 온보딩, 샘플 프로필, 로컬 저장)
│  │
│  ├─ 📁 hooks/ (재사용되는 커스텀 훅 관리)
│  │  ├─ 📁 archive/ (아카이브 화면 동작)
│  │  ├─ 📁 queries/ (API 조회·변경 및 저장 처리)
│  │  ├─ 📁 share/ (이미지 공유·다운로드)
│  │  └─ 📁 ui/ (모달, 디바운스, 애니메이션)
│  │
│  ├─ 📁 layouts/ (기본 레이아웃, 보호된 경로 레이아웃 관리)
│  │
│  ├─ 📁 mocks/ (MSW API 모킹 관리)
│  │  ├─ 📁 handlers/ (기능별 요청 핸들러)
│  │  ├─ 📃 browser.ts (브라우저 워커 설정)
│  │  ├─ 📃 handlers.ts (핸들러 모음)
│  │  └─ 📃 state.ts (목 데이터 변경 상태 관리)
│  │
│  ├─ 📁 pages/ (홈 화면 등 페이지 관리 - 각 페이지에서만 쓰이는 컴포넌트는 각 페이지 폴더 내부에서 관리)
│  │
│  ├─ 📁 stores/ (zustand 전역 상태 관리)
│  │
│  ├─ 📁 styles/ (css 관련 폴더)
│  │  ├─ 📃 GlobalStyles.tsx (전역 스타일 관리)
│  │  └─ 📃 theme.ts (css 전역 변수 관리)
│  │
│  ├─ 📁 types/ (전역에서 쓰이는 type 파일 관리)
│  │
│  ├─ 📁 utils/ (유틸리티 함수 관리)
│  │  ├─ 📁 auth/ (인증 관련 함수)
│  │  ├─ 📁 date/ (날짜 관련 함수)
│  │  ├─ 📁 notification/ (알림 이동 경로 처리)
│  │  └─ 📁 quote/ (명언 입력·태그·공유 관련 함수)
│  │
│  ├─ 📃 App.tsx
│  ├─ 📃 OAuthCallback.tsx
│  └─ 📃 main.tsx
│
├─ 📁 tests/ (테스트 파일 관리)
│  └─ 📁 helpers/ (테스트 공통 함수)
│
├─ 📃 .env.portfolio (포트폴리오 모드 설정)
├─ 📃 .gitignore
├─ 📃 .prettierrc (prettier 설정 파일)
├─ 📃 eslint.config.js (eslint 설정 파일)
├─ 📃 index.html
├─ 📃 package-lock.json
├─ 📃 package.json
├─ 📃 README.md
├─ 📃 tsconfig.app.json
├─ 📃 tsconfig.json
├─ 📃 tsconfig.node.json
├─ 📃 vercel.json (배포 설정 및 SPA 경로 처리)
└─ 📃 vite.config.ts
```

<br/>

## <div align="center">💻 개발 시작하기 💻</div>

```
git clone https://github.com/QuoteME-2025-LIKELION/Frontend.git
cd Frontend
npm install
npm run dev
```

<br />

## <div align="center">📃 커밋 컨벤션, 브랜치 전략 📃</div>

> ### 커밋 메세지 컨벤션

- 커밋의 시작은 아래의 목록을 참고하여 gitmoji & 커밋이름 삽입
- 커밋의 끝맺음은 "~ 기능 추가", "~ 작업", "~ 개발" 과 같이 명사로 통일

```
🎉 Init: 프로젝트 세팅
✨ Feat: 새로운 기능 추가
🐛 Fix: 버그 수정
💄 Design: UI 스타일/디자인 수정
♻️ Refactor: 코드 리팩토링
✏️ Typo: 오타 수정,타입 수정
🚚 Rename: 폴더 구조 이동, 파일명 변경
🍱 Assets: 이미지, 폰트 등 리소스 추가/삭제
🔥 Del: 파일 삭제
📝 Docs: 문서 수정, 목데이터 작업 등
🔧 Chore: 설정파일 보완, 환경 설정
➕ Deps: 새로운 라이브러리 설치
➖ Deps: 불필요한 라이브러리 삭제
🔙 : 커밋 내용 복구
```

예시

```
✨ Feat: 메인페이지 개발
♻️ Refactor: 등록 플로우 - 글 작성 페이지 로직 정리
```

> ### 브랜치 전략
>
> | 태그이름                   | 설명                       |
> | -------------------------- | -------------------------- |
> | main                       | 실제 배포용 브랜치         |
> | develop                    | 개발용 브랜치(기능 통합용) |
> | feat/이슈번호/기능이름     | 새로운 기능 개발 시        |
> | refactor/이슈번호/기능이름 | 코드 리팩토링              |
> | fix/이슈번호/버그이름      | 버그 수정                  |
> | design/이슈번호/요소       | 디자인 및 스타일 변경      |
> | chore/이슈번호/내용        | 설정, 의존성 등 기타 작업  |

예시

```
feat/#12/login-page  // 로그인 기능 개발
refactor/#34/reduce-duplicated-code  // 코드 리팩토링
chore/#56/update-eslint  // eslint 설정 수정
```

<br/>
