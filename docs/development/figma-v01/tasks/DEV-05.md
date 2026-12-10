# DEV-05 · 등록 공고 선택·일괄 알림 해제

[현재 상태·우선순위는 WBS에서 확인](../README.md) · [운영 규칙](../workflow.md) · [기준선](../baseline.md)

## 작업 정의

- 유형: 개발
- 원본 항목: A02
- 선행 작업: [DEV-04](DEV-04.md)
- 목적/범위: 선택과 복수 해제·완료 피드백을 확정된 서버 계약에 연결한다.
- 제외: 다른 기능·무관한 리팩터링·의존성 추가·임의 정책 확정. 실제 API 실행/데이터 변경·외부 메시지·커밋/푸시/배포는 기존 승인 범위와 해당 작업 요구사항을 확인한다.
- 착수/재개 조건: 선행 작업의 결과와 현재 요구사항을 확인한 뒤 착수한다.
- 책임: 다음으로 선택된 작업의 실행자. 정책 승인/테스트 자원 담당자는 착수 시 근거와 함께 특정한다. 미확인 담당자를 임의 지정하지 않는다.

## 기준선과 근거

아래는 2026-10-27 보고서 관찰값이다. 현재 구현/배포는 착수 시 다시 확인한다. 코드 경로와 줄 번호는 기준선 위치이며 현재 행 번호가 달라질 수 있다.

### A02 · 알림 등록 일괄 선택·해제·완료
- 기준선: UI **없음**, 동작 **미구현**, 데이터 **단건 해제 기반 있음**. 검증: 코드 대조.
- 남은 점: 관리 목록 편집과 복수 해제의 실패/재조회 정책 구현
- Figma: [2290:26111](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2290-26111) / [2293:24928](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2293-24928) / [2293:25410](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2293-25410) / [2293:26421](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2293-26421)
- 소유 소스/기존 기록: [src/data/bid-alerts/contracts.ts:8](../../../../src/data/bid-alerts/contracts.ts)、[src/components/my/my-side-menu.tsx:14](../../../../src/components/my/my-side-menu.tsx)

- 이어갈 QA 기록: [my-bid-notice-alerts.md](../../../qa/my-bid-notice-alerts.md). 기존 case ID와 통과/대기/차단 기록을 보존한다.

## 완료 기준

- [x] 페이지·분류 이동 시 선택 의미, 중복 실행, 확인·취소를 로컬 브라우저에서 검증한다.
- [x] 이미 해제된 ID가 섞였을 때 서버의 실제 변경 수, 권한·만료, 불확실한 응답의 재조회와 건수 일관성을 확인한다. 서버의 항목별 결과는 제공되지 않는다.
- [x] 현재 package scripts의 test·lint·구성별 build·Storybook과 diff-check를 통과한다.
- [x] 요구사항 Gate의 로컬 브라우저·권한·오류 사례를 검증하고, 인증 실서버의 미실행과 공동 QA 조건을 기록한다.
- [x] Documentation Update Check 및 독립 verifier·ai-review를 통과한다.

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

## 2026-12-10 KST · POL-03의 해제 기준과 착수 조건

DEV-04로 연결한 목록을 선행으로 둔다. 표시 카드의 선택 범위·확인·취소, 단일 `SELECTED`와 별도 확인을 받는 `ALL`, 계정 경계·실제 변경 수·배지를 [POL-03 A02](POL-03.md#pol-03-contract)에 맞춰 검증한다. 응답은 항목별 실패 배열이 없는 일괄 결과다. 처리 여부를 모를 때는 같은 계정의 목록부터 재조회한다. [MBAL-04~08](../../../qa/my-bid-notice-alerts.md#pol-03-qa)의 실제 실행은 대상 빌드·합성 계정·변경과 복구 범위를 합의한 뒤 진행한다. 이번에는 후속 기준만 연결했다. [WBS](../README.md)

<a id="dev-05-brief"></a>

## 2026-12-10 KST · 구현 Brief와 시작 체크포인트

- 개발 Task A02다. 선행 [POL-03](POL-03.md#pol-03-contract)과 [DEV-04](DEV-04.md#dev-04-verification)는 각각 PR #155, #156으로 main에 병합됐다. 선택 최대 1,000개, 실제 변경 수와 전체 배지, 별도 `ALL`은 12월 4일 사용자 결정과 [백엔드 PR #173](https://github.com/mate-pjt/mate-backend/pull/173)을 따른다. 12월 10일 사용자 요청은 DEV-05 개발·로컬 검증·Git 전달과 이 PR의 Chromatic 월간 한도 예외를 승인한다. 실제 변경과 복구는 [공동 QA 일정](../README.md#frontend-first-20261126)을 따른다.
- 원본은 `local/backend-readiness-20261209` `0584faa`이며 조사·WBS 문서 12개가 미커밋이다. DEV-05 소유 변경은 없었다. 로컬과 원격 main이 일치하는 `263e7ff5d43d`에서 격리 브랜치 `feat/dev-05-bid-alert-release`를 시작했다.
- 편집에서는 현재 페이지에 표시된 공고만 선택한다. 개별·전체 선택은 `SELECTED`를 사용하고, 별도 전체 해제는 화면 밖과 다른 분류의 등록까지 알리고 `ALL`을 확인받는다. 취소·편집 종료, 분류·페이지·계정 이동, 중복 제출을 검증한다. 성공은 서버의 실제 변경 수와 배지를 사용한다. 계정 권한과 만료를 처리하고, 처리 여부를 모를 때는 현재 목록을 다시 읽는다. 성공 이후의 재조회 실패에서는 조회만 다시 할 수 있다.
- 기존 `src/data/bid-alerts` 계약·HTTP·mock·공개 client와 `src/components/my/my-bid-alerts-client.tsx`를 확장한다. 카드의 원형 체크박스, 공용 팝업과 토스트, 알림 해제 아이콘을 재사용한다. 기존 상세의 단건 설정, 받은 알림·맞춤 이메일, 목록 분류 정책, 라이브러리와 환경 설정은 범위 밖이다. Figma 네 프레임의 편집·전체 선택·확인·완료를 대조했으며 별도 `ALL` 확인은 POL-03의 정책 요구다. 별도 화면 예외 승인 기록은 없다.
- 12월 10일 재확인한 백엔드 `dev`는 `f246c5a4610d2a7e26437e566bd7bf00787b1e6c`다. [테스트 배포 기록](https://github.com/mate-pjt/mate-backend/actions/runs/48304415478)은 성공이며, [게시 OpenAPI](https://api-test.mate-bid.com/v3/api-docs) 122개 경로의 SHA-256은 `f44db44570da8bb02fd436017a2849f626b119f690f71333a9aa975a215d506e`다. 실행 중 프로세스 SHA·인증 업무 응답은 미확인이다.
- Node 22.20.0의 `pnpm test`, `pnpm lint`, API/mock/hybrid `pnpm build`, `pnpm build-storybook`, `git diff --check`를 실행한다. 기존 Next 목록·상세 경로와 loopback HTTP 대역 및 mock 브라우저를 사용해 [MBAL-04~08](../../../qa/my-bid-notice-alerts.md#pol-03-qa)을 확인한다. 실제 QA는 실행 식별자·합성 계정·변경과 복구 승인 확보 뒤 진행한다.
- 첫 행동은 보호 명령의 입력·응답, mock 단건과 일괄 상태를 연결하는 것이다. 다음으로 표시 카드 선택과 확인·재조회·피드백을 묶는다. 현재 범위의 정책과 검증 방법에 착수를 막는 미결 사항은 없다.

- 2026-12-10 KST / Codex. 선택·전체 명령, 편집과 확인, 배지·목록 재조회와 계정 범위를 연결했다. 첫 자동 검증은 Node 22.20.0의 52파일·1,472개, 린트, API Preview와 Storybook 빌드를 통과했다. 다음 행동은 로컬 Next의 HTTP 대역과 mock·hybrid 브라우저에서 요청과 사용자 상태를 대조하는 것이다.

<a id="dev-05-verification"></a>

## 2026-12-10 KST · 검증 증거와 재개 조건

| 검증 | 결과 |
| --- | --- |
| `pnpm test` | 52파일·1,472개 통과. DEV-05의 새 24개가 요청 형식·응답 검증, 계정·취소, 단건/일괄 저장·경쟁을 확인했다. |
| `pnpm lint`, `pnpm build` | 린트와 API, mock, hybrid Preview 빌드 통과. hybrid는 공고 알림 공급원만 mock을 선택했다. |
| `pnpm build-storybook`, 운영 guard | Storybook 빌드 통과. Vite 번들 크기 경고를 확인했다. mock Preview 결과물의 production 실행은 시작 검사가 거절했다. |
| Chrome·Aside | 실제 Next에서 Chrome의 HTTP 대역 37개·전체 mock 8개·hybrid 5개 확인 통과. Aside에서 별도로 편집·전체 확인·유지하기를 확인했다. [사례, Figma 대조와 캡처](../../../qa/my-bid-notice-alerts.md#dev-05-local-qa) |
| 인증된 실서버 | 0실행·0신규 통과. 백엔드 담당의 실행 SHA·프런트 빌드와 합성 두 계정, 전체 해제 범위·복구 담당·잔존 허용을 확인한 뒤 MBAL-04~08을 사례별로 실행한다. [공동 QA 조건](../../../qa/my-bid-notice-alerts.md#pol-03-qa) |

- 로컬 브라우저 첫 시도에서 합성 지연 단위를 초로 교정했고, 두 번째 시도에서 토스트의 전환 중 DOM 대신 실제 표시 속성을 판정하도록 교정했다. 교정 뒤 해당 브라우저 시나리오 전체를 다시 실행했다.
- 코드 자체 검토에서 주소 뒤의 `page=1`이 빠져도 같은 조회 범위에 대한 응답을 적용하도록 수정했다. 이 경우를 Chrome에 추가하고 테스트·린트·3개 빌드·Storybook·브라우저 전체를 다시 통과했다.
- 첫 독립 검토에서 늦은 마지막 페이지 재조회가 수동 분류 이동을 덮을 수 있는 Major 한 건을 찾았다. 탭과 메뉴 탐색 및 뒤로 가기가 시작되면 이전 자동 페이지 보정을 취소하도록 수정했다. 린트가 상위에서 전달된 ref의 직접 변경을 거절해 보정 상태를 화면 내부에 두고 메뉴의 탐색 식별만 읽도록 교정했다. 코드 검증 자동 수정은 2/3회다. 지연된 재조회 중 분류 변경·뒤로 가기·사이드메뉴 이동 사례를 추가하고 전체 로컬 검증을 다시 통과했다.
- Documentation Update Check는 `architecture.md`, `data-access.md`, `plan.md`, WBS, 작업 기록, QA 인덱스·사례·캡처를 갱신한다. 원본 A02의 coverage·기준선과 기존 QA 판정, package·scripts와 하네스, 공통 재발 방지 규칙을 보존한다. [문서 점검과 Review Gate](../reviews/DEV-05.md)

<a id="dev-05-delivery"></a>

## Git 전달

12월 10일 사용자 요청에서 DEV-05의 커밋·push·PR·CI 확인, 조건 충족 시 main 병합 및 로컬 main 동기화를 승인했다. Chromatic 월간 한도에 의한 실패만 이번 PR의 예외다. 다른 오류나 보호 규칙은 정상 조건을 따른다. [작업 브랜치 PR](https://github.com/mate-pjt/mate-frontend/pulls?q=is%3Apr+head%3Afeat%2Fdev-05-bid-alert-release)에서 최종 CI와 병합 이력을 확인한다.

<a id="dev-05-handoff"></a>

## 다음 작업 인계 · DEV-13

P0의 공동 QA와 QA-16 취합 선행, P1의 DEV-06 재개 조건 및 DEV-58 보류에 새 해소 근거가 없다. P2에서 [POL-08](POL-08.md#pol-08-contract)이 완료됐고 전용 공개 API가 게시된 [DEV-13](DEV-13.md#dev-13-pol-08-handoff)을 다음으로 선정한다. 12월 10일에 [백엔드 PR #165](https://github.com/mate-pjt/mate-backend/pull/165)의 병합 커밋 `4c171748`이 현재 `dev`의 조상임을 확인했고, [게시 OpenAPI](https://api-test.mate-bid.com/v3/api-docs)의 `GET /api/v1/bid-notices/{bidNoticeId}/correction-rounds`를 확인했다. 이 근거는 DEV-13 착수 조건을 재검토할 근거이며 실행 서버 대응·복수 차수 표본·실제 통과는 자체 Gate에 남는다.

다음 첫 행동은 [POL-08의 HIST-01~12](POL-08.md#pol-08-dev13-gate)를 읽고, 동일 공고번호의 현재·이전 차수, 내부 상세 ID로 이동, 부재와 오류, 뒤로 가기를 게시 계약과 대조해 DEV-13의 Brief를 만드는 것이다. 이번 작업은 인계에서 마친다. [WBS 선정 기준](../workflow.md#next-task-selection)
