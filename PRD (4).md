# PRD: 네이버 뉴스 검색 사이트

## 1. 개요

네이버 뉴스 검색 API(Open API)를 활용하여 사용자가 키워드로 뉴스를 검색하고,
결과를 카드 형태의 리스트로 확인할 수 있는 웹 서비스를 제작한다.
API 키는 어떠한 경우에도 클라이언트(브라우저)나 Git 저장소에 노출되지 않아야 한다.

## 2. 대상 독자

**핵심 타겟: 20~30대 직장인 및 취업 준비생**

- 출퇴근길, 점심시간, 면접 준비 중 등 짧은 시간에 뉴스를 빠르게 훑어보고 싶은 사람
- 특정 산업/기업/이슈 키워드를 검색해서 관련 뉴스만 골라 보고 싶은 사람 (예: 취준생이 지원 기업명 검색)
- 포털의 복잡한 UI 대신, 검색 → 결과 확인의 최소 동선을 원하는 사람
- 모바일에서 짧게, 데스크톱(업무 중)에서는 여러 기사를 훑어보는 등 기기 전환이 잦은 사용자

이 타겟 정의는 이후 UX 우선순위(빠른 검색, 간결한 카드, 정확도순 정렬 기본값 등)와
"만들지 않을 범위", "UI/디자인 가이드" 판단의 기준이 된다.

## 3. 목표 및 범위

- 키워드 기반 뉴스 검색 제공
- 인기 키워드를 빠르게 탐색할 수 있는 UX 제공
- 최신순 / 정확도순 정렬 지원
- 로딩, 결과 없음, 에러 등 모든 상태에 대한 UI 처리
- 모바일 ~ 데스크톱까지 반응형 대응
- API 키 등 민감 정보의 GitHub 유출 방지

## 4. 만들지 않을 범위 (Out of Scope)

타겟이 "뉴스를 빠르게 확인하고 싶은 사람"이므로, 아래 항목은 이번 버전에서 의도적으로 제외한다.

- **회원가입/로그인, 개인화 추천** — 빠른 정보 확인이 목적이므로 계정 시스템은 만들지 않는다
- **댓글, 커뮤니티 기능** — 뉴스 유통/토론 플랫폼이 아니라 검색 도구에 집중한다
- **뉴스 본문 자체 제공(스크래핑/전문 표시)** — 저작권 문제로 원문은 항상 언론사 링크로 연결만 하고, 본문을 자체 서버에 저장/재게시하지 않는다
- **알림/구독(푸시, 이메일 뉴스레터)** — 실시간 알림 인프라는 이번 범위에서 제외
- **네이버 뉴스 외 타 매체(포털) 통합 검색** — 데이터 소스는 네이버 뉴스 API 단일 소스로 한정
- **뉴스 자동 요약(AI 요약)** — API가 제공하는 description 이상의 가공은 하지 않는다
- **다국어 지원** — 한국어 뉴스, 한국어 UI만 지원
- **네이티브 앱(iOS/Android)** — 반응형 웹으로만 대응하고 앱스토어 배포는 하지 않는다
- **광고/수익화 모델** — 이번 버전은 트래픽/수익 목표가 아닌 기능 검증이 목적

## 5. 추천 기술 스택

| 영역 | 추천 | 이유 |
|---|---|---|
| 프레임워크 | **Next.js (App Router) + TypeScript** | `.env.local` 자동 지원, API Route로 서버 프록시 구현 가능, CORS 문제 회피 |
| 스타일링 | Tailwind CSS | 반응형 그리드/브레이크포인트 처리가 빠름 |
| 상태 관리 | React Query (TanStack Query) 또는 SWR | 로딩/에러/캐싱 상태를 선언적으로 관리 |
| 배포 | Vercel | Next.js와 궁합이 좋고 환경변수 관리 UI 제공 |

> 네이버 뉴스 API는 브라우저에서 직접 호출 시 CORS가 차단되고, Client ID/Secret이 요청 헤더에
> 그대로 노출되므로 **반드시 서버(API Route)를 경유하는 프록시 구조**가 필요하다.
> 이 조건 때문에 정적 사이트(순수 프론트엔드)보다 Next.js처럼 서버 런타임을 함께 갖는
> 프레임워크가 적합하다.

## 6. 시스템 아키텍처

```
[브라우저]
   │  fetch("/api/news?query=...&sort=...")
   ▼
[Next.js API Route: /app/api/news/route.ts]
   │  process.env.NAVER_CLIENT_ID / NAVER_CLIENT_SECRET (서버에서만 접근)
   ▼
[네이버 뉴스 검색 API: openapi.naver.com/v1/search/news.json]
```

- 클라이언트는 네이버 API를 절대 직접 호출하지 않는다.
- 자체 API Route가 요청을 받아 헤더에 키를 실어 네이버 API를 호출하고, 결과를 가공해 반환한다.

## 7. API 키 보안 설정

### 7.1 `.env.local`

프로젝트 루트에 생성한다. (Next.js가 자동으로 로드)

```env
NAVER_CLIENT_ID=발급받은_클라이언트_ID
NAVER_CLIENT_SECRET=발급받은_클라이언트_SECRET
```

**주의사항**
- 절대 `NEXT_PUBLIC_` 접두사를 붙이지 않는다. 이 접두사가 붙으면 클라이언트 번들에 포함되어
  브라우저 개발자 도구에서 그대로 노출된다.
- 이 값은 API Route(`app/api/**`, 서버 사이드)에서만 `process.env`로 읽는다.

### 7.2 `.gitignore`

```gitignore
# env files
.env
.env*.local
.env.development
.env.production

# dependencies
node_modules

# next.js
.next
out

# misc
.DS_Store
*.log
```

> `create-next-app`으로 프로젝트를 생성하면 `.env*.local`은 기본 `.gitignore`에 이미
> 포함되어 있지만, 재확인 후 위 항목이 빠져 있지 않은지 반드시 점검한다.

### 7.3 추가 체크리스트

- [ ] `git status`에서 `.env.local`이 추적되지 않는지 확인
- [ ] 만약 실수로 커밋된 이력이 있다면 `git rm --cached .env.local` 후 커밋, 필요 시 키 재발급
- [ ] `.env.local.example` 파일을 만들어 키 없이 변수 이름만 공유 (협업용)

```env
# .env.local.example
NAVER_CLIENT_ID=
NAVER_CLIENT_SECRET=
```

## 8. 기능 요구사항

### 8.1 검색창
- 상단 고정, 키워드 입력 후 Enter 또는 검색 버튼 클릭으로 검색 실행
- 입력값 없이 검색 시 검색 실행 안 함(또는 안내 메시지)
- 최근 검색어 저장(선택 사항, localStorage)

### 8.2 인기 키워드 칩
- 검색창 하단에 클릭 가능한 칩(Chip) 형태로 배치
- 클릭 시 해당 키워드로 즉시 검색 실행 및 검색창에 반영
- 초기 버전은 고정 리스트(예: "속보", "경제", "IT", "스포츠")로 시작 가능

### 8.3 기사 카드 리스트
각 카드에 포함할 정보:
- 제목 (`title`, HTML 태그 `<b>` 제거 처리 필요)
- 요약(`description`, 동일하게 태그 제거)
- 언론사/출처 (가능한 경우)
- 발행일(`pubDate`, 상대 시간 또는 `YYYY.MM.DD` 형식으로 가공)
- 클릭 시 원문 링크(`link` 또는 `originallink`)로 새 탭 이동

### 8.4 정렬 기능
| 옵션 | 네이버 API `sort` 파라미터 | 설명 |
|---|---|---|
| 정확도순 | `sim` | 기본값, 검색어 연관도 기준 |
| 최신순 | `date` | 발행일 최신순 |

- 정렬 변경 시 기존 검색어로 재요청

### 8.5 로딩 상태
- 검색 요청 중에는 스켈레톤 카드 또는 스피너 표시
- 검색창/정렬 버튼은 비활성화하지 않되, 중복 요청은 debounce/최신 요청만 반영 처리

### 8.6 결과 없음 상태
- 검색 결과 0건일 때 전용 화면 표시
- 안내 문구 + 다른 키워드 제안(인기 키워드 칩 재노출)

### 8.7 에러 상태
- API 호출 실패(네트워크 오류, 429 rate limit, 5xx 등) 시 에러 화면 표시
- 에러 메시지 + "다시 시도" 버튼 제공
- 서버 응답 상세 에러(키 오류 등)는 사용자에게 노출하지 않고 서버 로그로만 기록

### 8.8 반응형 디자인
| 브레이크포인트 | 레이아웃 |
|---|---|
| ~640px (모바일) | 카드 1열, 검색창/칩 전체 너비 |
| 641~1024px (태블릿) | 카드 2열 |
| 1025px~ (데스크톱) | 카드 3열, 최대 컨테이너 너비 제한 |

## 9. UI / 디자인 가이드

### 9.1 디자인 방향
- 우선순위: "화려함"보다 **가독성과 스캔 속도** — 타겟 독자가 짧은 시간에 여러 기사를 훑어보기 때문
- 톤: 신뢰감 있고 정돈된 정보형 인터페이스. 과도한 장식/애니메이션 지양
- 서체: 한글·숫자 혼용 가독성이 검증된 가변 폰트 **Pretendard**를 본문/UI 공통 기본 서체로 사용 (시스템 기본 폰트 대비 뉴스 헤드라인 가독성이 좋음)

### 9.2 컬러 토큰

| 토큰 | HEX | 용도 |
|---|---|---|
| `--color-bg` | #FFFFFF | 페이지 배경 |
| `--color-surface` | #F7F8FA | 카드/섹션 배경 |
| `--color-text-primary` | #17181A | 제목, 본문 주요 텍스트 |
| `--color-text-secondary` | #6B7280 | 언론사·날짜 등 메타 정보 |
| `--color-primary` | #2451E8 | 검색 버튼, 활성 정렬 탭, 링크 |
| `--color-accent` | #FF5A36 | 인기 키워드 칩 강조, 에러/경고 |
| `--color-border` | #E5E7EB | 구분선, 카드 테두리 |

### 9.3 타이포그래피 스케일 (폰트 크기)

모바일 우선으로 설계하고, 제목류만 데스크톱에서 소폭 확대한다.

| 요소 | 모바일 | 데스크톱 | Weight | Line-height |
|---|---|---|---|---|
| 서비스 로고/타이틀 | 20px | 24px | 700 (Bold) | 1.3 |
| 검색창 입력 텍스트 | 16px | 16px | 400 (Regular) | 1.4 |
| 인기 키워드 칩 | 13px | 13px | 500 (Medium) | 1.2 |
| 기사 카드 제목 | 16px | 17px | 600 (SemiBold) | 1.4 |
| 기사 카드 요약 | 13px | 14px | 400 (Regular) | 1.5 |
| 메타 정보 (언론사·날짜) | 12px | 12px | 400 (Regular) | 1.3 |
| 정렬 탭 (최신순/정확도순) | 13px | 14px | 500 (Medium) | 1.2 |
| 안내 문구 타이틀 (결과없음/에러) | 15px | 16px | 600 (SemiBold) | 1.4 |
| 안내 문구 설명 (결과없음/에러) | 13px | 14px | 400 (Regular) | 1.5 |
| 버튼 텍스트 (다시 시도 등) | 14px | 14px | 600 (SemiBold) | 1.2 |

> - 최소 폰트 크기는 **12px**로 제한한다 (모바일 가독성/접근성 기준).
> - 검색창 입력 텍스트는 iOS Safari 자동 확대(줌) 방지를 위해 **16px 이상**을 유지한다.
> - 폰트 크기는 `px` 대신 `rem` 단위로 구현해 사용자 브라우저 설정(접근성)을 존중한다. (16px = 1rem 기준)

### 9.4 스페이싱 스케일
`4 / 8 / 12 / 16 / 24 / 32 / 48px` (8px 그리드 기반)
- 카드 내부 패딩: 16px
- 카드 간 간격: 12~16px
- 섹션(검색창/칩/리스트) 간 간격: 24~32px

### 9.5 컴포넌트 세부 스타일
- **카드**: border-radius 12px, 배경 `--color-surface`, hover 시 은은한 그림자(`box-shadow: 0 2px 8px rgba(0,0,0,0.06)`)로 클릭 가능함을 표시
- **인기 키워드 칩**: border-radius 999px(알약형), 기본 상태는 `--color-border` 테두리, 선택/hover 시 `--color-accent` 배경 + 흰색 텍스트
- **정렬 탭**: 밑줄 또는 배경 강조로 현재 선택 상태 표시, 터치 영역 최소 44x44px 확보(모바일 접근성)
- **로딩 스켈레톤**: 카드와 동일한 크기의 회색(`--color-border`) 블록 + shimmer 애니메이션, 과도한 모션 지양
- **결과없음/에러 상태**: 중앙 정렬 아이콘 + 타이틀 + 설명 (+ 에러의 경우 재시도 버튼). 문구는 사용자 관점으로 작성(예: "일치하는 뉴스가 없어요"), 시스템/개발 용어 노출 금지

## 10. 네이버 뉴스 API 연동 명세

**엔드포인트**: `GET https://openapi.naver.com/v1/search/news.json`

**요청 헤더**
```
X-Naver-Client-Id: {NAVER_CLIENT_ID}
X-Naver-Client-Secret: {NAVER_CLIENT_SECRET}
```

**쿼리 파라미터**
| 파라미터 | 설명 |
|---|---|
| `query` | 검색어 (UTF-8 인코딩) |
| `display` | 한 번에 가져올 결과 수 (기본 10, 최대 100) |
| `start` | 시작 위치 (페이지네이션용) |
| `sort` | `sim`(정확도순) / `date`(최신순) |

**내부 프록시 엔드포인트 예시**: `GET /api/news?query=검색어&sort=date&page=1`

**응답 가공 시 처리할 것**
- 제목/요약의 `<b>`, `</b>` 태그 제거
- HTML 엔티티(`&quot;`, `&amp;` 등) 디코딩
- 날짜 포맷 정규화

## 11. 데이터 모델 (TypeScript 예시)

```typescript
export interface NewsArticle {
  title: string;
  description: string;
  link: string;
  originallink: string;
  pubDate: string; // ISO 문자열로 가공
  source?: string;
}

export interface NewsSearchResponse {
  items: NewsArticle[];
  total: number;
  query: string;
  sort: "sim" | "date";
}

export type NewsRequestState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: NewsSearchResponse }
  | { status: "empty" }
  | { status: "error"; message: string };
```

## 12. 비기능 요구사항

- **보안**: API 키는 서버 환경변수로만 관리, 클라이언트 번들에 절대 노출 금지
- **성능**: 검색 debounce(300ms 권장), 이미지/카드 lazy load 고려
- **접근성**: 검색창 label 연결, 카드에 적절한 alt/aria 속성, 최소 폰트 12px 및 rem 단위 사용
- **Rate Limit 대응**: 네이버 API 일일 호출 한도 초과 시 별도 에러 메시지 처리

## 13. 폴더 구조 예시

```
/app
  /api
    /news
      route.ts        # 네이버 API 프록시
  /page.tsx            # 메인 검색 페이지
/components
  SearchBar.tsx
  KeywordChips.tsx
  ArticleCard.tsx
  ArticleList.tsx
  LoadingState.tsx
  EmptyState.tsx
  ErrorState.tsx
/lib
  naverApi.ts          # API 호출 로직
  types.ts
.env.local              # 실제 키 (git 추적 제외)
.env.local.example       # 키 없는 템플릿 (공유용)
.gitignore
```

## 14. 향후 확장 아이디어

- 무한 스크롤 / 페이지네이션
- 카테고리별 필터(정치, 경제, IT 등)
- 다크 모드
- 기사 스크랩/북마크(로그인 필요)
- 검색어 자동완성
