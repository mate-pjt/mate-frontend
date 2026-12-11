# DEV-13 · 상세 정정 이력 팝업·선택 연결

[현재 상태·우선순위는 WBS에서 확인](../README.md) · [운영 규칙](../workflow.md) · [기준선](../baseline.md)

## 작업 정의

- 유형: 개발
- 원본 항목: D06, C02
- 선행 작업: [POL-08](POL-08.md)
- 목적/범위: 기존 공용 팝업을 실제 이력 목록과 선택 결과에 연결한다.
- 제외: 다른 기능·무관한 리팩터링·의존성 추가·임의 정책 확정. 실제 API 실행/데이터 변경·외부 메시지·커밋/푸시/배포는 기존 승인 범위와 해당 작업 요구사항을 확인한다.
- 착수/재개 조건: 선행 작업의 결과와 현재 요구사항을 확인한 뒤 착수한다.
- 책임: 다음으로 선택된 작업의 실행자. 정책 승인/테스트 자원 담당자는 착수 시 근거와 함께 특정한다. 미확인 담당자를 임의 지정하지 않는다.

## 기준선과 근거

아래는 2026-10-27 보고서 관찰값이다. 현재 구현/배포는 착수 시 다시 확인한다. 코드 경로와 줄 번호는 기준선 위치이며 현재 행 번호가 달라질 수 있다.

### D06 · 이전 공고·정정 이력 목록/선택
- 기준선: UI **공용 팝업만**, 동작 **실제 상세 미연결**, 데이터 **과거 이력 계약 미연결**. 검증: 코드 대조.
- 남은 점: CorrectionPopup을 실제 정정 이력 데이터와 상세 상태에 연결
- Figma: [2208:20632](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2208-20632) / [2210:18395](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2210-18395) / [2210:18751](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2210-18751)
- 소유 소스/기존 기록: [src/components/ui/popup/popup.tsx:353](../../../../src/components/ui/popup/popup.tsx)、[src/components/bids/bid-detail-content.tsx:89](../../../../src/components/bids/bid-detail-content.tsx)、[docs/qa/bid-detail.md:73](../../../../docs/qa/bid-detail.md)

### C02 · 정정·비밀번호·탈퇴·업로드 공용 팝업
- 기준선: UI **컴포넌트 구현**, 동작 **일부 Storybook 전용**, 데이터 **업무 API 없음**. 검증: 코드 대조.
- 남은 점: 컴포넌트 존재를 제품 기능 완료로 세지 말 것. 실제 도메인 연결 필요
- Figma: [2210:17840](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2210-17840) / [2303:89402](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2303-89402) / [2303:90900](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2303-90900) / [2264:95335](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2264-95335)
- 소유 소스/기존 기록: [src/components/ui/popup/index.ts:1](../../../../src/components/ui/popup/index.ts)、[src/components/ui/popup/popup.stories.tsx:50](../../../../src/components/ui/popup/popup.stories.tsx)、[src/components/ui/popup/popup.tsx:353](../../../../src/components/ui/popup/popup.tsx)

- 이어갈 QA 기록: [bid-detail.md](../../../qa/bid-detail.md). 기존 case ID와 통과/대기/차단 기록을 보존한다.

## 완료 기준

- [x] 정정 없음/복수/이력 미수집·선택/닫기·조회 실패를 검증한다
- [x] 이전 공고 선택 후 URL/분류/회차와 현재 상세 복귀를 확인한다
- [x] 현재 package scripts로 필요한 test/lint/build·diff-check와 영향 시 Storybook 검증을 통과한다.
- [x] 요구사항 Gate에서 정한 실제 API/브라우저·권한·오류 사례와 필요한 QA case를 검증한다. 외부 조건으로 못 하면 차단/미실행과 이미 승인된 예외를 기록하며 전체 기능 통합 PASS로 표시하지 않는다.
- [x] Documentation Update Check 및 verifier/ai-review를 통과한다. 구현만 마친 상태는 완료가 아니다.

## 착수 전 Implementation Brief / 설계 Gate

아래는 2026-10-27 후보 생성 당시의 기록이다. 실제 시작 기준과 승인 범위는 [2026-12-11 Brief](#dev-13-brief), 실행 결과는 [검증](#dev-13-verification)을 따른다.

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

<a id="dev-13-pol-08-handoff"></a>

## 2026-11-13 · POL-08 정책 수령/재개 조건

- [POL-08 v1](POL-08.md#pol-08-contract)은 현재 정정 사실(D05)과 동일 공고번호의 수집 차수 조회(D06)를 구분한다. 다른 번호의 재공고 연결, 개찰 회차, 같은 차수의 과거 수정 시점 복원은 제외한다. 선택한 실제 ID의 공고 전체로 같은 탭 이동하고 분류/개찰회차/품목/참가업체 page를 자동 승계하지 않으며, 뒤로 가기로 원래 상세 URL에 복귀한다.
- 사용자 최종 원문: **‘전용 백엔드 계약을 먼저 마련한 뒤 이걸 구현하는걸로 하자. 백엔드 개발자한테 이 이전 차수 조회 API에 대한 요청을 보냈어.’** 결정일2026-11-13 KST. 요청 발송은 사용자 보고이며 backend 접수/납기·구현·OpenAPI/배포/실행 대응은 미확인이다. 현재 상태는 WBS만 관리한다.
- [추가 조사](POL-08.md#pol-08-investigation)에서 기존 no-view 목록 API로 공개 수집 차수를 검색할 경로는 확인했다. 이 가능성을 숨기거나 ‘API가 전혀 없어 구현 불가’로 기록하지 않는다. 사용자는 전용 계약 선행을 택했으므로 기존 목록 조합·공용 기본 예시·목록 실패 fallback을 제품 대안으로 사용하지 않는다.
- 재개 첫 행동: 최신 main/작업트리와 [전용 계약 수락 표](POL-08.md#pol-08-backend-request)를 읽고 실제 source commit·path/query/schema/version·배포/실행 대응 및 기준/대상 포함 관계·정렬/페이지·부재/누락/오류·공개 경계를 대조한다. 합성 복수 차수/간격/분류 차이·마감/취소·미공개/삭제·오류 fixture와 사용/재현·해제/잔존·복구 범위를 확보한 뒤 자체 Brief부터 제시한다.
- 구현 시 기존 bids 공개 Repository/server·DTO/mapper 경계를 지킨다. 현재 내부 BidDetail에는 원본 번호/차수 별도 값이 없으므로 raw sourceKey를 보존하는 최소 확장이 필요하다. 표시용 `noticeNumber`를 split해서 번호/차수를 역산하지 않는다. 같은 차수의 현재 저장본과 과거 시점 snapshot, 차수와 정정 횟수/최초/최신을 혼동하지 않는다.
- 완료 기준의 구체 사례는 [HIST-01~12](POL-08.md#pol-08-dev13-gate)와 [기존 QA 후속 기준](../../../qa/bid-detail.md#pol-08-followup)에 연결한다. 실제 새 계약의 정상/빈/누락/오류·페이지·ID/원본키/분류·선택/닫기·하드 리로드/뒤로 가기·접근 불가·키보드/모바일을 검증하고 현재 scripts의 자동/실제 Next/브라우저·두 리뷰를 수행한다. mock/HTTP 대역/실제 API 결과는 별도다.
- 이 추가 기록은 정책/재개 기준 인계다. DEV-13 설계·계약 구현·제품/실제 복수 차수 QA·DEV-13 Git 전달은 시작하지 않았다. 전용 계약 전에 로컬 구현부터 시작할 예외도 없으며 기존 QA-03의1통과8차단·DETAIL-04/타 Task의 차단·승인 예외를 보존한다.

<a id="dev-13-readiness-20261209"></a>

## 2026-12-09 KST · 이전 정정 차수 API 확인

전용 `correction-rounds` 공개 GET을 확인했다. 현재 차수를 포함해 최신순으로 제공하며 선택할 상세의 내부 ID와 차수 문자열을 반환한다. 개발 서버에서 두 공개 공고의 단일 차수 응답을 확인했다. [PR #165](https://github.com/mate-pjt/mate-backend/pull/165) · [백엔드 재점검](../audits/2026-12-09-backend-readiness.md#backend-20261209-reopen)

재선정 시 기존 상세의 내부 ID로 차수 목록을 읽고 응답 ID로 이동하는 흐름을 검토한다. 복수 차수·간격·시각 결측, 현재 차수 표시, 대상 상세 이동과 뒤로 가기를 [HIST-01~12](POL-08.md#pol-08-dev13-gate)와 대조해 자체 Brief에 기록한다.

<a id="dev-13-brief"></a>

## 2026-12-11 KST · Implementation Brief와 설계

- 개발 Task DEV-13의 D06와 C02 중 공고 정정 이력을 연결한다. 사용자의 11월 13일 [POL-08 Q1~Q3](POL-08.md#pol-08-contract)에 따라 전용 공개 조회, 동일 원본 번호의 수집 차수, 같은 탭의 공고 전체 이동, 뒤로 가기 복귀를 적용한다. 이번 사용자는 DEV-13의 구현·검증·리뷰와 Git 전달을 승인했고 Chromatic 월간 한도에 따른 문제를 병합 예외로 승인했다. 11월 26일 [프론트 우선·공동 QA 결정](../README.md#frontend-first-20261126)은 공유 개발 서버의 재현 자원이 필요한 확인에 적용한다.
- 성공 기준은 현재 행·원본 문자열·서버 순서 보존, 단일·복수·표시할 자료 없음·실패의 구분, 확인 전 URL 유지, 다른 차수의 실제 ID로 공고 전체 이동, 직접 주소·새로고침·뒤로 가기, 상세 본문 유지 및 키보드·작은 화면이다. [HIST-01~12](POL-08.md#pol-08-dev13-gate)를 기준으로 검증한다.
- 제외 범위는 D05 현재 정정·취소·재입찰 사실의 변경, 동일 차수의 과거 시점이나 다른 번호 재공고 연결, 개찰 회차 기능 수정, 다른 공용 팝업, 운영·배포·업무 데이터 변경이다.
- 백엔드의 [소유 PR #165](https://github.com/mate-pjt/mate-backend/pull/165)는 `4c1717486e5d4a945bf1700249b44c0c42ce612a`로 dev에 반영됐다. 최신 dev `f246c5a4610d2a7e26437e566bd7bf00787b1e6c`에서 controller/응답/service/공개 조건을 읽었다. [Actions #48304415478](https://github.com/mate-pjt/mate-backend/actions/runs/48304415478)의 테스트 배포 단계가 성공했다. 실행 중 SHA는 미확인이다. [개발 OpenAPI](https://api-test.mate-bid.com/v3/api-docs) 3.1.0/v1의 지문은 `f44db44570da8bb02fd436017a2849f626b119f690f71333a9aa975a215d506e`다.
- 공개 `GET /api/v1/bid-notices/{bidNoticeId}/correction-rounds`는 query·페이지 없이 `data.items`를 최신순으로 돌려준다. 현재 행은 열린 상세 ID를 나타낸다. 공개·미삭제만 조회하며 기준 공고가 없거나 비공개·삭제면 `404/C003`이다. 공개 GET에서 단일 차수 2건, 차수가 `002`와 `000`인 복수 1건, 없는 기준 공고의 `404/C003`을 확인했다. 이유가 없는 미수집과 공개 제한, 전체 정정 수는 공개 응답으로 판정할 수 없다.
- 확인한 소스는 `src/app/bids/[bidId]/page.tsx`의 공개 상세, `src/app/bids/page.tsx`의 조회용 Server Function, `src/data/bids`의 공개 server/Repository/DTO, `BidDetailContent`, `CorrectionPopup`, 상세 알림의 native dialog, `bidDetailHref`다. 상세 타입·wire mapper·HTTP/mock 포트와 시험용 mock 설정을 먼저 수정한다. 다음으로 상세 페이지/본문·새 정정 이력 컴포넌트와 공용 팝업·Correction story를 연결한다. 마지막으로 계약 테스트와 QA·WBS·이 기록·리뷰 및 영향 있는 AI Context를 갱신한다.
- [팝업이 열린 상세](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2208-20632)의 [팝업 인스턴스](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3738-153523)에서 단일 선택·닫기·확인과 날짜 배열을 확인했다. [이전 차수 화면](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2210-18751)은 열람 중인 차수 안내의 근거다. `2210:18395`의 현재 node 조회는 실패했고 현행 인스턴스로 범위를 좁혔다. 차수·공개 차수 개수·변경일 또는 공고일 표기는 실제 응답에 따른다. 정책과 시안의 정보 표현 차이를 기록하며 상세 전체의 시각 예외 승인은 확인되지 않았다.
- 구현 선택은 서버에서 상세 본문과 분리한 이력 조회, 오류의 명시 재시도, 현재 상세의 raw source key 대조, 보이는 공고 번호 및 차수 원문 보존, 포커스 복귀가 있는 native dialog다. 목록 정렬이나 다른 공개 목록을 결합할 필요가 없다. 화면 이동과 늦은 재시도 응답은 서로의 선택에 영향을 주지 않도록 분리한다.
- 자동 검증은 Node 22.20.0의 `pnpm test`, `pnpm lint`, API/mock/hybrid `pnpm build`, `pnpm build-storybook`, `git diff --check`다. 실제 Next와 브라우저에서 로컬 mock·HTTP 대역·공개 개발 GET을 나눠 확인한다. 공개 읽기에는 계정이나 변경·복구가 필요 없다. 공유 서버의 비공개·삭제 및 강제 서버 오류 재현은 백엔드 담당 역할의 승인된 합성 자원이 필요하다.
- 시작 체크포인트는 `feat/dev-13-bid-correction-history` / `f383f020d0a1f393c52990e324f7a2809a14be32` 전용 워크트리다. 시작 시 main과 origin/main은 일치했고 미커밋 변경 0건, 기존 DEV-13 브랜치 0개였다. POL-08의 `ecf9116`과 DEV-05의 #157 병합이 main에 있다. 다음 행동은 위 계약을 상세 모델·Repository에 연결하고 정상/오류 사례를 검증하는 것이다.

## 2026-12-11 KST · 구현과 첫 브라우저 확인

- 전용 HTTP/불변 mock과 원본 키 검증, 독립 스트리밍·재시도, native dialog를 연결했다. 자동 테스트 53파일 1,497건과 lint, 세 공급원 build, Storybook build를 통과했다.
- HTTP 대역에서 분류·개찰·목록 페이지가 있는 상세의 팝업과 선행 0·날짜의 구별, 방향키 선택·ESC 닫기와 포커스 복귀, 대상 분류 7·8과 query 없는 URL을 확인했다. 대상에서 새로고침하고 뒤로 가면 원래 주소는 돌아왔으나 이전 상세의 본문이 남았고 새 GET이 없었다.
- 수정 1/3. 확인 시 같은 탭에서 문서를 열도록 바꾸고 브라우저가 복귀 문서를 캐시에서 복원한 경우에만 다시 조회한다. 라디오에 명시적인 차수·열람 상태·날짜 이름을 적용했다. 다음은 새로고침 포함 복귀·기본/빈/오류·모바일과 공개 개발 표본 브라우저 검증이다.

<a id="dev-13-verification"></a>

## 2026-12-11 KST · 검증과 문서 갱신

- Node 22.20.0·pnpm 11.3.0에서 `pnpm test` 53파일 1,497개(정정 차수 신규 25개), `pnpm lint`, API/mock/hybrid의 `pnpm build`, `pnpm build-storybook` 통과. mock을 포함한 Preview 결과물은 운영 모드로 시작할 때 실행 거부를 확인했다. Storybook의 확장자와 Vite 번들 크기 경고는 기존 설정에서 발생했다.
- HTTP 대역, 전체 mock의 브라우저 결과는 [HIST-01~12](../../../qa/bid-detail.md#dev-13-history-qa)에 기록했다. 공개 개발 API를 연결한 비로그인 브라우저에서 복수·단일 차수, 이전 차수 선택, 직접 주소·새로고침·뒤로 가기를 확인했다. 차수 GET 5건 200과 부재 상세 1건 404를 같은 실행의 요청으로 확인했다. 실제 비공개 자료·삭제 및 500 강제 재현과 실행 SHA는 별도 확인이 필요하다.
- Documentation Update Check에서 아키텍처·데이터 접근·plan·복귀 실패 예방 기록, 상세 QA·WBS·이 작업 기록을 갱신했다. package와 scripts, 하네스 및 공통 정책에는 변경이 없다. 기준선 79개와 D06/C02의 작업 연결은 그대로 사용한다. QA-03·다른 Task의 판정과 승인 범위는 당시 기록을 따른다.
- 읽기 전용 verifier와 ai-review는 PASS다. 최초 verifier의 Minor 문구 1건을 QA에 반영했다. 마무리 기록과 인계는 별도 문서 검증·재검토 대상이다. [검토 기록](../reviews/DEV-13.md#dev-13-review)

<a id="dev-13-delivery"></a>

## 2026-12-11 KST · Git 전달 기준

이번 사용자가 승인한 범위는 DEV-13의 검증·리뷰 뒤 목적별 커밋·브랜치 push·PR·최종 head CI 확인·정상 main 병합·로컬 main fast-forward다. 이 작업의 Chromatic 월간 한도 문제에는 승인 예외를 적용한다. 공유 테스트 서버의 실제 쓰기와 운영 작업은 별도의 승인 범위다.

전달 대상은 `feat/dev-13-bid-correction-history`의 기능·계약 테스트·문서 커밋이다. PR은 `type: feature`로 등록한다. 실제 최종 head의 원격 검사·리뷰 조건과 Git 전달·main SHA는 PR과 실행 영수증에 기록한다.

<a id="dev-13-handoff"></a>

## 2026-12-11 KST · 다음 Task 인계

- **DEV-21 · 회사 프로필 이미지 변경**을 한 건 선정한다. P0 실제 통합 QA와 결과 취합은 공동 일정 및 선행을 기다린다. P1의 DEV-06은 기존 재개 조건이 남는다. P2의 DEV-17·20은 각 계약을 기다리고 DEV-18·19는 그 선행이 남는다. DEV-21은 이 표 순서에서 POL-12와 DEV-08이 완료되고 이미지 조회·업로드·교체 계약의 게시가 확인된 첫 후보이다. [WBS](../README.md) · [게시 근거](DEV-21.md#dev-21-readiness-20261209)
- 다음 첫 행동은 POL-12 D2, 현재 회사 조회와 이미지 업로드·교체 계약, JPG/PNG·정확한 바이트 한도와 편집 권한을 대조하는 것이다. 기존 이미지 표시·실패/재시도·삭제 범위와 실제 QA의 승인 조건을 DEV-21의 요구사항 Gate에서 확정한다. 이번에는 인계까지 기록했다. [DEV-21 인계](DEV-21.md#dev-21-dev-13-handoff)
