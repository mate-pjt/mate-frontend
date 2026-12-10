# DEV-04 · 알림 등록 공고 전체/분류별 관리 목록

[현재 상태·우선순위는 WBS에서 확인](../README.md) · [운영 규칙](../workflow.md) · [기준선](../baseline.md)

## 작업 정의

- 유형: 개발
- 원본 항목: A01
- 선행 작업: [POL-03](POL-03.md)
- 목적/범위: 내 알림 등록 공고를 서버 기준 전체/분류·건수·정렬·페이지로 조회하고 메뉴를 연결한다.
- 제외: 다른 기능·무관한 리팩터링·의존성 추가·임의 정책 확정. 실제 API 실행/데이터 변경·외부 메시지·커밋/푸시/배포는 기존 승인 범위와 해당 작업 요구사항을 확인한다.
- 착수/재개 조건: 선행 작업의 결과와 현재 요구사항을 확인한 뒤 착수한다.
- 책임: 다음으로 선택된 작업의 실행자. 정책 승인/테스트 자원 담당자는 착수 시 근거와 함께 특정한다. 미확인 담당자를 임의 지정하지 않는다.

## 기준선과 근거

아래는 2026-10-27 보고서 관찰값이다. 현재 구현/배포는 착수 시 다시 확인한다. 코드 경로와 줄 번호는 기준선 위치이며 현재 행 번호가 달라질 수 있다.

### A01 · 내 알림 설정 공고 전체/분류별 관리 목록
- 기준선: UI **메뉴 비활성**, 동작 **미구현**, 데이터 **개별 설정만 있음**. 검증: 코드 대조.
- 남은 점: 전체 분류의 서버 정렬/페이지 계약 선행; GENERAL을 전체로 해석하면 안 됨
- Figma: [2268:85301](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2268-85301) / [2302:26429](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2302-26429)
- 소유 소스/기존 기록: [src/components/my/my-side-menu.tsx:14](../../../../src/components/my/my-side-menu.tsx)、[src/data/bid-alerts/contracts.ts:8](../../../../src/data/bid-alerts/contracts.ts)、[docs/qa/my-bid-notice-alerts.md:13](../../../../docs/qa/my-bid-notice-alerts.md)

- 이어갈 QA 기록: [my-bid-notice-alerts.md](../../../qa/my-bid-notice-alerts.md). 기존 case ID와 통과/대기/차단 기록을 보존한다.

## 완료 기준

- [x] 전체와 GENERAL의 차이·counts·페이지·빈/오류·비로그인을 확인한다.
- [x] 상세의 단건 구독 변경 후 목록/건수가 일치하는지 검증한다.
- [x] 현재 package scripts로 필요한 test/lint/build·diff-check와 Storybook 검증을 통과한다.
- [x] 로컬 브라우저의 권한·오류·조회 변경 사례를 검증했다. 실제 API 미실행과 공동 QA 조건은 [검증 증거](#dev-04-verification)에 기록했다.
- [x] Documentation Update Check와 Review Gate 근거를 [검토 기록](../reviews/DEV-04.md#dev-04-review)에 연결했다.

## 최초 후보 기록 · 2026-10-27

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

<a id="dev-04-pol-03-handoff"></a>

## 2026-12-10 KST · POL-03에서 받은 조회 기준

DEV-04의 범위는 `/my` 진입과 본인의 전체/분류별 등록 공고·건수·페이지 조회다. 첫 행동은 [POL-03 A01](POL-03.md#pol-03-contract)의 분류 생략 GET과 서버 정렬·건수 계약을 목록 프레임, 현재 비활성 메뉴와 `bidAlerts` Repository에 대조해 자체 Brief를 만드는 것이다. [MBAL-01~03](../../../qa/my-bid-notice-alerts.md#pol-03-qa)의 동률·빈 페이지·인증·상세 단건 연동 기대값과 실제 QA 조건을 확인한다. 목록 경로와 카드·회사 업데이트 배너 범위는 그때 정한다. 선택과 일괄 해제는 DEV-05의 범위다. 이번 기록은 선정과 인계 단계다. [WBS](../README.md) · [선정 이유](POL-03.md#pol-03-handoff)

<a id="dev-04-brief"></a>

## 2026-12-10 KST · 구현 Brief와 시작 체크포인트

- 개발 Task A01이다. 2026-12-10 사용자 요청에 따라 조회 화면과 검증·Git 전달을 진행한다. 선행 [POL-03](POL-03.md#pol-03-contract)은 [프런트 PR #155](https://github.com/mate-pjt/mate-frontend/pull/155)로 main에 반영됐다. 전체에서 category 생략은 백엔드 PR #149의 사용자 결정이다. 실제 업무 계정과 변경·복구는 [공동 QA 일정](../README.md#frontend-first-20261126)의 범위다.
- 원본 체크아웃은 `local/backend-readiness-20261209` / `0584faa`다. DEV-13·17·20·21·37·44·45·51, POL-03과 공통 계획·WBS·12월 9일 감사의 미커밋 12개가 있다. DEV-04 소유 변경은 없었다. `feat/dev-04-managed-bid-alerts`를 깨끗한 `a39bb5b8`에서 별도 작업트리로 시작했다.
- 본인 세션에서만 전체/네 분류를 읽고, 서버가 준 순서·건수·페이지·결측을 사용한다. 기존 상세에서 단건을 설정하거나 해제한 뒤 돌아오면 목록과 배지를 다시 읽는다. 빈 분류·초과 페이지·5xx·인증 만료·계정 교체를 구분하고 이전 페이지나 계정의 늦은 응답을 폐기한다.
- `src/app/my/bid-alerts`, `src/components/my`, `src/features/bids`에서 메뉴·목록·복귀·URL을 연결한다. `src/data/bid-alerts`에 기존 공급원의 조회 모델과 HTTP·mock을 추가한다. 카드 기본 정보는 보호 목록이 소유한다. 유형·기관·계약방법·추정가격은 기존 `bids` 서버 Repository의 공개 상세 기본 응답에서 필요한 값만 읽는다. 페이지 크기와 보조 조회 동시성을 제한한다. 보조 응답 실패에도 목록과 건수를 표시한다.
- Figma 기본 목록 2268:85301의 탭·카드·설정 이동, 변형 2302:26429의 별도 회사 업데이트 배너, 2293:85613의 미인증 상태를 대조했다. 취소는 서버의 마감 분류에 포함하고 카드에 구분한다. 회사 정보 갱신 배너는 별도 기능이고 편집·해제는 DEV-05다. 이 범위 구분과 화면 예외 승인은 별개다. 기존 카드·사이드메뉴·설정 링크·페이지 컴포넌트를 사용한다.
- 경로는 `/my/bid-alerts`, 브라우저 페이지는 1부터, API는 0부터와 기본 20개를 사용한다. 탭을 바꾸면 첫 페이지로 이동한다. Next 브라우저의 mock 및 loopback HTTP 대역 MBAL-01~03과 Node 계약 테스트, 린트, API/mock/hybrid 빌드, 문서 검사와 두 리뷰를 수행한다.
- 본문과 응답의 근거는 [백엔드 소스](https://github.com/mate-pjt/mate-backend/tree/f246c5a4610d2a7e26437e566bd7bf00787b1e6c), [테스트 배포 성공 기록](https://github.com/mate-pjt/mate-backend/actions/runs/48304415478), [게시 OpenAPI](https://api-test.mate-bid.com/v3/api-docs)다. 게시 문서 122경로의 SHA-256은 `f44db44570da8bb02fd436017a2849f626b119f690f71333a9aa975a215d506e`다. 실행 중 서버의 SHA 및 인증된 업무 응답은 미확인이다.
- 다음 행동은 보호 목록 Repository와 공개 카드 조회 경계를 추가하고, 그 위에 읽기 화면을 연결하는 것이다.

- 2026-12-10 KST / Codex. 보호 목록, 기존 상세 기본 GET의 카드 보조 조회, 메뉴·직접 진입·페이지를 연결했다. Node 계약 테스트의 기존 합성 공고 유형 기대값을 실제 fixture에 맞춰 교정한 뒤 1,448개가 통과했다. 초기 린트와 API 빌드도 통과했다. 다음 행동은 loopback HTTP 대역과 mock의 Next 브라우저 사례, hybrid 및 운영 guard 확인이다. 인증된 실제 업무 요청은 0건이다.

<a id="dev-04-verification"></a>

## 2026-12-10 KST · 검증 증거와 재개 조건

| 검증 | 결과 |
| --- | --- |
| `pnpm test` | Node 22.20.0 · 51파일, 1,448개 통과. 전체/분류·응답 형식·저장 복원·계정 수명과 공개 카드의 요청 범위를 검증했다. |
| `pnpm lint`, `pnpm build` | 린트와 API, mock, hybrid Preview 빌드 통과. hybrid는 공고별 알림만 mock을 선택했다. |
| `pnpm build-storybook`, 운영 guard | Storybook 빌드 통과. Vite chunk 크기 경고가 있었다. mock Preview 결과물을 production으로 실행하는 검사는 기동을 거절했다. |
| 실브라우저 | Next 16.2.9, Chrome의 HTTP 대역 31개·mock 10개·hybrid 5개 확인을 통과했다. 기본과 분류·페이지 URL 복원, 상세 구독 변경·재조회, 로그아웃 실패 표시와 목록 복구를 확인했다. [개별 사례와 화면](../../../qa/my-bid-notice-alerts.md#dev-04-local-qa) |
| 인증 실서버 검증 | 실행 0건, 신규 통과 0건. MBAL-01~03의 종전 결과를 보존한다. 실행 SHA 또는 digest, 격리 계정 2개·공개 공고, 단건 변경·복구 조건을 백엔드 담당 및 프런트 QA 담당이 공동 일정에서 확보한다. [재개 조건](../../../qa/my-bid-notice-alerts.md#pol-03-qa) |

- 자동 수정 1/3은 최초 Node 테스트의 합성 공고 유형 기대값을 교정했다. 브라우저 스크립트의 페이지 전환 대기와 취소 문구 선택을 교정한 뒤 전체 사례를 다시 실행했다. 합성 단건 변경은 HTTP 대역에서 원래 등록 상태로 복구했고 로컬 실행 환경에서만 사용했다.
- Documentation Update Check에서 `architecture.md`와 `data-access.md`의 경로·소유 경계, `plan.md`의 증거 진입점, QA 인덱스와 DEV-62의 과거 비활성 판정, WBS와 이번 기록을 갱신했다. 원본 A01의 매핑, 기준선, package·script, 하네스는 기존 규칙을 따른다.
- 2026-12-10 KST / Codex. 로컬 검증을 마쳤다. 다음 행동은 [검토 기록](../reviews/DEV-04.md)에 독립 검증과 ai-review 결과를 남기고 마지막 변경을 다시 확인하는 것이다.
- 2026-12-10 KST / Codex. 독립 검증의 Minor 두 항목을 반영했다. 로그아웃이 진행되는 동안 보호 목록을 가리고 메뉴를 유지해 실패 안내를 표시한다. 분류와 페이지의 공용 선언은 공개 계약에 둔다. 다음 행동은 로그아웃 오류 브라우저 사례를 포함한 검증과 두 리뷰 재실행이다.

<a id="dev-04-delivery"></a>

## Git 전달 범위

2026-12-10 요청으로 검증·리뷰를 통과한 DEV-04 커밋·push·라벨을 포함한 PR·CI 확인·조건 충족 시 main 병합과 로컬 main 동기화를 승인했다. 사용자 예외는 이번 PR에서 확인된 Chromatic 월간 한도에 적용한다. 실제 업무 API, 외부 메일·문서 처리와 운영 배포는 공동 QA와 별도 승인 범위를 따른다. [작업 브랜치 PR과 최종 head](https://github.com/mate-pjt/mate-frontend/pulls?q=is%3Apr+head%3Afeat%2Fdev-04-managed-bid-alerts)

<a id="dev-04-handoff"></a>

## 다음 작업 인계 · DEV-05

P0의 실제 QA 12개는 차단 상태이고 취합 1개는 선행을 기다린다. 선행이 충족된 P0·P1 대기 후보 중 [DEV-05](DEV-05.md)는 DEV-04에 직접 의존하는 유일한 작업이다. [WBS 선정 기준](../workflow.md#next-task-selection)

다음 대화의 첫 행동은 현재 목록에서 표시된 카드의 선택 범위와 [POL-03 A02](POL-03.md#pol-03-contract)의 선택 해제와 전체 해제 계약을 [MBAL-04~08](../../../qa/my-bid-notice-alerts.md#pol-03-qa)에 대조하는 것이다. 확인·취소, 해제 뒤 건수와 페이지 복구, 실패 뒤 최신 범위 확인을 자체 Brief에 올린다. 이번 범위는 선정과 인계다.
