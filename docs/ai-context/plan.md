# Mate AI Feature Workflow Plan

This is the v0.1 AI harness workflow for feature work in Mate.

## 현재 실행계획 진입점 (2026-10-27)

Figma `메이트 v0.1` 대조 이후의 **현재/다음 작업과 상태는 [기준선·WBS](../development/figma-v01/README.md)**에서 관리한다. [79개 원본 연결표](../development/figma-v01/coverage.md)로 누락을 확인하고, 선택한 `tasks/작업ID.md`에서 요구사항·결정·체크포인트·검증/리뷰 근거를 이어간다. [작업 운영 규칙](../development/figma-v01/workflow.md)을 기존 Required Flow와 함께 적용한다.

아래 Status는 기존 구현/QA·승인 예외의 **날짜별 이력**으로 보존한다. 이를 새 WBS의 현재 상태와 별도 최신 목록으로 중복 관리하지 않는다. `구현 완료` 이력이 실제 API 통합 완료를 의미하지 않으며 기존 QA의 대기/차단은 유지한다. 최초 다음 작업은 `PREP-01`의 읽기 전용 QA 사전 점검이고 앱 코드 수정·실제 API 실행은 이번 문서화 범위에 포함되지 않는다.

2026-11-09 DEV-06에서는 POL-04 v1의 actionPath 경계·읽음/이동·계정 수명 조합을 로컬 구현/검증한다. 사용자 답변에 따라 실제 API 통합 차단을 보존하며 현재/다음/판정과 최종 증거는 [WBS](../development/figma-v01/README.md) 및 [Task](../development/figma-v01/tasks/DEV-06.md)에서만 관리한다.

2026-11-09 POL-05는 사용자3답변에 따라 [소스 기준 변경 신호/REST 정책 v1](../development/figma-v01/tasks/POL-05.md#pol-05-contract)을 기록한다. 정기 polling 없이 신호/복귀 재동기화·간격·펼친 목록 보존을 정했으며 제품 구현은 하지 않는다. 배포 확인/실제 통합 자원 미준비는 [DEV-07의 필수 Gate 차단](../development/figma-v01/tasks/DEV-07.md#dev-07-pol-05-handoff)으로 보존한다. 현재/다음/상태는 WBS가 소유하며 날짜별 로컬/실제 QA 이력을 대체하지 않는다.

2026-11-09 POL-06은 사용자3답변에 따라 [가입 후 회사 조회 소스 정책 v1](../development/figma-v01/tasks/POL-06.md#pol-06-contract)을 기록한다. 업종별 시공능력/인증3종·저장 실적6연도/희망금액과 결측·provenance·실제 leaf 권한 차이를 정했으며 제품 구현은 하지 않는다. 배포/합성 자원 미준비는 [DEV-08의 필수 Gate 차단](../development/figma-v01/tasks/DEV-08.md#dev-08-pol-06-handoff)으로 보존하고 로컬 구현 선행 예외는 없다. 현재/다음/상태는 WBS가 소유하며 기존 QA 판정·승인 예외를 대체하지 않는다.

2026-11-09 POL-07은 사용자 승인 D1/D2에 따라 [고급 필터 정책 v1](../development/figma-v01/tasks/POL-07.md#pol-07-contract)을 기록한다. 공개3view/ALL 개인 저장·KST 직접 기간·정확한 정수 원 범위와 preset 의미를 정하고 낙찰금액 DEV-12를 계약 확보 전 보류한다. 사용자 직접 조사 요청으로 현재 배포 OpenAPI3.1.0/v1와 GitHub test 배포 성공/dev SHA 기록을 확인했다. 실행 프로세스 SHA 직접 증명·경계 공고/저장 계정/변경·복구 준비는 미확인이고, 미준비/DEV-09~11 차단 또는 로컬 선행 예외 승인으로 추정하지 않는다. 현재/다음/상태는 [WBS](../development/figma-v01/README.md)만 관리한다. 제품 구현·실제 필터 QA와 기존 POL-02/QA-10 reset Major/타 Task 차단은 그대로다.

2026-11-11 QA-17은 사용자 요청에 따라 기존 구현 20개 route를 Figma·중앙 정책·frontend/backend source·현재 개발 Swagger와 대조하고 [날짜별 감사](../development/figma-v01/audits/2026-11-11.md)와 연결 데이터를 작성한다. 화면 정합성, 현행 정책에 근거한 기능 차이, mock/계약 불일치, 기존 미구현/실제 QA 차단을 구분해14개 Task를 추가하고 기존 Task의 완료 기준을 보완한다. 제품·테스트·설정은 수정하지 않으며 기존 79개 기준선·QA 이력/승인 예외를 보존한다. 현재 상태는 WBS만 소유한다. 현재 Swagger 접근 가능/endpoint 존재를 실제 업무 응답·실행 SHA·자원 준비/통합 PASS로 확대하지 않는다.

2026-11-11 POL-29는 [화면별 결정/보류](../development/figma-v01/tasks/POL-29.md#pol-29-decisions)와 [추가 상태/후속 검증](../development/figma-v01/tasks/POL-29.md#pol-29-states)을 기록한다. 사용자 승인에 따라 Figma 알림3항목을 유지하되 미지원 전역/야간 제어는 disabled/사유 안내와 프런트 연결 경계만 준비하도록 후속 DEV-66을 정의했다. 이름+아이콘 목표/실제 이름 공급원과 홈 최종 문구의 후속 Gate를 구분하며 현재 제품 설명·실제 QA를 완료로 바꾸지 않는다. 원본79개·기존113Task와 이력을 보존해114Task가 되었고 현재/다음/상태는 WBS만 소유한다.

2026-11-11 DEV-63은 기존 reset의 EMPTY_DEFAULT 차이를 빈 SAVED·회사 가져오기 가능 여부·reset replay 버전 보존으로 교정한다. [Task의 검증 근거](../development/figma-v01/tasks/DEV-63.md#dev-63-verification)는 자동 계약·실제 Next mock·HTTP 대역을 구분하며 기존 QA-10 실제12차단과 POL-02 실행 대응 미결을 보존한다. 현재/다음/상태는 WBS만 소유한다.

2026-11-12 DEV-55는 POL-29 D1의 왼쪽 수동 적용·아래 계정 보조행을 구현하고 [검증 근거](../development/figma-v01/tasks/DEV-55.md#dev-55-verification)를 남긴다. 기존 표시/활성 조건·version/409/계정 경계를 유지하며 mock/로컬 HTTP 대역과 실제 QA-10의12차단을 구분한다. 현재/다음/상태와 Git 전달은 WBS·해당 Task/PR의 현행 근거를 따른다.

2026-11-12 POL-30은 사용자 확정에 따라 [기준/후보 상태 정책 v1](../development/figma-v01/tasks/POL-30.md#pol-30-contract)을 기록한다. 마감·취소된 공개 기준은 허용하고 결과 후보에는 별도 공개/삭제/취소/마감 경계를 적용한다. 중앙 원문 정정안은 이 저장소에만 작성하며 [DEV-61 고정 Clock/음성 사례](../development/figma-v01/tasks/POL-30.md#pol-30-fixtures)와 기존 QA-03 재개 기준을 인계한다. 제품/실제 API 통합을 수행한 것은 아니며 기존 QA의 통과·차단/예외를 보존한다. 현재/다음/상태는 WBS만 소유한다.

2026-11-12 DEV-61은 [POL-30 v1](../development/figma-v01/tasks/POL-30.md#pol-30-contract)에 맞춰 관련 공고 mock의 공식 코드/우선순위·후보 상태·target 분류·최신 정렬·사업금액과 고정 fixture/이동 Clock을 교정했다. [로컬 검증/리뷰 근거](../development/figma-v01/tasks/DEV-61.md#dev-61-verification)는 mock·HTTP 대역·실제 API 미실행을 구분하며 QA-03의1통과8차단·DETAIL-07 이력과 기존 정책/예외를 유지한다. 현재/다음/상태는 WBS만 관리한다.

2026-11-12 DEV-59는 번호/문서 가입 프로필의 tri-state·인증3종·평가연도 null·출처/자료 기준일과 회사 mock 저장 복원을 교정한다. [Task의 검증 근거](../development/figma-v01/tasks/DEV-59.md#dev-59-verification)는 자동 계약·HTTP 대역·실제 Next와 미실행 실서버 QA를 구분한다. QA-06/07·POL-06의 차단/예외를 보존하며 현재/다음/상태는 WBS만 관리한다.

2026-11-12 DEV-60은 회사 기본정보의 전체 주력업종 목록·신형/legacy HTTP 경계·구형 mock 복원·모바일 표시를 교정한다. [Task의 근거](../development/figma-v01/tasks/DEV-60.md#dev-60-verification)에서 로컬 mock/HTTP 대역/실제 API 미실행을 구분한다. QA-05/DEV-08의 차단·소유 경계를 보존하고 현재/다음/상태는 WBS만 관리한다.

2026-11-12 DEV-09는 [현행 계약·metadata·Figma 사전 조사](../development/figma-v01/tasks/DEV-09.md#dev-09-investigation)를 기록했다. 실제 QA 자원/실행 대응·사용/변경/복구와 이번 로컬 선행 예외는 미확인으로 제품 Gate에서 멈췄고 구현/실제 목록·저장 QA는 실행하지 않았다. 조사 문서 검토/전달과 제품·실제 통합 판정은 별개다. 현재/다음/상태는 WBS만 소유하며 DEV-10은 선정/인계만 남긴다.

2026-11-12 DEV-09 후속은 사용자 요청으로 [Figma에 없는 저장 보조 UI와 통상 안내](../development/figma-v01/tasks/DEV-09.md#dev-09-ui-cleanup-brief)를 제거한다. 과거 POL-29/DEV-55의 저장 보조행 예외만 대체하며 최신 GET·동등성·탐색/계정 수명·오류 재시도는 유지한다. 기존 개인 데이터/서버 저장 우선순위·회사 전용 조회 정책은 바꾸지 않는다. L07 고급 지역과 다음 Task는 미착수이며 현재/다음/상태는 WBS만 소유한다.

2026-11-12 DEV-10은 [날짜 Brief](../development/figma-v01/tasks/DEV-10.md#dev-10-brief)에 따라 날짜3종·직접 기간·엄격한 URL 검증과 실제 HTTP/mock 조회를 연결한다. 사용자 로컬 선행 답변과 API 연결 구현/실서버 테스트 구분을 기록했다. 최신 저장 UI 제거 기준·기존 QA 이력을 유지하고 현재/다음/상태는 WBS만 관리한다.

## Required Flow

2026-11-12 DEV-11은 [POL-07 금액 정책](../development/figma-v01/tasks/POL-07.md#pol-07-contract)의 기초/추정가격·정확한 정수 원·열린/동일 범위·안전 상한과 종류 유지 preset을 공개 ALL/closing HTTP/mock·controlled 입력에 연결한다. 최신 저장 UI 제거 결정을 유지하고 계정 무쓰기로 조회 URL을 적용한다. [Task/검증 근거](../development/figma-v01/tasks/DEV-11.md#dev-11-brief)는 사용자 승인 ‘로컬 선행·실서버 QA 차단 보존’ 범위로 실제 API 연결 구현과 mock/HTTP 대역/브라우저·미실행 실서버 통합을 구분한다. 기존 ADV/ADVP·QA-02/QA-10/POL-02·DEV-12 보류를 해소하지 않는다. 현재/다음/상태는 WBS만 관리한다.

2026-11-12 DEV-62는 알림 채널·관리/편집 미지원 문구와 DESIGN AlarmList의 읽음 후 허용 경로 이동 설명을 현행 정책/source에 맞춘다. [문구/접근성 검증](../qa/notification-guidance.md)은 로컬 mock/HTTP 대역이며 삭제 정책/프론트 연결과 기존 QA-09/11/12/13·DEV-06 실제 차단을 해소하지 않는다. 현재/다음/상태는 WBS만 관리한다.

1. Structure requirements.
2. Design the change.
3. Implement the smallest scoped change.
4. Verify with available commands.
5. If verification fails, fix and verify again.
6. Repeat automatic fixes at most 3 times.
7. Check whether `docs/ai-context` documents need updates.
8. Run Review Gate to decide whether verifier and `$ai-review` are required.
9. Return PASS only after verification succeeds, documentation update need is checked, Review Gate is complete, and any explicitly documented exception is accepted by the developer.
10. Run final developer-facing code review before PR or commit.

## Status

### Completed

- 2026-12-11: 회사 프로필 사진의 로컬 검증을 [DEV-21 작업 기록](../development/figma-v01/tasks/DEV-21.md#dev-21-verification)에 연결했다. 실제 계정과 저장소 QA는 공동 일정에서 확인한다. 현재 작업 상태는 WBS를 따른다.

- AI harness v0.1 baseline is accepted as the Mate team baseline for AI-assisted feature work.
- 2026-06-25: Ran a Figma-driven shared UI task (`SelectBox` / `SelectMenu`) through `$feature-workflow` -> verifier -> `$ai-review`; `pnpm lint` and `pnpm build` passed.
- 2026-06-26: Clarified that Review Gate may run the read-only verifier subagent without separate user confirmation when verifier is required.
- 2026-06-26: Treated the successful Figma shared UI task as the initial proof that the v0.1 workflow is usable, while keeping iterative refinement open.
- 2026-06-26: Implemented another Figma-driven shared UI task (`BidCard`) through `$feature-workflow`; `pnpm lint`, `pnpm build`, and `pnpm build-storybook` passed.
- 2026-06-26: Implemented Figma-driven reusable filter popover and popup component sets through `$feature-workflow`; `pnpm lint`, `pnpm build`, and `pnpm build-storybook` passed.
- 2026-07-14: Implemented the Figma-driven home page with local Figma illustration assets, existing `BidCard`/button primitives, and an approved frontend-only mock auth redirect contract for the future recommended bids view; static verification passed.
- 2026-07-15: Implemented the Figma-driven `/bids` list with four URL-backed views, reusable controlled filter popovers, mock search/filter/pagination, result-specific table columns, empty state, and the approved recommended-view auth redirect; static verification passed.
- 2026-08-10: Completed PR-readiness fixes for the home/auth/bid-list flow: representative home cards, non-empty default result fixtures, `bidStartedAt` period semantics, URL preset normalization, Escape dismissal, and same-origin mock auth return-path validation. `pnpm lint`, `pnpm build`, `pnpm build-storybook`, and desktop/mobile browser flow checks passed.
- 2026-08-11: Implemented the Figma-driven `/alarms` page with alternating list surfaces independent of read state, per-item read handling, edit/select/delete flows, empty state, 3-second deletion toast, and shared danger button/large circle-checkbox variants. Static, Storybook, and desktop/mobile browser verification passed.
- 2026-08-12: Extracted the alarm deletion toast into a reusable Sonner-backed `ToastViewport` / `showToast` UI primitive with single-toast replacement, configurable duration, built-in enter/exit motion, reduced-motion support, and Storybook coverage.
- 2026-08-12: Introduced mock-backed read data layers for home/bid list/bid detail and Q&A, removed direct bid/Q&A mock imports from Pages and Components, moved mock filtering/pagination behind Reader contracts, and documented the future DTO/mapper/HTTP Reader and Mutation integration rules.
- 2026-08-12: Implemented the Figma-driven `/qna` page with five structured mock answers, independently multi-open native accordions, responsive answer layout, and an anchor-based page-top control. Static checks plus desktop/mobile browser scenarios passed.
- 2026-09-27: Implemented Figma `13_가입` Google 로그인·소셜 가입·회사 찾기/등록·초대 수락 with Swagger-backed browser API code. `pnpm lint`, `pnpm build`, `git diff --check`, local mock browser checks, and verifier Review Gate passed. Real backend browser integration remains `docs/qa/auth.md` 0/17 pending by developer decision.
- 2026-09-27: 공개 입찰공고 목록 `ALL`·`CLOSING_SOON`·`RESULT` API 연결을 구현하고 맞춤공고·상세 링크·낙찰금액 필터의 준비 중 정책을 적용했다. 실제 브라우저 통합 검증은 `docs/qa/bid-list.md` 0/16 대기다.
- 2026-09-27: Figma `02_입찰공고상세`의 공개 상세를 backend ID·분류번호·첨부·연관공고·개찰결과·물품 등록정보 API에 연결하고 목록 상세 링크를 활성화했다. 정적 검증과 DTO 계약 시나리오는 통과했으며 실제 백엔드 브라우저 통합 검증은 `docs/qa/bid-detail.md` 0/9 대기다. 계정별 공고 알림 설정은 별도 기능이다.
- 2026-09-27: 계정별 공고 알림 카드·팝업을 `GET|PUT|DELETE /api/v1/me/bid-notice-alerts/{bidNoticeId}`에 연결했다. 정적 검증을 마쳤고 실제 백엔드 브라우저 통합 검증은 `docs/qa/bid-alert.md` 0/8 대기다. 개발자 결정에 따라 회사 가입 및 공개 목록·상세의 브라우저 통합 항목도 별도로 대기 상태를 유지한다.
- 2026-09-27: `mate-docs`의 공고기관·수요기관 역할에 맞춰 목록의 기관 출처와 상세의 기관별 담당자 정보를 분리했다. 홈 mock의 역할 미확인 기관명은 일반 ‘기관’으로만 표시한다. Node 22.20.0에서 lint·build·Storybook build 및 기관 DTO 경계 시나리오를 통과했고, 실제 API 브라우저 검증은 `docs/qa/bid-list.md`·`docs/qa/bid-detail.md`에 대기 중이다.
- 2026-09-27: 홈 ‘전체 입찰공고’ 9개 카드를 공개 `view=ALL` 목록 API 첫 페이지에 연결했다. 공고 종류·기관 역할·분류별 상세 URL·nullable 값·빈 결과·재시도 상태를 반영했다. Node 22.20.0에서 lint·build와 목록 DTO 경계 시나리오를 통과했으며 실제 브라우저 통합 검증 9건은 `docs/qa/home.md`에 대기 중이다.
- 2026-09-27: `/alarms`의 정책 미확정 7일 안내를 제거하고 삭제 API가 없는 편집·삭제 진입을 준비 중으로 막았다. Node 22.20.0에서 lint·build·로컬 HTTPS mock 화면 확인을 통과했다. 알림 목록·읽음의 실제 API 브라우저 통합은 `docs/qa/alarms.md`에 대기 중이다.
- 2026-09-28: `/alarms`의 실제 알림 목록·미확인 건수·읽음 API를 연결하고 로그인 안내 및 20건씩 더 보기를 구현했다. Node 22.20.0의 lint·build와 로컬 HTTPS Safari에서 실제 테스트 서버의 빈 목록, 비로그인 안내, Google 로그인 후 `/alarms` 복귀를 확인했다. 알림이 있는 목록·읽음·다음 페이지는 테스트 알림이 준비될 때까지 `docs/qa/alarms.md`에 대기한다.
- 2026-09-28: 마이페이지의 맞춤 공고 이메일 수신 설정을 실제 계정별 GET/PATCH API에 연결했다. 현재 수신 주소를 조회 전용으로 표시하며, `mate-docs`의 08:30 발송·공고별 알림 분리 정책을 화면에 반영했다. Node 22.20.0 lint·build와 로컬 HTTPS Safari에서 ON/OFF 왕복·마이페이지 진입·비로그인 안내를 확인했다. 이어 Chrome에서 Google 로그인 후 설정 복귀, 설정 GET/PATCH의 HTTP 200, 390/320px 모바일·키보드 ON/OFF, 브라우저 요청 차단으로 만든 네트워크 실패·재시도를 확인하고 계정 상태를 OFF로 복구했다. 실제 백엔드 4xx/5xx 오류 응답은 `docs/qa/notification-settings.md`에 대기한다.
- 2026-09-28: `/my` placeholder를 Figma 9.0.0 설정·관리 첫 화면으로 교체했다. 미구현 회사·계정·안내·의견 항목은 개발자 승인에 따라 준비 중으로 표시하고, 알림 설정과 로그아웃을 실제 기능에 연결했다. Node 22.20.0 lint·build, 로컬 HTTPS Chrome의 세션 refresh/logout 200, 알림 설정 GET 200, Google 재로그인 후 `/my` 복귀, 390/320px 모바일, 세션 연결 실패·재시도를 확인했다. 세부 결과는 `docs/qa/my-settings-home.md`에 기록했다.
- 2026-09-28: `/qna`의 다섯 답변과 소개 문구를 `mate-docs`의 개인 필터·08:30 맞춤 이메일·공고별 내부 알림 정책에 맞춰 수정하고 Figma 의견 배너를 기존 `준비 중` 방식으로 추가했다. Safari 데스크톱과 390/320px 브라우저에서 아코디언·키보드·상단 이동·모바일 배치를 검증했으며, 현재 Q&A API가 없어 목 기반 화면 결과 7건을 `docs/qa/qna.md`에 기록했다. Node 22.20.0 lint·build·diff-check 통과.
- 2026-09-28: `/bids`의 `ALL`에 계정별 개인 필터 GET/PUT/reset, 수동 적용, 전체 값 URL 왕복, 버전 충돌 안내를 구현했다. 로컬 HTTPS Chrome에서 Google 로그인·저장/재조회·복수 유형/지역/금액 적용·초기화·409 충돌을 실제 API로 관찰했다. 화면 캡처·백엔드 배포 식별자 등 공통 QA 증거가 부족해 12건 모두 `docs/qa/personal-bid-filter.md`에 대기 중이다.
- 2026-09-29: 백엔드 `dev`의 Google OAuth 계약 변경(MAT-234)에 맞춰 시작 요청의 `returnOrigin`과 귀환 후 인증 요청의 `flowId`를 전달했다. 로컬 HTTPS Chrome에서 테스트 서버의 신규 가입→입찰공고 로그인 상태→로그아웃→기존 계정 재로그인을 확인했다. `pnpm lint`·`pnpm build`가 통과했으며 상세 범위는 `docs/qa/auth.md`에 기록했다. 다른 인증 오류·회사 가입 사례의 전체 QA 판정은 유지한다.
- 2026-09-30: 승인된 Repository 전환을 완료했다. 현재 구현된 7개 공급원 계약/HTTP/mock, 빌드 snapshot·운영 guard·탭 저장소, 소비자 이전과 legacy 제거, Vitest 4.1.11 및 CI를 반영했다. Node 22.20.0에서 62 tests·lint·API/mock/hybrid build·Storybook·diff-check와 독립 verifier/ai-review/context-audit PASS. mock 데스크톱/390px·HTTP 대역·혼합 구성·운영 artifact 차단도 검증했다. 실제 API QA 대기/차단과 원격 CI/배포는 별도다. 증거는 `docs/qa/repositories.md`, 검토는 `docs/qa/repository-review.md`에 기록했다.

### In Progress

- 2026-09-29: Figma 기반 `/my/company`와 `/my/company/start`를 추가하고 `/my`의 회사 메뉴를 활성화했다. 세션 갱신 후 미연결·신청 대기/종료·연결 상태를 기존 브라우저 인증 API로 조회하며 연결 회사는 기본 정보만 읽기 전용으로 표시한다. 정적 검증과 상태별 브라우저 화면 검증 결과는 `docs/qa/my-company.md`에서 관리한다. 승인된 연결 계정과 신청 대기 계정의 실제 API 통합 검증 전까지 기능 전체 통합 PASS는 보류한다.
- 알림 수신 이메일 인증·전환 코드는 구현됐고 정적 검증, 인증 시작 화면, 인증 전 390/320px·키보드 조작을 확인했다. 브라우저에서 인증 시작 요청만 차단해 연결 실패 안내와 기존 주소 유지도 확인했다. `docs/qa/notification-email-recipient.md`의 9건 중 3건 통과, 6건 대기다. 테스트 서버가 메일을 Mailpit에 보관해 인증 완료·주소 전환을 끝내지 못했으므로 기능 최종 PASS는 보류한다. 개발자는 환경 의존 검증을 펀치리스트/TODO에 남기고 다음 작업을 시작하는 예외를 승인했다.

### Next

- 2026-09-28 기록: 당시 `mate-backend` `main`(`a12b76b`)과 테스트 Swagger에는 필수 `category=GENERAL|CORRECTED|CLOSED|RESULT_COMPLETED`만 있어 ‘알림 설정 공고’의 서버 전체 조회 계약을 기다렸다. [2026-12-10 POL-03](../development/figma-v01/tasks/POL-03.md#pol-03-contract)에서 분류 생략 전체 조회와 선택/전체 해제 계약, [후속 QA 조건](../qa/my-bid-notice-alerts.md#pol-03-qa)을 정리했다. 현재 작업 순서와 상태는 [WBS](../development/figma-v01/README.md)를 따른다.
- 2026-12-10 DEV-04의 전체·분류별 목록에 DEV-05의 현재 페이지 선택, 전체 해제 확인, 실제 변경 수와 목록 재조회를 연결했다. 실제 인증 조회·해제와 복구는 설정 공고의 공동 QA에서 이어간다. [목록 범위](../development/figma-v01/tasks/DEV-04.md#dev-04-brief) · [선택·전체 해제 로컬 QA](../qa/my-bid-notice-alerts.md#dev-05-local-qa) · [현재 작업 순서](../development/figma-v01/README.md)
- TODO: 읽지 않은/읽은 테스트 알림과 21건 이상의 목록이 준비되면 `/alarms`의 목록·읽음·미확인 점·더 보기의 실제 API 브라우저 통합 테스트를 마친다.
- TODO: 테스트 서버 Mailpit의 제한된 열람 방법이 준비되면 대체 알림 수신 이메일의 확인·재전송·주소 PATCH 및 새로고침 유지까지 브라우저에서 검증한다. 외부 수신함 배송은 공유 dev 환경의 범위가 아니다.
- TODO: 맞춤 공고 이메일 설정의 실제 백엔드 4xx/5xx 응답 시나리오는 안전한 오류 재현 조건이 준비되면 `docs/qa/notification-settings.md`의 NSET-07에 따라 검증한다.
- TODO: [DEV-43](../development/figma-v01/tasks/DEV-43.md#dev-43-verification)의 수동 삭제는 로컬에서 검증했다. 실행 대응, 합성 두 계정과 혼합 알림, 실제 사용·정리 승인을 확보하면 [NDEL QA](../qa/alarms.md#dev-43-local-qa)를 이어간다. 7일 보존 기간은 POL-20의 소유 결정에 보류한다.
- TODO: 공개 입찰공고 테스트 데이터가 준비되면 목록·홈·상세의 실제 API 브라우저 통합 펀치리스트를 실행한다.
- TODO: 2026-09-29 개인 맞춤 필터 재검증을 막은 OAuth 시작 오류는 백엔드 `dev`가 요구하는 `returnOrigin` 누락으로 확인해 프론트에서 수정했다. 같은 로컬 환경의 Google 가입·재로그인 성공을 확인했으나 PBF-02~08의 필터 조작 자체는 재실행하지 않았다. 프론트 실행 식별자·백엔드 배포 ID·캡처·비식별 Network 증거를 갖춰 재검증한다. PBF-02의 최초 `EMPTY_DEFAULT`에는 새 계정/fixture가 필요하다. 공고 매칭·회사 기본값·오류·모바일 사례는 `docs/qa/personal-bid-filter.md`에 따라 별도 검증한다. `import-company`와 직접 범위·복수 조건 편집 UI는 회사 fixture 및 화면 정책을 확인한 뒤 별도 작업으로 진행한다.
- 2026-11-25 DEV-12는 개찰결과 전용 낙찰금액의 양끝 포함 빠른 선택과 URL·HTTP/mock 조회를 연결한다. 실제 개발 서버 검증의 잔여 조건은 [DEV-12 QA](../qa/bid-list.md#dev-12-local-qa)에 남겼다.
- 당시 TODO: 맞춤공고 목록 API 계약은 별도 소유 작업에서 확인한다. 2026-11-26의 [POL-02 조회 계약](../development/figma-v01/tasks/POL-02.md#pol-02-read-contract-20261126)과 [DEV-03 연결](../development/figma-v01/tasks/DEV-03.md#dev-03-close)에서 후속 근거를 확인한다.
- 당시 TODO: Figma의 최근·추천 검색어 팝업은 실제 검색 기록과 추천어의 데이터 공급원·저장 정책이 정해지면 별도 기능으로 복원한다. [2026-11-23 정책](../development/figma-v01/tasks/POL-23.md#pol-23-contract)을 확인한다.
- TODO: `docs/qa/README.md` 목록의 기존 화면과 새 Figma 기능에 대한 브라우저 통합 항목을 기능별로 채운다.
- 2026-11-20 계정 관리의 본인 연락용 이메일 조회는 [POL-17 D1](../development/figma-v01/tasks/POL-17.md#pol-17-contract)에 따라 [DEV-38](../development/figma-v01/tasks/DEV-38.md#dev-38-brief)에 연결했다. 서비스 이용안내·의견 보내기는 각 화면의 정책과 API가 확정되면 별도 요구사항으로 구현한다. 회사 정보의 시공능력·인증·희망 금액 카드, 수정, 신청 취소는 별도 범위다.

2026-11-12 DEV-55 후속은 사용자 확정에 따라 클릭마다 최신 개인 필터 GET·전체 조건 동등성 표시·탐색 의도에서 조회 취소를 조합한다. [후속 Brief](../development/figma-v01/tasks/DEV-55.md#dev-55-followup-brief)와 검증 기록을 따르며 실제 QA-10의12차단·POL-02 미결을 유지한다. 현재/다음/상태는 WBS만 소유하며 다음 POL-30은 선정/인계만 보존한다.

## Status Update Rules

2026-11-13 DEV-56은 [이번 표시/로그아웃 결정과 실제 QA 범위](../development/figma-v01/tasks/DEV-56.md#dev-56-brief)에 따라 공통 헤더에 nickname·Figma 아이콘·세션 상태/재시도를 연결한다. [QA](../qa/my-settings-home.md#dev-56-header-qa)는 로컬17사례와 실제 로그인/refresh/프로필 이동·모바일·logout/401을 구분하며, 준비되지 않은 특수 실제 QA와 실행 SHA 대응 미확인을 보존한다. 기존 QA-14/MSET 이력·DEV-51 미구현은 유지하고 현재/다음/상태는 WBS만 관리한다.

2026-11-13 DEV-57은 [이번 사용자 결정/Brief](../development/figma-v01/tasks/DEV-57.md#dev-57-brief)에 따라 가입용 Figma Calendar/DatePicker와 프레임별 auth 폭·타일/입력 표면·nullable nickname 경계를 구현한다. mock·HTTP 대역·실제 Next/Storybook 검증과 [실제 OAuth/가입/초대 QA의 미실행/차단](../qa/auth.md#dev-57-local-qa)을 구분한다. 약관·회사 용어·헤더/홈 소유권을 유지하며 현재/다음/상태는 WBS만 관리한다.

### 승인된 Repository 전환 단계 (2026-09-30)

| 단계 | 진행 상태 | 근거 |
| --- | --- | --- |
| 1. 기준선 | 완료 | HEAD/branch·기존 변경 보존, 7개 그룹·Q&A의 호출/소비자 이전 목록 기록 |
| 2. 테스트 기반 | 완료 | 승인된 Vitest 4.1.11, Node/fetch/Storage/Clock 대역 |
| 3. 공통 기반 | 완료 | HTTP/오류/AuthAccess·설정 snapshot·환경 guard·저장소 계약 테스트 |
| 4. 공개 조회 | 완료 | 홈/목록/상세 Repository·최신 mock·Q&A static, 실제 Next 브라우저 확인 |
| 5. 인증 | 완료 | API refresh/epoch 보존·가상 login/signup/expiry/pending flow |
| 6. 계정 기능 | 완료 | 알림/구독/필터/수신 설정 계약·변경/재조회/reload |
| 7. 회사 | 완료 | 조회/가입/문서·opaque upload·성공+refresh 실패 경고·혼합/계정 격리 |
| 8. 통합 정리 | 완료 | legacy 제거·import 경계·CI·개발 가이드와 문서 동기화 |
| 9. 최종 검증 | 완료 | 자동·구성별 빌드·브라우저·운영 차단 및 context-audit/verifier/ai-review PASS |

실제 서버 mutation과 원격 CI/배포는 위 완료 범위에 포함하지 않는다. 세부 검증 방법·증거·미실행 범위는 `docs/qa/repositories.md`를 따른다.

- For the Figma v0.1 backlog, update the WBS current/next/status and the task record from evidence. Keep the Completed, In Progress, and Next entries below as dated history; add a dated milestone only when useful, without duplicating live task status.
- If the state is uncertain or depends on product/team priority, do not guess; ask the developer with a recommended update.

2026-11-16 DEV-22는 [이번 D1/D2](../development/figma-v01/tasks/DEV-22.md#dev-22-brief)의 기존 API 조합·로컬 선행 범위에서 `/my/documents` 목록/메뉴·후보/current·KST 기간·권한/오류·가입 문서 귀속 mock을 연결했다. [로컬 QA](../qa/company-documents.md#dev-22-local-qa)는 자동 계약·실제 Next mock/loopback HTTP와 실제 DBOX8차단/후속14대기를 구분한다. 실제 업무 API/파일 처리0·기존 가입/회사/DEV-08 및 MAT-162/다른 Task 예외를 보존하며 현재/다음/판정·Git 전달은 WBS·검토/실제 PR에서만 확인한다.

## Requirement Structuring

Before implementation, write:

- Requirement summary
- Success criteria
- In scope
- Out of scope
- Reference files
- Open questions

Ask at most 3 questions. Each question must include a recommended answer so the developer can approve quickly.

If a safe assumption is possible, state it as an assumption and continue. If the assumption could change product behavior, ask first.

## Design Before Code

Before editing files, present:

- Files to modify
- Expected impact area
- Implementation steps
- Risks
- Verification method

Keep the design scoped to one requirement. Do not combine unrelated refactors, formatting, package changes, or documentation updates with runtime implementation.

## Implementation Rules

- Preserve the existing `src/` structure.
- Prefer existing app patterns and local utilities.
- Do not add a new library unless the developer explicitly approves it.
- Do not touch unrelated files or pre-existing branch changes.
- Do not read or record `.env` values or secrets.
- Keep comments sparse and useful.

## Verification Commands

Use only commands backed by actual `package.json` scripts.

Primary verification commands:

```bash
pnpm test
pnpm lint
pnpm build
git diff --check
```

For Storybook configuration, component stories, or shared UI catalog changes, also run:

```bash
pnpm build-storybook
```

Use `pnpm dev` only when interactive/browser verification is needed. Use `pnpm start` only after a successful build when serving the production app is relevant.

Markdown/기준선 데이터만 다루고 실행 코드·패키지·빌드 설정에 영향이 없는 작업은 [문서 검증 기준](../development/figma-v01/workflow.md)에 따라 링크·ID/커버리지·의존성·상태·원본 무결성·변경 범위와 diff-check를 검증 계획으로 삼을 수 있다. 이때 앱 test/lint/build 미실행 사유를 기록한다. 기능 변경의 기본 검증을 면제하지 않는다.

`test`/`test:watch`는 2026-09-30 승인된 Vitest 도입으로 존재한다. `type-check`와 `format` script는 없으므로 명령을 만들어 내지 않는다. 공급원 변경 시 api/mock/hybrid 구성과 운영 guard를 확인한다. HTTP 대역 PASS를 실제 API 통합 PASS로 확대하지 않는다.

## Failure Loop

For failed verification:

1. Capture the failing command and key error.
2. Identify the likely cause from actual code and logs.
3. Apply the smallest fix within the original scope.
4. Re-run the failed command, then the full planned verification set when practical.

Stop automatic fixes after 3 failed attempts. At that point, report:

- What failed
- What was tried
- Why the agent is not confident continuing
- What developer decision or context is needed

## Completion Report

Final reports should include:

- Requirement status: PASS or blocked
- Changed files
- Verification commands and results
- Known TODOs or assumptions
- Any review findings that still require developer judgment

## 2026-11-13 · 정정 차수 정책의 제공 경계

[POL-08 v1](../development/figma-v01/tasks/POL-08.md#pol-08-contract)은 현재 정정 사실과 동일 번호의 수집 차수 조회를 구분하고 실제 ID의 공고 전체 이동/뒤로 가기 복귀를 사용자 결정으로 기록한다. 추가 조사에서 기존 no-view 공개 목록의 조회 경로와 공개 GET3건을 확인했지만, 사용자는 **전용 backend 계약을 먼저 마련한 뒤 구현**하기로 확정했고 backend 개발자에게 요청했다고 보고했다. [DEV-13 재개 표](../development/figma-v01/tasks/POL-08.md#pol-08-backend-request)와 [기존 QA 후속 기준](../qa/bid-detail.md#pol-08-followup)을 따른다. 정책 문서·제한된 계약 조사와 전용 계약 확정/제품 연결/실제 복수 차수 통합은 별개다. 기존 실제 QA/승인 예외는 유지하며 현재/다음/상태는 WBS만 관리한다.


## 2026-11-13 · 원문 본문·추가 일자 제공의 계약 선행

[POL-09 v1](../development/figma-v01/tasks/POL-09.md#pol-09-contract)은 사용자 결정 ‘추가 정보 제공 추진·백엔드 계약부터 정리’에 따라 원문 자격사항/지시사항 본문·현장설명 일시·기준일/수집일의 계약 요구와 [DEV-14 재개 Gate](../development/figma-v01/tasks/DEV-14.md#dev-14-pol-09-handoff)를 연결한다. 실제 공개 계약·날짜의 개별 원천/산출 의미·본문 형식/안전한 표시 책임·배포/실행 대응·검증 자원은 미확보이며 제품 구현·실제 통합은 미실행이다. 현재 Figma 차이는 승인 예외로 닫지 않는다. 기존 공동수급 협정 마감/원문 링크·기준선/감사/실제 QA·타 Task 차단/승인 예외를 보존하며 현재/다음/상태는 WBS만 관리한다.

## 2026-11-13 · 백엔드 재조사 문서 반영과 재개 인계

사용자가 [문서 수정안/다음 선정 반영](../development/figma-v01/tasks/POL-09.md#pol-09-backend-replan-approval)을 승인했다. [날짜별 재조사](../development/figma-v01/audits/2026-11-13-backend-readiness.md)·JSON에26개 차단/보류와 관련 후보14개·43개 고정 source를 보존하고, nickname·전역 상세/야간 저장 설정·RESULT 낙찰금액 계약과 미결 정책/실제 QA를 구분했다. DEV-57 재개 요구사항 확인의 선정/첫 행동을 인계했으며 제품 구현은 다음 대화의 자체 Gate 이후다. DEV-66에 POL-19 선행을 추가하고 기존 집계 문장을 실제 행에 맞췄다. 원본79/114Task·기존 차단/보류/QA·결정/승인 예외를 보존한다.

[재개 점검 규칙](../development/figma-v01/workflow.md#backend-contract-recheck)은 source/CI배포/게시 OpenAPI/실행 SHA/실제 응답과 계약·정책·QA 자원을 나누며 API 등장/다음 선정만으로 차단을 해제하지 않는다. 기존 Status·날짜별 인계는 당시 이력이고 현재/다음/상태는 WBS만 소유한다. 앱 source/Repository/DTO/mock·패키지/실제 업무 API는 변경하지 않았다.

## 2026-11-13 · 소속 신청 취소의 완료/재조회 기준

[POL-10 사용자 확정/정책 v1](../development/figma-v01/tasks/POL-10.md#pol-10-contract)은 중앙의 본인 PENDING 취소·expectedVersion·승인 경쟁/409와 사용자 선택의 확인 창→빈 `/my/company`→기존 Sonner 완료 Toast1회를 연결한다. reload/조회·충돌/실패에는 성공 Toast를 재생하지 않는다. 취소는 CANCELED/version 증가·이력 잔존이며 관리자 대리 취소/활성 소속 탈퇴/회사 간 합치기와 구분한다. 제품 구현은 [DEV-15 자체 Gate](../development/figma-v01/tasks/DEV-15.md#dev-15-pol-10-handoff) 이후이며 [MCANCEL-01~12](../qa/my-company.md#pol-10-cancellation-qa)의 실제 wire/실행 대응·합성 자원/변경·잔존·복구와 기존 QA 차단/승인 예외는 보존한다. 이번 문서 조사/결정을 제품 구현/실제 API 통합 PASS로 세지 않으며 현재/다음/상태는 WBS만 관리한다.

## 2026-11-13 · DEV-15 취소 실행의 로컬 선행

[이번 DEV-15 Brief/사용자 답변](../development/figma-v01/tasks/DEV-15.md#dev-15-brief)에 따라 실제 API 연결 구현·계정별 mock 이력/구형 이관·확인/중복·완료/재조회/계정 수명을 연결한다. [자동/HTTP 대역/실제 Next 브라우저 근거](../qa/my-company.md#dev-15-local-qa)는 당해 취소 성공의 정확한 Sonner1회와 reload/충돌/실패/응답 유실·로그아웃의 거짓 안내0을 구분한다. 사용자는 **로컬 선행·실서버 QA 차단 보존**을 이번 Task에 승인했다. 실제 업무 API 실행0·MCANCEL12 실서버 차단과 기존 QA-05 MCO4통과6차단/CDASH·가입 AUTH/타 Task 예외를 유지하며, 현재/다음/상태와 최종 검증·리뷰/Git 전달은 WBS·Task/실제 PR을 따른다.


## 2026-11-13 · 회사 찾기/등록의 진입 문맥과 Figma 용어

[POL-11 사용자 D1/D2·정책 v1](../development/figma-v01/tasks/POL-11.md#pol-11-contract)은 기존 /auth 회사 등록·찾기 재사용, 설정 문맥의 중간/로그인 왕복·Back·고정 완료 /my/company와 기존 가입 완료 /bids 유지를 정한다. 사용자 요청대로 Figma ‘통합 요청’을 유지하고 설명을 추가하지 않는다. 용어 변경 추천은 미채택이며 미래 Figma 변경 때 자체 Gate에서 재검토한다. [DEV-16 인계](../development/figma-v01/tasks/DEV-16.md#dev-16-pol-11-handoff)·[RCTX15 미실행 기준](../qa/my-company.md#pol-11-return-qa)은 후속 개발/검증 소유다. 이번 정책 문서·출처 확인을 제품 구현/전체 화면 일치/실제 API 통합 PASS로 세지 않는다. 기존 MCO/MCANCEL·가입 QA 차단/예외를 보존하고 현재/다음/상태는 WBS만 관리한다.

## 2026-11-13 · DEV-16 회사 흐름의 설정 복귀

[이번 Brief/사용자 답변](../development/figma-v01/tasks/DEV-16.md#dev-16-brief)은 **로컬 선행·실서버 QA 차단 보존**을 승인했다. 기존 등록/찾기의 설정 문맥·검색 query/page·단계별 Back/로그인 next와 고정 완료 `/my/company`를 연결하며 가입 `/bids`/건너뛰기 next·Figma ‘통합 요청’을 유지한다. 계정 epoch/화면 수명·단일 제출과 성공/미확정 응답 검증을 보완하고, [자동/실제 Next mock·HTTP 대역 근거](../qa/my-company.md#dev-16-local-qa)를 실제 업무 API와 구분한다. 업무 API 실행0·RCTX-15/QA-05/06/07/08·기존 MCANCEL12 차단/예외를 보존한다. 현재/다음/상태와 최종 두 리뷰·Git 전달은 WBS·Task/실제 PR에서 확인한다.

## 2026-11-13 · 회사 갱신·선택 반영·직접 수정의 정책 경계

[POL-12 사용자 D1/D2/D3·v1](../development/figma-v01/tasks/POL-12.md#pol-12-contract)은 Figma의 처음 무선택/선택행만 업데이트·닫기/미선택 보존, 해 바뀜 배너/버튼 유지와 자료 연도·시점/최신성 구분을 확정한다. 수집 run·제안 조회/원자 결정·수기 변경의 실제 leaf/버전을 분리하고, 전화번호/평가 삭제의 기대 버전·일반 편집/로고/기존 회사 OCR 계약 공백은 먼저 보완한다. 구체 배너 노출/해제와 후속 구현·DTO/정밀도·실행/합성 QA 조건은 [후속 Gate](../development/figma-v01/tasks/POL-12.md#pol-12-handoff)와 [CUPD18 미실행 계획](../qa/my-company.md#pol-12-update-qa)에서 확인한다. 정책/문서 검토·제품 구현·실제 통합/Git 전달을 구분하고 DEV-08 및 MCO/CDASH/가입·타 Task 차단/승인 예외를 보존한다. 현재/다음/상태는 WBS만 관리한다.


## 2026-11-16 · POL-13 서류함 정책 경계

[POL-13 사용자 D1/D2/D3·v1](../development/figma-v01/tasks/POL-13.md#pol-13-contract)은 현행 소유권/권한·보유/처리/인증/기간 구분과 날짜 결측 미확인, series 전체 삭제/30일 뒤 비동기 파기 대상·사용자 복원 없음, 지원 계약과 기존 회사 귀속/교체 최종확정·OCR 반영 계약 대기를 분리한다. 목록 후보/current·metadata/원본 권한 차이·2분 티켓·감사 범위를 보존하며 MAT-162 기획 보류를 재개하지 않는다. [DEV-22~26 인계](../development/figma-v01/tasks/POL-13.md#pol-13-handoff)와 [DBOX22 미실행 계획](../qa/company-documents.md#pol-13-document-qa)은 제품/실제 API 통합 PASS가 아니다. 기존 가입/회사 QA·DEV-08 자원 Gate와 Task별 승인 예외를 유지하고 현재/다음/상태는 WBS만 관리한다.


## 2026-11-16 · DEV-23 상세/원본의 로컬 단위

[이번 D1/D2·Brief](../development/figma-v01/tasks/DEV-23.md#dev-23-brief)는 로컬 선행/실제 API 차단 보존과 PDF 기본 뷰어·이미지 확대/축소/최근활동 준비 중을 확정했다. 상세/버전 URL·파일 metadata·명시 티켓/원본 GET·Blob 수명/오류·목록 page 복귀를 같은 company 공급원에 연결한다. [QA](../qa/company-documents.md#dev-23-local-qa)는 실제 Next mock/loopback HTTP와 DBOX-07~10/21~22 실제 차단을 구분하며 원본 계획/DEV-22·가입/회사/DEV-08 및 MAT-162/DEV-24~26 계약 Gate를 보존한다. 현재/다음/판정과 Git 전달은 WBS·Task/검토·실제 PR에서 확인한다.

## 2026-11-16 · DEV-24 재업로드의 로컬 선행 범위

[사용자 D1/Brief](../development/figma-v01/tasks/DEV-24.md#dev-24-brief)는 **재업로드만 로컬 선행·신규 추가/실통합 차단**을 확정했다. 회사 귀속된 기존 series의 후보 생성/PUT·OCR/진위·현재 버전 확인, 명시 재시도·멱등/오류/계정·화면 수명과 목록/상세 갱신을 연결한다. 전용 최종확정 endpoint 부재를 기존 attached candidate의 서버 원자 교체 부재로 확대하지 않는다. 신규 series 회사 귀속과 MAT-162 회사 프로필 적용·DEV-25 삭제는 별도 Gate다. [로컬 검증과 실제 차단](../qa/company-documents.md#dev-24-local-qa)을 분리하고 기존 가입/회사·DEV-08 및 Task별 예외를 보존한다. 현재/다음/상태는 WBS만 소유하며 Git/main 반영은 실제 PR/최종 보고에서 확인한다.

## 2026-11-16 · DEV-25 전체 삭제의 로컬 선행

[이번 사용자 D1/Brief](../development/figma-v01/tasks/DEV-25.md#dev-25-brief)는 로컬 mock·HTTP 대역 선행과 실제 삭제·30일 파기 QA 차단 유지를 확정했다. 상세 확인/취소·전체 series 명령·시각 검증 뒤만 완료/원본 해제·목록 갱신, 미확정/성공 뒤 조회 실패·최종401·계정/회사/탐색 수명을 같은 company 포트에 연결한다. [QA](../qa/company-documents.md#dev-25-local-qa)는 로컬·source·실제 DBOX-17~22 차단을 구분하며 신규 추가·회사 profile/MAT-162·worker·기존 가입/회사 QA의 판정을 바꾸지 않는다. 현재/다음/상태와 Git 전달은 WBS·Task/검토·실제 PR에서 확인한다.


## 2026-11-16 · POL-14 팀원 권한·초대·합류·직급 기준

[사용자 D1/D2/D3와 정책 v1](../development/figma-v01/tasks/POL-14.md#pol-14-contract)은 현행15leaf/계산 role·capabilities·직접/대상 동의/금지와 최후 관리자·회사/계정 범위, 초대7일/메일 상태·합류/직급/version 계약을 채택한다. 생년월일/전화 자리는 미제공·대표자 안내는 행동별로 교정하는 한정 화면 예외와 만료 후 새 초대 기준을 확정했다. 대표자 system 정의 보호와 소속의 동의 변경/본인 해제를 구분한다.

[DEV-27~33 인계](../development/figma-v01/tasks/POL-14.md#pol-14-handoff)·[TEAM26 미실행 계획](../qa/team-members.md#pol-14-team-qa)은 후속 자체 Gate의 기준이며 제품 구현·실제 업무/메일/권한·직급 처리·QA 자원/실행 승인·로컬 선행 예외가 아니다. 동의 상세/안전 알림 경로는 DEV-28, 수락 완료 목적지는 POL-15/DEV-33의 별도 Gate다. source/배포/게시 명세를 실행 SHA·실제 통합으로 바꾸지 않고 기존 QA-08 AUTH-16/17·다른 가입/회사/DEV-08/MAT-162와 모든 과거 차단/예외·기준선을 보존한다. 현재/다음/상태는 WBS만 소유한다.

## 2026-11-17 · DEV-27 팀원 조회의 로컬 선행

[이번 사용자 결정/Brief](../development/figma-v01/tasks/DEV-27.md#dev-27-brief)는 목록·역할·상세/메뉴와 같은 company Team 포트를 로컬 선행하고 실제 API QA 차단을 보존한다. catalog·현재 leaf·page/count/ASC와 capabilities/nullable·회사/계정/화면 수명을 연결하며 생년월일/전화 자리는 D2 미제공이다. [QA](../qa/team-members.md#dev-27-local-qa)는 mock·HTTP 대역/브라우저·실서버 미실행 및 도구 한계를 분리한다. DEV-28~33과 기존 QA/원본 기준선·승인 예외는 유지하며 현재/다음/상태는 WBS만 소유한다.

## 2026-11-17 · DEV-28 팀원 관리와 명시 동의

[이번 사용자 D1/D2·Brief](../development/figma-v01/tasks/DEV-28.md#dev-28-brief)는 실제 HTTP 연결을 포함한 로컬 선행·실제 API QA 차단 보존과 정확한 동의 route/내·회사 목록·명시 수락/거절/취소 UI를 채택했다. 같은 company 포트에서 직접/대상 동의/금지·본인 축소/대표자 취임/소속 종료, 최신 target/version·전후 current leaf/회사·계정·명령 수명을 조합한다. 첫 독립 Major3/Minor1과 수정3/3·추가 회귀를 [검토](../development/figma-v01/reviews/DEV-28.md)에 보존한다. [TEAM QA](../qa/team-members.md#dev-28-local-qa)의 로컬 결과/도구·fixture 한계는 실제9부분 차단과 별개다. 초대/신청/직급 정의 관리·서비스 계정 탈퇴·실제 업무/메일/운영·배포와 DEV-29 실행은 포함하지 않는다. 현재/다음/상태는 WBS만 소유한다.

## 2026-11-17 · DEV-29 보내는 팀원 초대의 로컬 선행

[이번 사용자 D1/Brief](../development/figma-v01/tasks/DEV-29.md#dev-29-brief)는 실제 HTTP 연결을 포함한 로컬 선행·실제 발송/수신/수락 QA 차단 보존을 확정했다. 기존 `/my/team`에서 입력/최신 leaf·직급/grant/대표자 조건·명시 생성과 보낸 목록/상세·delivery를 연결하며 현재 company 공급원과 계정/화면 수명을 유지한다. [QA](../qa/team-members.md#dev-29-local-qa)의 mock·loopback HTTP/브라우저와 실제7부분 차단, 초기 독립 리뷰의 대표자 경쟁과 source enum·공석 수정/최종 재검토를 구분한다. 재발송/취소/PATCH·수락 목적지·신청/직급 CRUD·실제 업무/메일/운영·배포와 다음 Task 실행은 포함하지 않는다. 현재/다음/상태·Git 전달은 WBS와 실제 최종 PR에서만 확인한다.

## 2026-11-17 · DEV-30 기존 초대 관리의 로컬 선행

[이번 D1/D2·Brief](../development/figma-v01/tasks/DEV-30.md#dev-30-brief)는 로컬 선행/실제 QA 차단 보존과 편집·PATCH 포함을 확정했다. 같은 company 초대 포트와 기존 form에서 미만료 PENDING의 이름/직급·권한/메시지 편집·재발송/취소, 정확 version·현재 leaf/소속·수명과 부분 성공을 처리한다. [로컬 QA](../qa/team-members.md#dev-30-local-qa)의 mock·HTTP 대역·실제 Next 결과와 실제6소유 부분/발송 초대의 수신 연결 차단은 별개다. 기존 모든 QA/승인 예외·원본 기준선을 보존하며 현재/다음/상태와 Git 전달은 WBS·Task/실제 PR에서 확인한다.

## 2026-11-18 · DEV-31 받은 합류 신청의 로컬 선행

[이번 D1/Brief](../development/figma-v01/tasks/DEV-31.md#dev-31-brief)에 따라 실제 API 연결 코드·로컬 mock/HTTP 대역·브라우저 검증을 진행하며 실제 TEAM-18~20/23/26의5소유 부분은 차단으로 보존한다. 같은 company 포트로 PENDING 목록/상세·직급/권한 지정·승인/사유 거절을 연결하고 현재 REVIEW·소속/정확 version·인증 직전/계정/회사/화면 수명·미확정과 후속 조회를 구분한다. 승인 당시 receipt와 현재 팀원의 후속 변경/종료는 별개다. [QA](../qa/team-members.md#dev-31-local-qa)·[검토](../development/figma-v01/reviews/DEV-31.md)에서 로컬/실제 통합·첫 FAIL/교정·최종 Gate를 구분하고 현재/다음/상태는 WBS만 관리한다. 다른 가입/회사/문서 QA·정책/예외와79원본 기준선은 보존한다.

## 2026-11-18 · DEV-32 공유 직급 관리의 로컬 선행

[DEV-32의 이번 Brief](../development/figma-v01/tasks/DEV-32.md#dev-32-brief)는 같은 회사의 직급 목록·추가·이름 변경·미사용 일반 직급 삭제를 다룬다. 사용자의 이번 결정에 따라 로컬 자동·브라우저·문서·두 리뷰와 승인된 Git 전달을 진행하고, TEAM-21/22와 TEAM-23/26의 DEV-32 실제 API 네 부분은 [QA 기록](../qa/team-members.md#dev-32-local-qa)에 차단으로 보존한다. 다음 작업과 상태는 [WBS](../development/figma-v01/README.md)에서 확인한다.

## 2026-11-20 · DEV-33 초대 수락 완료 동선

[DEV-33](../development/figma-v01/tasks/DEV-33.md#dev-33-verification)은 POL-15의 최신 소속·leaf에 따른 팀원/회사/공개 공고 CTA, 읽기 재시도와 응답 미확정, 계정/화면 수명을 구현한다. 이번 사용자 결정에 따른 [로컬 검증](../qa/team-members.md#dev-33-local-qa)과 TEAM-23/24의 실제 API 차단을 구분한다. 현재·다음·상태는 [WBS](../development/figma-v01/README.md)에서 확인한다.

## 2026-11-20 · POL-16 회사 간 통합 정책

[사용자 D1~D3](../development/figma-v01/tasks/POL-16.md#pol-16-brief)로 같은 사업자번호의 현행 사건 및 양방향 개시, 팀원 검토·회사 정보 요약과 일괄 이전/건너뛰기, 부분 승인과 명시적 원자 최종화의 [웹 정책](../development/figma-v01/tasks/POL-16.md#pol-16-contract)을 기록했다. 인증 회사의 사건 거절 화면에는 실제 사유 조회 계약이 선행한다. 철회·재발송 백엔드 이슈는 [Linear 등록 한도 차단](../development/figma-v01/tasks/POL-16.md#pol-16-withdrawal)으로 보존한다. [후속 QA 계획](../qa/company-merge.md#pol-16-merge-qa)은 미실행이며 상태와 다음 작업은 WBS가 소유한다.

## 2026-11-20 · DEV-34 현재 회사 통합 사건

[DEV-34](../development/figma-v01/tasks/DEV-34.md#dev-34-verification)에 POL-16 G01의 현재 사건·권한·기한 조회와 명시 신청·제안·응답 및 충돌/미확정의 읽기 재확인을 기록했다. 승인된 [로컬 검증](../qa/company-merge.md#dev-34-local-qa)과 실제 MERGE-01~04 차단은 별도다. 현재·다음·상태는 [WBS](../development/figma-v01/README.md)에서 확인한다.

## 2026-11-20 · POL-17 계정 정보와 인증

[사용자 D1](../development/figma-v01/tasks/POL-17.md#pol-17-contract)으로 세션의 본인 연락용 이메일 조회와 S02 이메일 ‘인증하기’ 생략을 정했다. 중앙 Google-only 정책을 유지하며 계정 변경·재인증은 소유 정책과 계약을 확보한 뒤 판단한다. [DEV-38 인계](../development/figma-v01/tasks/DEV-38.md#dev-38-pol-17-handoff)와 [ACCT-01~08 미실행 계획](../qa/my-settings-home.md#pol-17-account-qa)은 구현과 실제 QA의 후속 기준이다. 현재·다음·상태는 [WBS](../development/figma-v01/README.md)에서 확인한다.

## 2026-11-20 · POL-18 계정 탈퇴의 책임과 재개 조건

서비스 계정 탈퇴의 자격·회사 소속·세션·데이터와 철회/재가입은 백엔드 계약 및 소유 정책에 따른다. [POL-18](../development/figma-v01/tasks/POL-18.md#pol-18-brief)에서 사용자가 확인한 책임과 인증 방식·화면 예외의 보류를 기록했다. 전용 계약 확인 후 [시안과 재개 조건](../development/figma-v01/tasks/POL-18.md#pol-18-contract) 및 [WDRAW QA 계획](../qa/my-settings-home.md#pol-18-withdrawal-qa)을 적용한다. 파기 기간이나 화면 예외의 확정 근거는 해당 소유 정책을 확인한다.

## 2026-11-20 · POL-19 알림 채널과 수신처 인증

[POL-19](../development/figma-v01/tasks/POL-19.md#pol-19-contract)에서 08:30 맞춤 이메일과 공고별 내부 알림의 범위, 대체 수신 이메일 3분/60초 정책을 고정했다. [DEV-41](../development/figma-v01/tasks/DEV-41.md#dev-41-pol-19-handoff)에 mock·개발 가이드 기준을, [DEV-66](../development/figma-v01/tasks/DEV-66.md#dev-66-pol-19-boundary)에 세 항목의 화면 범위와 활성화 선행을 연결한다. 실제 NSET/NREC의 기존 차단과 현재 실행 대응 미확인은 각각의 QA·Task 기록에서 확인한다.

## 2026-11-20 · DEV-41 수신 이메일 mock 인증

대체 수신처 mock에 3분 만료와 계정별 진행 요청의 시작·재전송 60초 대기, 다섯 번째 오입력 차단, 새 요청·번호와 구형 탭 기한 보정을 적용했다. [자동·브라우저 결과](../development/figma-v01/tasks/DEV-41.md#dev-41-verification)와 [기존 실제 API 차단](../qa/notification-email-recipient.md#dev-41-local-qa)을 함께 확인한다. 현재·다음·상태는 [WBS](../development/figma-v01/README.md)를 따른다.

## 2026-11-20 · POL-20 받은 알림의 수동 삭제

[POL-20](../development/figma-v01/tasks/POL-20.md#pol-20-contract)은 기존 사용자 승인과 최신 소유 근거를 연결해 본인 알림 단건·선택·전체의 논리 삭제, 명령 결과와 목록·건수 재조회를 정리했다. 보존 기간·7일 안내·자동 삭제·물리 파기·복구는 소유 정책과 지원 계약 확인까지 보류한다. [DEV-43 인계](../development/figma-v01/tasks/DEV-43.md#dev-43-pol-20-handoff)와 [NDEL 미실행 계획](../qa/alarms.md#pol-20-alarm-deletion-qa)에 실제 실행 대응과 QA 준비 조건을 기록했다. 현재·다음·상태는 [WBS](../development/figma-v01/README.md)가 소유한다.

## 2026-11-20 · POL-21 가입 실적·인증 직접 편집 정책

[사용자 결정](../development/figma-v01/tasks/POL-21.md#pol-21-brief)에 따라 두 가입 경로에서 조회값을 수정하거나 누락을 보완하고, 금액 공란과 미확인을 허용한다. 같은 등록 후보 화면의 입력 수명과 회사 등록·보정의 공동 저장을 [정책](../development/figma-v01/tasks/POL-21.md#pol-21-contract)에 기록했다. [DEV-44 서버 선행](../development/figma-v01/tasks/DEV-44.md#dev-44-pol-21-contract-gate)과 [O09 미실행 QA](../qa/auth.md#pol-21-o09-qa)는 별도다. 현재·다음·상태는 [WBS](../development/figma-v01/README.md)를 따른다.

## 2026-11-23 · POL-22 회사 조건 가져오기

[사용자 결정과 정책](../development/figma-v01/tasks/POL-22.md#pol-22-brief)에 따라 확인한 전체 교체를 계정에 저장하고 목록은 `내 맞춤`으로 별도 적용한다. 가져올 조건이 전부 비면 기존 값과 버전을 보존한다. 기능 진입은 [DEV-45의 권한·결측 계약 및 DEV-08 선행](../development/figma-v01/tasks/DEV-45.md#dev-45-pol-22-gate) 확인 이후 판단하며 [CIMP QA 10건](../qa/personal-bid-filter.md#pol-22-company-import-qa)은 미실행 계획이다. 현재·다음·상태는 [WBS](../development/figma-v01/README.md)를 따른다.

## 2026-11-23 · DEV-64 공개 상세 화면 정렬

[POL-29 D1](../development/figma-v01/tasks/POL-29.md#pol-29-decisions)의 상세 본문·사이드 폭과 breadcrumb 우측 금액 전환을 적용했다. 승인된 입찰분류 선택과 회차·페이지 조회는 [DEV-64 로컬 회귀](../qa/bid-detail.md#dev-64-local-qa)에서 검증했다. QA-03·QA-09의 실제 통합 이력과 현재·다음 작업은 각각 해당 QA와 [WBS](../development/figma-v01/README.md)를 따른다.

## 2026-11-23 · DEV-66 알림 설정 화면

[POL-29 D3](../development/figma-v01/tasks/POL-29.md#pol-29-decisions)와 [POL-19](../development/figma-v01/tasks/POL-19.md#pol-19-contract)에 따라 수신처와 세 설정 항목을 배치했다. 맞춤 공고 이메일의 조회·저장 및 인증을 사용하고 상세·야간은 비활성 사유를 표시한다. [로컬 mock·HTTP 대역](../qa/notification-settings.md#dev-66-local-qa)과 기존 QA-12/13 실서버 차단은 각 기록을 확인한다. 현재·다음·상태는 [WBS](../development/figma-v01/README.md)를 따른다.

## 2026-11-23 · POL-23 최근 검색어의 탭 보존 정책

[사용자 결정](../development/figma-v01/tasks/POL-23.md#pol-23-brief)에 따라 공개 목록의 최근 검색어는 같은 탭 메모리에 최신 5개·항목당 30분 보관한다. 빈 입력에 기록이 있을 때 단건·전체 삭제를 제공하는 화면 예외를 승인했다. 관리형 추천은 소유자·확정 목록·갱신 기준을 확보한 뒤 검토한다. [DEV-47 인계](../development/figma-v01/tasks/DEV-47.md#dev-47-pol-23-handoff)와 [미실행 QA 8건](../qa/bid-list.md#pol-23-search-term-qa)을 연결했다. 현재·다음·상태는 [WBS](../development/figma-v01/README.md)를 따른다.

## 2026-11-23 · DEV-47 공개 입찰공고 최근 검색어

빈 입력의 최근 목록, 키보드 검색과 단건·전체 삭제를 공개 3개 보기에 적용했다. 같은 문서의 브라우저 메모리와 인증 세션 수명을 사용하고 기존 목록의 `query` 제출을 재사용한다. [BKEY 8건 로컬 검증](../qa/bid-list.md#dev-47-local-qa)은 mock·HTTP 대역이며 QA-02 실제 통합 이력은 별도다. 관리형 추천의 소유자·확정 목록·갱신 기준은 [POL-23](../development/figma-v01/tasks/POL-23.md#pol-23-contract)에 남아 있다. 현재·다음·상태는 [WBS](../development/figma-v01/README.md)를 따른다.

## 2026-11-23 · POL-24의 MVP 소셜 로그인 범위

[중앙 승인 근거를 적용한 POL-24 결정](../development/figma-v01/tasks/POL-24.md#pol-24-contract)에 따라 Google만 지원하고 O02 네이버 ‘준비 중’ 비활성 안내를 유지한다. [DEV-48 재개 조건](../development/figma-v01/tasks/DEV-48.md#dev-48-pol-24-handoff)은 신규 제공자 승인, OAuth·계정 계약, 실행 환경과 합성 QA 자원이다. [문서·소스 확인](../qa/auth.md#pol-24-o02-qa) 범위의 기록이며 앱 동작과 기존 실제 인증 QA 이력은 유지한다. 현재·다음·상태는 [WBS](../development/figma-v01/README.md)를 따른다.

## 2026-11-24 · POL-25 서비스 이용안내의 MVP 범위

[사용자 결정 D1](../development/figma-v01/tasks/POL-25.md#pol-25-contract)으로 로그인한 사용자가 `/my`에서 실제 웹 배포 버전을 확인하는 팝업을 선택했다. ‘최신’ 표시는 동일한 환경·채널의 공식 값과 일치할 때 적용한다. D2의 후속 구현 조건은 공식 출처, 갱신 책임과 조회 실패 기준이다. [소유 소스와 배포 기록 조사](../development/figma-v01/tasks/POL-25.md#pol-25-evidence) · [DEV-49 요구사항 Gate](../development/figma-v01/tasks/DEV-49.md#dev-49-pol-25-gate) · [미실행 S07 QA](../qa/my-settings-home.md#pol-25-s07-qa). 현재 작업과 다음 작업은 [WBS](../development/figma-v01/README.md)에서 확인한다.

## 2026-11-24 · POL-26 의견 보내기 채널의 범위

[사용자 결정 D1/D2](../development/figma-v01/tasks/POL-26.md#pol-26-contract)로 인증 설정과 공개 FAQ에서 같은 기존 의견 폼을 사용한다. 입력·제출·응답 관리는 기존 폼의 범위다. DEV-50의 프론트 범위는 고정 URL로 이동하는 링크와 검증이며, Mate의 의견 API·저장소·계정 정보 전달은 적용 범위에 없다. [DEV-50 첫 행동](../development/figma-v01/tasks/DEV-50.md#dev-50-pol-26-handoff) · [S08 링크 QA 계획](../qa/qna.md#pol-26-s08-qa) · [현재와 다음 작업](../development/figma-v01/README.md).

## 2026-11-24 · DEV-50 설정·FAQ 의견 링크 검증

인증 설정과 공개 FAQ에 공통 배너를 연결했다. 전체 mock의 로그인 경계와 정적 FAQ, 실제 공개 폼 열람, 브라우저 HTTP 장애 대역을 구분해 [S08-01~05](../qa/qna.md#dev-50-local-qa)에 기록했다. 실제 Mate 업무 API나 양식 제출은 이 링크 범위의 통과에 포함되지 않는다. [설계](../development/figma-v01/tasks/DEV-50.md#dev-50-brief) · [현재 상태와 다음 작업](../development/figma-v01/README.md)

## 2026-11-24 KST · POL-27 메이트 소식의 사용자 웹 정책

백엔드 API를 공식 공급원으로 정하고 사용자 웹은 발행된 글의 공개 목록·상세 조회를 담당한다. 게시 변경은 별도 인가된 관리 경로의 책임이다. [사용자 결정](../development/figma-v01/tasks/POL-27.md#pol-27-contract)과 [DEV-51·52의 계약 및 배포 확인 조건](../development/figma-v01/tasks/POL-27.md#pol-27-verification)을 따른다. 제품 개발과 실제 API 통합 검증은 이 정책 작업에서 미실행이다. [현재 상태와 다음 작업](../development/figma-v01/README.md)

## 2026-11-24 KST · POL-28 공유 이미지와 대표 주소 기준

사용자가 [C03 기본 그림과 공개 메타데이터 발행 기준](../development/figma-v01/tasks/POL-28.md#pol-28-contract)을 승인하고, 정식 운영 주소가 확정될 때까지 주소 적용을 보류했다. [DEV-53](../development/figma-v01/tasks/DEV-53.md#dev-53-pol-28-handoff)은 승인 주소와 디자인 자산을 확인한 뒤 생성 HTML·공개 이미지·실패 처리를 검증한다. 이번 범위는 정책 문서와 인계다. [현재와 다음 작업](../development/figma-v01/README.md)

## 2026-11-24 KST · DEV-54 상세 페이지 본문 랜드마크

입찰 상세와 공용 오류 화면의 레이아웃 래퍼를 교체해 RootLayout의 본문 랜드마크 하나를 사용한다. [상세 브라우저 QA](../qa/bid-detail.md#dev-54-local-qa)에 정상·404·오류의 접근성 트리와 기존 배치·키보드 결과를 기록했다. 현재 상태와 인계는 [WBS](../development/figma-v01/README.md)를 따른다.

## 2026-11-26 KST · DEV-09 공개 지역·공동도급 연결

사용자가 정한 프론트 우선 순서에서 공개 세 보기의 시·도·시·군·구 복수 선택, 지역 업체만·공동도급과 URL을 연결했다. 기존 ALL의 ‘내 맞춤’ 최신 조회를 적용하며 목록의 저장은 URL에 반영한다. 실제 경계 공고와 계정별 검증은 백엔드 개발자와의 공동 일정에서 이어간다. [승인과 범위](../development/figma-v01/tasks/DEV-09.md#dev-09-l07-brief) · [로컬 QA](../qa/bid-list.md#dev-09-l07-local-qa) · [현재 상태와 다음 작업](../development/figma-v01/README.md)

## 2026-11-27 KST · 프론트 재개 범위와 공동 QA

사용자 결정으로 [나의 회사 조회](../development/figma-v01/tasks/DEV-08.md#dev-08-20261127-local-resume)는 시공능력평가액과 기업 인증 3종, [공고 상세](../development/figma-v01/tasks/DEV-14.md#dev-14-20261127-local-resume)는 현장설명일·기준일·수집일로 범위를 좁혔다. 공고 원문은 기존 링크로 제공한다. [알림 자동 갱신](../development/figma-v01/tasks/DEV-07.md#dev-07-20261127-local-resume)은 기존 신호·REST 계약으로 로컬 구현이 가능하다. 실제 서버 연결과 권한·데이터 확인은 백엔드 개발자와의 공동 QA에서 진행한다. 백엔드 작업 확인 경로와 현재 상태·다음 작업 선정 근거는 [WBS](../development/figma-v01/README.md#frontend-resume-20261127)에 둔다.

DEV-08 범위의 나의 회사 조회를 연결했다. 회사 정보 조회 권한과 소속을 확인한 뒤 업종·공종별 정확한 평가액, 실제 평가연도와 인증 3종을 읽는다. [로컬 QA](../qa/my-company.md#dev-08-local-qa)에 합성 검증 결과와 실제 통합의 재개 조건을 남겼다. [WBS](../development/figma-v01/README.md)

## 2026-11-27 KST · DEV-07 받은 알림 자동 갱신

현재 계정의 STOMP 변경 신호를 받아 기존 미확인 수와 펼친 받은 소식의 REST를 다시 조회한다. 가상 시간·전송과 Next/Chrome에서 연결 수명, 요청 합치기, 스크롤과 기존 읽음·삭제 동작을 확인했다. 개발 서버 실행 버전, 구독 등록 시점과 인증 오류 분류, 실제 NSIG 사례는 공동 QA에 남긴다. [구현 Brief](../development/figma-v01/tasks/DEV-07.md#dev-07-brief) · [로컬 QA와 실제 차단](../qa/alarms.md#dev-07-local-qa) · [WBS](../development/figma-v01/README.md)

## 2026-12-04 KST · DEV-14 공고 상세의 날짜 표시

기존 공개 상세에 현장설명일, 기본 공고의 기준일과 수집일을 연결했다. 두 시안의 위치와 날짜 정밀도를 따르고, 원천 여부와 일정의 결측은 독립으로 읽는다. 개발 서버 실행 식별자와 날짜 제공·미제공·수집 실표본은 공동 QA에서 확인한다. [구현 Brief](../development/figma-v01/tasks/DEV-14.md#dev-14-brief) · [로컬 QA](../qa/bid-detail.md#dev-14-local-qa) · [현재 상태와 다음 작업](../development/figma-v01/README.md)

## 2026-12-09 KST · 백엔드 반영 후 재개 후보

등록 공고 목록·일괄 해제, 전용 정정 이력, 프로필 사진, 공개 소식 목록의 계약을 재확인했다. 당시 작업 순서 제안과 남은 정책·검증 조건은 [재개 점검](../development/figma-v01/audits/2026-12-09-backend-readiness.md)에, 현재·다음 작업은 [WBS](../development/figma-v01/README.md)에 기록한다. 실제 인증·변경·복구 사례는 기존 공동 QA 일정에서 확인한다.

## 2026-12-09 KST · DEV-35 받은 통합 요청 검토

받은 통합 사건에서 팀원 단건·묶음 결정, 회사 정보의 네 가지 요약·일괄 결정과 최신 대표자 승인을 연결했다. 자동 검사와 실제 Next 목업·HTTP 대역 결과를 남겼으며, 실제 MERGE-05~08은 공동 QA의 합성 사건·역할별 권한·실행 식별자와 범위를 기다린다. [Brief](../development/figma-v01/tasks/DEV-35.md#dev-35-brief) · [로컬 QA](../qa/company-merge.md#dev-35-local-qa) · [현재 상태와 다음 작업](../development/figma-v01/README.md)

## 2026-12-11 KST · DEV-13 공개 정정 차수

기존 공고 상세에서 [POL-08](../development/figma-v01/tasks/POL-08.md#pol-08-contract)의 전용 조회와 같은 탭 공고 전체 이동을 연결했다. 공개 개발 API에서 단일·복수 차수와 선택·복귀를 확인했고, 실제 재현 자료가 필요한 권한과 오류 사례는 공동 QA에 남겼다. [검증 근거](../qa/bid-detail.md#dev-13-history-qa) · [현재 상태와 다음 작업](../development/figma-v01/README.md)

## 2026-12-11 KST · DEV-36 회사 통합 확정

회사 통합 검토의 저장된 팀원·자료 결정과 대표자 승인을 현재 사건의 권한과 대조해 명시적으로 확정한다. 같은 사건의 상세에서 실제 반영 인원을 확인하며 결과 미확정과 세션 오류를 별도로 다룬다. 실제 소속·수동 설정 반영과 원본 정리·감사/복구는 공동 QA의 증거를 기다린다. [검증 근거](../qa/company-merge.md#dev-36-local-qa) · [현재 상태와 다음 작업](../development/figma-v01/README.md)

## 2026-12-11 · 내 맞춤 조회·적용 범위 유지

사용자는 DEV-45의 별도 계정 필터 전체 교체를 웹 실행 범위에서 철회했다. 전체공고에서는 기존 Figma의 `내 맞춤` 버튼으로 최신 계정 필터를 조회해 목록에 적용한다. 단계와 과거 결정·검증의 추적은 [DEV-45 기록](../development/figma-v01/tasks/DEV-45.md#dev-45-retired)에 둔다. 현재·다음 작업과 상태는 [WBS](../development/figma-v01/README.md)에서 확인한다.

## 2026-12-11 KST · DEV-37 회사 통합 거절

개시된 회사 간 검토의 명시 거절과 원본 회사의 사유·이의제기 안내를 연결했다. [로컬 QA](../qa/company-merge.md#dev-37-local-qa)에서 자동 검증과 목업·HTTP 대역, 공유 환경이 필요한 실제 검증을 각각 확인할 수 있다. 현재 상태와 다음 첫 행동은 [WBS](../development/figma-v01/README.md)에 둔다.

## 2026-12-11 KST · DEV-44 가입 수기 저장 계약 대조

두 가입 경로의 개발 수기 저장 계약을 POL-21과 대조했다. 조회 성공값 보정, 금액 없이 대표면허만 저장하는 경우, 백엔드 main과 개발 명세의 차이 및 QA 재개 조건을 기록했다. 현재 작업·다음 작업·상태는 WBS가 관리한다. [계약 대조](../development/figma-v01/tasks/DEV-44.md#dev-44-contract-20261211) · [O09 사례별 근거](../qa/auth.md#dev-44-contract-qa) · [WBS](../development/figma-v01/README.md)

## 2026-12-17 KST · DEV-51 메이트 소식 공개 목록

POL-27의 공개 읽기를 `/news`와 GNB에 연결한다. 독립 news 공급원은 공개 분류·커서를 사용한다. [범위와 검증](../development/figma-v01/tasks/DEV-51.md#dev-51-brief)과 [브라우저·개발 API 읽기 근거](../qa/mate-news.md#dev-51-qa)를 참조한다. 실행 순서와 상태는 [WBS](../development/figma-v01/README.md)에서 확인한다.

## 2026-12-17 KST · DEV-52 메이트 소식 공개 상세

사용자가 승인한 우선 범위의 공개 상세와 목록의 분류·커서 복귀를 연결했다. CommonMark 본문은 원본 HTML 및 이미지 요청을 막고 이미지 설명을 표시한다. 개발 서버의 부재 사례와 남은 공개 글·장애 사례는 [QA](../qa/mate-news.md#dev-52-local-qa), 승인된 소식 이미지 표시의 선행은 [DEV-67](../development/figma-v01/tasks/DEV-67.md), 현재 순서와 상태는 [WBS](../development/figma-v01/README.md)에서 확인한다.
