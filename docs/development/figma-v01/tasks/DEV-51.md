# DEV-51 · 메이트 소식 목록·필터·GNB 연결

[현재 상태·우선순위는 WBS에서 확인](../README.md) · [운영 규칙](../workflow.md) · [기준선](../baseline.md)

## 작업 정의

- 유형: 개발
- 원본 항목: W01
- 선행 작업: [POL-27](POL-27.md)
- 목적/범위: 확정된 소식 목록/업데이트·공지 필터와 GNB 진입을 구현한다.
- 제외: 다른 기능·무관한 리팩터링·의존성 추가·임의 정책 확정. 실제 API 실행/데이터 변경·외부 메시지·커밋/푸시/배포는 기존 승인 범위와 해당 작업 요구사항을 확인한다.
- 착수/재개 조건: 선행 작업의 결과와 현재 요구사항을 확인한 뒤 착수한다.
- 책임: 다음으로 선택된 작업의 실행자. 정책 승인/테스트 자원 담당자는 착수 시 근거와 함께 특정한다. 미확인 담당자를 임의 지정하지 않는다.

## 기준선과 근거

아래는 2026-10-27 보고서 관찰값이다. 현재 구현/배포는 착수 시 다시 확인한다. 코드 경로와 줄 번호는 기준선 위치이며 현재 행 번호가 달라질 수 있다.

### W01 · 메이트 소식 목록·업데이트/공지 필터
- 기준선: UI **없음**, 동작 **미구현**, 데이터 **프론트 공급원 없음**. 검증: 코드 대조.
- 남은 점: GNB 메뉴·목록·분류·페이지/빈/오류 상태 구현
- Figma: [3111:131425](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3111-131425) / [3111:131858](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3111-131858) / [3111:132005](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3111-132005)
- 소유 소스/기존 기록: [src/components/site-header.tsx:13](../../../../src/components/site-header.tsx)、[src/data/config.ts:1](../../../../src/data/config.ts)

## 완료 기준

- [x] 분류/페이지·빈/오류·날짜/제목·모바일·키보드를 확인한다
- [x] URL/새로고침·목록 정렬·안전한 콘텐츠 경계를 검증한다
- [x] 현재 package scripts로 필요한 test/lint/build·diff-check와 영향 시 Storybook 검증을 통과한다.
- [x] 요구사항 Gate에서 정한 실제 API/브라우저·권한·오류 사례와 필요한 QA case를 검증한다. 외부 조건으로 못 하면 차단/미실행과 이미 승인된 예외를 기록하며 전체 기능 통합 PASS로 표시하지 않는다.
- [x] Documentation Update Check 및 verifier/ai-review를 통과한다. 구현만 마친 상태는 완료가 아니다.

## 착수 전 Implementation Brief / 설계 Gate

이 기록은 작업 후보 정의다. DOC-001 외의 작업은 아직 실행하거나 설계 승인을 받은 상태가 아니다. 착수 시 아래를 현재 소스 기준으로 채우고 편집 전에 제시한다.

- 요구사항/성공 기준 확정: 미작성.
- in/out scope와 확인한 기존 패턴: 위 후보 범위를 검토해 확정.
- 수정 대상 파일·영향·구현 단계: 미작성. 위 근거는 수정 허용 파일 목록이 아니다.
- 검증 계획/실제 명령·환경·계정/변경/복구 승인: 미작성.
- blocking ambiguity/정책 근거: 미작성. 미결이면 설계 전 질문 최대 3개와 추천안을 제시.
- 가정/제외·낮은 위험의 선택: 미작성. API/DTO/데이터 흐름 설계 전 data-access.md 필독.

## 결정 기록

| 날짜 | 질문/선택지와 추천 | 결정·근거·승인자/원문 | 영향 |
| --- | --- | --- | --- |
| 2026-10-27 | 작업 후보 분해 | 정책·API·제품 동작 신규 승인 없음 | 착수 시 Gate 수행 |

## 체크포인트 · 재개 메모

| 시각/실행자 | 환경·branch/HEAD·작업트리 | 수행/결과·근거 | 다음 행동·차단/재개 조건 |
| --- | --- | --- | --- |
| 2026-10-27 / 문서화 | feature/my-company-overview / f84af24b5f9d + 기존 미커밋 변경 | 보고서에서 작업 정의만 생성. 구현/실제 QA 미실행 | 선행 작업의 결과와 현재 요구사항을 확인한 뒤 착수한다. |

## 검증·리뷰·인계 기록

| 구분 | 실행 명령/사례·환경 | 결과 | 증거/미실행 이유 |
| --- | --- | --- | --- |
| 이번 작업 | 미실행 | 미판정 | 기준선의 과거 결과와 구분 |

- 자동 수정 시도: 0/3. 실패 시 명령·오류·원인·최소 수정·재검증 결과를 추가한다.
- Documentation Update Check: 착수 후 판단. base/architecture/data-access/plan/harness/ai-failures 중 영향 문서와 갱신/미갱신 이유를 기록.
- Review Gate: 미실행. verifier와 ai-review의 결과/대상 diff·후속 변경 재검토 여부를 기록.
- 커밋/PR: 없음. 추후 커밋할 때 하나의 목적·영어 type/한국어 메시지, 런타임/테스트/문서는 가능한 별도 커밋.
- 다음 작업 인계: WBS에서 선택. 이 단위의 필수 검증 PASS 전에 다른 기능으로 자동 전환하지 않는다.

<a id="dev-51-pol-27-handoff"></a>

## 2026-11-24 KST · POL-27의 공개 목록 기준 인계

W01의 공식 공급원은 백엔드 API다. 사용자 웹에서 로그인 없이 발행된 글의 목록을 읽는다. 전체·업데이트·공지, 최초 발행 최신순과 KST 날짜, 한 페이지 10건을 적용하고 분류 변경 시 1쪽을 사용한다. 발행·수정·철회는 별도 관리 경로가 담당한다. [사용자 확정 정책](POL-27.md#pol-27-contract)

- **재개 첫 행동.** 현재 백엔드의 소유 source와 개발 Swagger, 배포 기록·실행 버전, 사용할 읽기 전용 검증 범위를 확인한다. API 미완성은 2026-11-24 사용자 전달 근거다. 개발 계약에 필터, 발행 상태, 날짜·정렬과 동일 시각의 순서, 페이지 경계와 다음 페이지 판단, 빈 응답과 실패 표현이 있는지 확인한다. [POL-27 조사와 검증 경계](POL-27.md#pol-27-verification)
- **추가 검증 기준.** 인증되지 않은 브라우저의 GNB 진입·새로고침, 공개 목록의 미발행·철회 제외, 분류별 정렬과 10건 초과 페이지, 빈 목록과 오류, 모바일·키보드를 통과 기준으로 삼는다. W02 상세의 복귀에 쓸 분류·페이지 전달 경계를 DEV-52에 인계한다.
- 이 시점에는 정책 인계만 했다. 제품 구현과 개발·실제 환경 검증은 미실행이다. [WBS](../README.md)에서 현재 상태를 확인한다.

<a id="dev-51-readiness-20261209"></a>

## 2026-12-09 KST · 메이트 소식 공개 목록 계약 확인

비로그인 목록에서 `UPDATE`·`NOTICE`, 최초 발행 시각·ID 커서와 페이지당 최대 10건을 제공한다. 테스트 목록은 200·0건이었다. 다음 요구사항 Gate에서 GNB·분류·페이지/빈/오류의 화면과 검증 범위를 정하고, 발행된 10건 초과 표본과 DEV-52의 상세 복귀에 필요한 목록 상태를 확인한다. [PR #144](https://github.com/mate-pjt/mate-backend/pull/144) · [백엔드 재점검](../audits/2026-12-09-backend-readiness.md#backend-20261209-reopen)

<a id="dev-51-brief"></a>

## 2026-12-17 KST · W01 요구사항과 설계

- **착수 근거.** 로컬·원격 `main`은 `5497969d24a20431aeae8f97f1d761e32a90720d`로 일치했다. POL-27 병합 `404ba20`과 직전 DEV-44 문서 PR #165가 포함됐다. 기존 DEV-51 브랜치·PR·미커밋 변경 0건을 확인해 `feat/dev-51-mate-news` 작업트리를 만들었다.
- **승인.** 사용자가 2026-11-24 POL-27 D1~D3에서 백엔드 공식 공급원과 공개 읽기, 분류·순서·날짜·10건 페이지를 확정했다. 2026-12-17 사용자는 DEV-51 수행과 조건 충족 시 커밋·push·PR·CI·main 병합·로컬 동기화를 승인했다. 월간 한도에 따른 Chromatic 실패만 이번 전달 예외로 지정했다. [확정 정책](POL-27.md#pol-27-contract) · [공동 QA 일정](../README.md#frontend-first-20261126)
- **범위와 성공 기준.** 비로그인·로그인 사용자가 GNB의 '메이트 소식'에서 공개 목록을 연다. 전체·업데이트·공지사항, 빈 목록과 조회 오류·재시도, 최신순 최대 10건, 한국 시간 날짜, 분류·커서 URL의 복사·새로고침·뒤로 가기, 모바일·키보드를 확인한다. 목록은 분류·날짜·제목·요약만 표시한다. 상세/본문/이미지/목록 복귀는 W02, 발행·철회와 권한은 백엔드 관리 경로의 책임이다.
- **착수 시 패턴.** 기존 GNB의 활성 링크와 반응형 줄바꿈, Q&A의 App Router 레이아웃, 입찰 공개 서버 Repository의 쿠키 없는 `no-store` GET, 데이터 프로필 snapshot과 Tailwind 토큰을 확인했다. W01의 [전체](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3111-131425), [업데이트](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3111-131858), [공지사항](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3111-132005) 시안의 GNB·제목·선택 분류·카드·상단 이동을 대조했다. 세 프레임은 각각 1~2개 표본의 데스크톱 상태다. 모바일 줄바꿈, 페이지 제어와 빈/오류 상태는 기존 프로젝트 패턴으로 구성한다. 시안 전체에 대한 별도 예외 승인은 확인되지 않았다.
- **수정과 영향.** `src/app/news`, `src/components/news`, `site-header.tsx`에 목록과 진입을 연결한다. `src/lib/news-list-url.ts`에서 분류·시각·ID를 조회 URL로 직접 표현한다. `src/data/news`는 서버 전용 공개 계약, HTTP, 결정적인 목업만 제공한다. `src/data/config.ts`에 독립 공개 `news` 공급원을 넣고 기존 mock 저장소 namespace를 유지한다. 필요한 시안 아이콘은 로컬 자산으로 연결한다. URL/HTTP/프로필 계약 회귀 테스트, QA·리뷰·AI 컨텍스트·WBS를 갱신한다.
- **구현 선택.** 목록 경로는 백엔드와 같은 `/news`다. 다음 페이지는 서버가 제공한 커서만 사용하고, 커서가 있는 페이지에서는 '첫 페이지'를 제공한다. 브라우저 뒤로 가기로 직전 페이지에 돌아갈 수 있다. 분류 링크는 커서를 제거한다. 카드 상세 링크는 대상 상세를 소유하는 DEV-52 인계 범위다. 커서 정밀도·인증 독립성·일반 텍스트 렌더링을 검증한다.
- **검증.** Node 22.20.0 / pnpm 11.3.0에서 `pnpm test`, `pnpm lint`, API/mock/hybrid `pnpm build`, `git diff --check`를 실행한다. 공통 헤더 변경의 Storybook 빌드도 점검한다. 실제 Next/Chrome에서 합성 목업, API HTTP 대역과 개발 API 읽기를 각각 검증한다. 실행 중 백엔드 SHA와 실제 발행 표본은 별도 근거다. 새 게시물 작성·발행, 운영 변경이나 배포는 검증 범위 밖이다.

<a id="dev-51-backend-20261217"></a>

### 백엔드와 실제 읽기 근거

| 근거 | 확인 결과 |
| --- | --- |
| 소유 소스 | [개발 `84b85d12`](https://github.com/mate-pjt/mate-backend/tree/84b85d12ef942a770607b899de6f307d98ddc294)의 NewsController, NewsReadAuthorization, NewsArticleService와 NewsArticlePersistenceAdapter를 대조했다. 사용자 공개 GET은 쿠키/토큰을 요구하지 않는다. 저장소는 `PUBLISHED`를 필터링하고 최초 발행 시각·ID 내림차순으로 조회한다. 서버는 10+1건 확인 후 10건과 끝 항목 커서를 반환한다. |
| 개발 CI·배포 | [실행 49676032532](https://github.com/mate-pjt/mate-backend/actions/runs/49676032532)의 verify·publish·개발 deploy가 성공했다. 운영 deploy는 건너뛰었다. |
| 게시 명세 | [개발 OpenAPI](https://api-test.mate-bid.com/v3/api-docs) HTTP 200, SHA-256 `16d0e7eb944a6429aa4633c6582c0ac0395867dcc8e89ee2ac2426cfcfa35565`. `category`의 허용값 `UPDATE`와 `NOTICE`, `afterPublishedAt`·`afterId` 쌍, `items`·`nextCursor`를 확인했다. 페이지 크기 파라미터는 게시 계약에 없다. |
| 실행 중 서버 식별 | 공개 응답에서 실행 SHA를 확인하지 못했다. 배포 성공 기록은 실행 SHA의 직접 증거와 구분한다. |
| 실제 공개 GET | 비로그인 전체·UPDATE·NOTICE는 각 HTTP 200, 0건이었다. 실제 발행·미발행·철회·다음 페이지 표본과 강제 장애는 공동 QA에서 확인한다. [12/09 당시 확인](../audits/2026-12-09-backend-readiness.md#backend-20261209-reopen) |

### 작업 체크포인트

| 시각/실행자 | 작업 기준 | 수행과 다음 행동 |
| --- | --- | --- |
| 2026-12-17 KST / Codex | `feat/dev-51-mate-news` / `5497969` / 시작 기존 변경 0건 | W01 세 상태와 POL-27, 현재 서버 계약과 빈 공개 응답을 확인했다. 다음은 서버 전용 조회 및 GNB·목록 연결이다. |
| 2026-12-17 KST / Codex | `feat/dev-51-mate-news` / 시작 HEAD `5497969` | 공개 목록·분류·커서 URL과 GNB, 독립 mock을 연결하고 계약 테스트를 작성했다. 다음은 자동 검사·구성별 빌드·Next 브라우저 검증이다. |
| 2026-12-17 KST / Codex | Next/Chrome 320·390·1920px | 첫 자동 검사 1648 tests·lint·3개 빌드·Storybook 통과. 브라우저에서 상단 이동이 공통 헤더 아래 192px에 멈췄고 Figma PNG 내보내기의 배경이 아이콘에 보였다. 자동 수정 1/3으로 문서 맨 위 이동과 원본 벡터 아이콘을 적용했다. 브라우저·자동 게이트를 재검증한다. |
| 2026-12-17 KST / Codex | Next/Chrome · mock와 루프백 HTTP | 교정 후 목업 39개·HTTP 대역 18개 확인을 통과했다. 실제 공개 빈 응답을 Next 브라우저로 확인하고 마지막 빌드와 문서·리뷰를 수행한다. |

<a id="dev-51-verification"></a>

## 2026-12-17 KST · 검증 근거와 문서 점검

| 구분 | 명령과 실행 범위 | 결과 |
| --- | --- | --- |
| 자동 계약·구조 | Node 22.20.0 · pnpm 11.3.0 · `pnpm install --frozen-lockfile`, `pnpm test`, `pnpm lint` | 설치 및 lint 통과. Vitest 58개 파일·1648개 통과. 커서·URL, wire 형식, 운영 guard와 저장소 키를 확인했다. |
| 앱 빌드 | `MATE_APP_ENV=preview MATE_DATA_PROFILE=api`·`mock`·`hybrid`에서 `pnpm build`. hybrid는 회사·받은 알림·수신 설정·news mock. | 세 번 통과. 모두 `/news`는 요청 시 렌더링한다. |
| Storybook | `pnpm build-storybook` | 통과. 확장자 없는 import 및 번들 크기의 기존 빌드 경고가 표시됐다. |
| 제품 브라우저 | `pnpm dev` + Playwright CLI · Chrome 159 · 목업과 로컬 HTTP 대역 | 목업 39개, HTTP 대역 18개 확인 통과. 모바일 상단 이동·아이콘 교정 뒤 재검증했다. |
| 실제 개발 읽기 | 공개 GET과 실제 개발 API를 대상으로 Next·Chrome 실행. 이 실행의 인증과 계정 기능은 독립 mock 구성이다. | 전체·업데이트·공지 HTTP 200·0건, 불완전 커서 HTTP 400, 브라우저 7개 확인 통과. 발행·철회·동일 시각/다음 페이지 실제 자료 및 실제 장애는 공동 QA NEWS-02~05에 있다. |
| 변경·문서 검증 | `git diff HEAD --check`, Python의 변경 문서 링크·ID·선행·상태 검사 | 기준선 79개, 작업 114개, 의존성 156개, W01/W02 및 적용 범위를 검사했다. |

[사례별 검증·미실행 조건](../../../qa/mate-news.md#dev-51-qa) · [Context Audit와 Review Gate](../reviews/DEV-51.md#dev-51-review)

Documentation Update Check에서 `base.md`, `architecture.md`, `data-access.md`, `plan.md`, Repository 개발 가이드와 QA 목록·사례, DEV-51 기록과 WBS를 갱신했다. 두 검토 스킬에서 공급원 검토 대상을 현재 설정에 맞췄다. 화면 수정·재현 이력은 이 작업의 체크포인트에 기록했다. 원본 W01/W02 범위와 기존 정책의 변경이 없어 기준선·연결표는 원본을 사용한다.

<a id="dev-51-delivery"></a>

### Git 전달 기준

2026-12-17 사용자 승인 범위는 DEV-51의 목적별 커밋, 작업 브랜치 push, PR, 최종 원격 head의 CI·리뷰 확인, 정상 main 병합과 로컬 main 동기화다. 실제 Chromatic 월간 한도 실패에만 이 요청의 병합 예외를 적용한다. [작업 브랜치의 PR·최종 head](https://github.com/mate-pjt/mate-frontend/pulls?q=is%3Apr+head%3Afeat%2Fdev-51-mate-news)

<a id="dev-51-handoff"></a>

## DEV-52 선정과 첫 행동

P0 실제 QA·취합, P1~P2의 선행·공동 QA와 상위 기존 차단 조건을 확인했다. P3에서 DEV-48의 MVP 보류와 DEV-49의 웹 버전 기준 차단이 남아 있다. W02는 DEV-51의 공개 목록·URL이 준비됐고 상세 읽기 계약이 게시되어, DEV-52를 다음 요구사항 Gate 대상으로 선정한다.

첫 행동은 DEV-52 자체 Gate에서 W02의 상세·복귀 시안, 현재 공개 상세의 Markdown·이미지·404 계약, 목록의 분류·커서 주소를 맞춰 보는 것이다. `/news?category=NOTICE&afterPublishedAt=…&afterId=…`처럼 유효한 목록 URL을 복원하는 방식과, 직접 상세 진입 시 기본 `/news` 복귀를 확인한다. 승인된 게시 글·이미지 호스트와 장애 표본은 그 Gate에서 재확인한다. [DEV-52의 자체 Gate 진입점](DEV-52.md#dev-52-pol-27-handoff)

| 시각/실행자 | 작업 기준 | 수행과 다음 행동 |
| --- | --- | --- |
| 2026-12-17 KST / Codex | `feat/dev-51-mate-news` / 시작 HEAD `5497969` | 최종 앱 빌드 3종, 자동 검사와 브라우저 확인 39·18·7개 통과. 독립 verifier와 ai-review에서 Blocker·Major가 없었다. 표기 보완과 인계를 반영해 문서 재검토 후 목적별 커밋과 Git 전달을 진행한다. |
