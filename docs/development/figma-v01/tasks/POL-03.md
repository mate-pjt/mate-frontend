# POL-03 · 등록 공고 전체 목록·일괄 해제 계약 확정

[현재 상태·우선순위는 WBS에서 확인](../README.md) · [운영 규칙](../workflow.md) · [기준선](../baseline.md)

## 작업 정의

- 유형: 정책 결정
- 원본 항목: A01, A02
- 선행 작업: [DOC-001](DOC-001.md)
- 목적/범위: 분류 생략 전체 조회와 분류별 서버 정렬·페이지, 선택·전체 해제의 대상·저장·결과·실패 계약을 A01·A02에 적용할 기준으로 정리한다.
- 제외: 다른 기능·무관한 리팩터링·의존성 추가·임의 정책 확정. 실제 API 실행/데이터 변경·외부 메시지·커밋/푸시/배포는 기존 승인 범위와 해당 작업 요구사항을 확인한다.
- 착수/재개 조건: 전체 조회와 일괄 해제 계약을 백엔드 소스와 게시 명세에서 대조하고 A01·A02의 후속 기준을 정한다. [DEV-35 인계](DEV-35.md#dev-35-handoff)
- 책임: 다음으로 선택된 작업의 실행자. 정책 승인/테스트 자원 담당자는 착수 시 근거와 함께 특정한다. 미확인 담당자를 임의 지정하지 않는다.

## 기준선과 근거

아래는 2026-10-27 보고서 관찰값이다. 현재 구현/배포는 착수 시 다시 확인한다. 코드 경로와 줄 번호는 기준선 위치이며 현재 행 번호가 달라질 수 있다.

### A01 · 내 알림 설정 공고 전체/분류별 관리 목록
- 기준선: UI **메뉴 비활성**, 동작 **미구현**, 데이터 **개별 설정만 있음**. 검증: 코드 대조.
- 남은 점: 전체 분류의 서버 정렬/페이지 계약 선행; GENERAL을 전체로 해석하면 안 됨
- Figma: [2268:85301](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2268-85301) / [2302:26429](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2302-26429)
- 소유 소스/기존 기록: [src/components/my/my-side-menu.tsx:14](../../../../src/components/my/my-side-menu.tsx)、[src/data/bid-alerts/contracts.ts:8](../../../../src/data/bid-alerts/contracts.ts)、[docs/qa/my-bid-notice-alerts.md:13](../../../../docs/qa/my-bid-notice-alerts.md)

### A02 · 알림 등록 일괄 선택·해제·완료
- 기준선: UI **없음**, 동작 **미구현**, 데이터 **단건 해제 기반 있음**. 검증: 코드 대조.
- 남은 점: 관리 목록 편집과 복수 해제의 실패/재조회 정책 구현
- Figma: [2290:26111](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2290-26111) / [2293:24928](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2293-24928) / [2293:25410](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2293-25410) / [2293:26421](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2293-26421)
- 소유 소스/기존 기록: [src/data/bid-alerts/contracts.ts:8](../../../../src/data/bid-alerts/contracts.ts)、[src/components/my/my-side-menu.tsx:14](../../../../src/components/my/my-side-menu.tsx)

- 이어갈 QA 기록: [my-bid-notice-alerts.md](../../../qa/my-bid-notice-alerts.md). 기존 case ID와 통과/대기/차단 기록을 보존한다.

## 완료 기준

- [x] 분류 생략 GET을 전체의 공급원으로 정하고, GENERAL은 일반 분류로 유지한다.
- [x] 서버 전체 조회·total·정렬/페이지 및 해제 방식/실패 결과 계약을 확보한다.
- [x] 소스 SHA, 배포 잡, 게시 명세, 실행 식별자와 실제 업무 응답의 증거 수준을 기록한다.
- [x] 원문·소유 소스·버전과 확인할 수 있는 결정 주체·날짜·근거를 기록한다.
- [x] 기존 승인에 근거해 후속 개발·공동 QA의 수용 및 재개 조건을 정리하고 문서 검사·Review Gate를 수행한다.

<a id="pol-03-brief"></a>

## 2026-12-10 KST · Brief와 문서 설계

- 요구사항은 A01의 전체/분류별 조회·정렬·페이지·건수와 A02의 선택/전체 대상·확인·해제 결과·오류 복구를 후속 개발 기준으로 기록하는 것이다. 완료에는 계약과 기존 결정의 출처, 날짜·결정 주체, 사례별 기대값과 재개 조건, 문서 검사와 두 리뷰가 필요하다.
- DOC-001은 `9eae9c0`으로 main에 반영됐고, `269b732`의 DEV-35 인계에서 POL-03을 다음 작업으로 지정했다. 프런트에는 [비활성 메뉴](../../../../src/components/my/my-side-menu.tsx#L15)와 [상세 화면의 단건 Repository](../../../../src/data/bid-alerts/contracts.ts#L8)가 있다. [데이터 접근 규칙](../../../ai-context/data-access.md), 중앙 알림 정책, 두 백엔드 PR, 게시 명세와 Figma의 여섯 상태를 대조한다.
- POL-03 기록에 결정을 남기고, 등록 공고 QA와 인덱스에 검증 조건을, `plan.md`에 오래된 계약 대기 설명의 후속 근거를, WBS와 DEV-04·05 기록에 후속 범위와 인계를 연결한다. 메뉴·API·mock·DTO·테스트·설정은 문서의 확인 대상이다.
- 문서 링크·앵커, 79개 원본 ID와 WBS 선행 관계, 스냅샷/QA 이력·변경 범위를 검사하고 `git diff --check`와 verifier·ai-review를 실행한다. 현재 package 스크립트를 확인하고, 실행 파일이 없는 변경에는 로컬 앱 test/lint/build 및 제품 브라우저 검증을 생략한다. 공유 개발 서버의 업무 API·데이터 변경·복구, 메일/문서 처리와 운영 배포에는 별도 승인이 필요하다.
- 기존 사용자 결정은 백엔드 선택과 응답 계약까지 증명한다. 참조 웹의 선택/확인 동작은 후속 수용 근거로 연결하며 픽셀·경로·상세 문구를 결정하지 않는다. 범위가 넓은 해제는 명시적인 별도 동작과 확인을 전제로 다루며, 실계정·실행 식별 종속 검증은 공동 QA의 준비 조건이다.

## 결정 기록

| 날짜 | 질문/선택지와 추천 | 결정·근거·승인자/원문 | 영향 |
| --- | --- | --- | --- |
| 2026-10-27 | 작업 후보 분해 | 정책·API·제품 동작 신규 승인 없음 | 착수 시 Gate 수행 |
| 2026-12-10 KST | 기존 정책 결정 적용 및 참조 웹 대조 | 백엔드 PR에 기록된 결정과 참조 화면의 관찰을 구분했다. [결정 근거](#pol-03-contract) | 전체·분류 조회는 DEV-04, 선택·전체 해제는 DEV-05의 후속 범위 |

## 체크포인트 · 재개 메모

| 시각/실행자 | 환경·branch/HEAD·작업트리 | 수행/결과·근거 | 다음 행동·차단/재개 조건 |
| --- | --- | --- | --- |
| 2026-10-27 / 문서화 | feature/my-company-overview / f84af24b5f9d + 기존 미커밋 변경 | 보고서에서 작업 정의만 생성. 구현/실제 QA 미실행 | 2026-10-27 조사한 dev 소스는 필수 category 4종만 있고 ALL이 없다. 제공 소식을 받거나 후속 착수 시 최신 소스/배포 Swagger로 재확인하며, 전체 계약 확보 후 재개한다. |
| 2026-12-10 KST / Codex | `docs/pol-03-bid-alert-management-policy` / `269b732`, 시작 시 깨끗함 | 별도 작업트리를 생성했다. 원본 `local/backend-readiness-20261209`의 `0584faa` 위 미커밋 12개에는 POL-03의 12/09 조사와 여러 Task의 기록이 함께 있다. POL-03의 공개 근거는 이번 문서에서 독립적으로 재검증하고 원본 파일·인덱스는 보존한다. | 여섯 Figma 상태, 중앙 정책과 소유 소스/배포 기록/게시 명세를 연결한다. 기존 결정과 참조 동작, 공동 QA에 남길 항목을 적는다. |

## 검증·리뷰·인계 기록

| 구분 | 실행 명령/사례·환경 | 결과 | 증거/미실행 이유 |
| --- | --- | --- | --- |
| 문서 검증 | Python 3 문서 검사, `git diff --check` | PASS | 변경 문서 링크·앵커, 원본 79개, WBS 작업 114개·의존성 156개, QA 이력을 확인했다. |
| 문서 정합성 | context-audit | 범위 내 정합성 확인 | [수정 전 차이와 후속 확인](../reviews/POL-03.md#pol-03-context-audit) |
| Review Gate | 독립 verifier와 ai-review | 문서 범위 PASS | 초안에서 확인한 설명·링크의 Minor를 반영했다. [검토 기록](../reviews/POL-03.md#pol-03-review) |
| 실제·합성 검증 | 업무 API, 제품 브라우저, mock/HTTP 대역 | 미실행 | [검증 수준](#pol-03-contract)과 [실제 QA 조건](../../../qa/my-bid-notice-alerts.md#pol-03-qa) 참조. |

- 검증 도구에서 상대 링크 추출과 민감정보 탐지 패턴을 교정한 뒤 재검사했다. 제품 코드를 검증하거나 수정하는 작업은 없었다.
- Documentation Update Check와 Review Gate는 [검토 기록](../reviews/POL-03.md)에 남긴다.
- 2026-12-10 KST / Codex. 문서·리뷰 근거를 연결하고 DEV-04를 인계했다. 다음 행동은 종료 문서가 포함된 diff의 재검토와 Git 전달이다. [DEV-04 인계](#pol-03-handoff) · [Git 전달 범위](#pol-03-delivery)

## 2026-11-11 · QA-17 전수 점검 보완

- 근거: [감사 CF-22](../audits/2026-11-11.md#cf-22) · [route/API·출처 인덱스](../audits/2026-11-11.json).
- 범위/소유: 2026-11-11 Swagger의 등록 공고 목록은 category 필수 GENERAL/CORRECTED/CLOSED/RESULT_COMPLETED이며 ALL이 여전히 없다.
- 추가 완료/재개 기준: counts.total/GENERAL/프론트 합산을 전체 서버 정렬·pagination의 대체로 쓰지 않는다. DEV-04/05의 기존 계약 차단 유지.
- 이 절은 날짜별 후속 계획이다. 앞선 결정/QA/예외 이력을 대체하지 않으며 제품 구현·실제 업무 API 변경/새 통합 PASS는 없다. 상태는 WBS에서만 관리한다.

<a id="pol-03-readiness-20261209"></a>

## 2026-12-09 KST · 전체 목록·일괄 해제 계약 확인

분류를 생략하는 서버 전체 목록과 `SELECTED`·`ALL` 해제 계약을 소유 소스와 테스트 Swagger에서 확인했다. [등록 공고 조회 Controller](https://github.com/mate-pjt/mate-backend/blob/e21542753978da94c7fb0bd3ebe3f44ef1d9daa8/mate-api/src/main/java/kr/co/mate/mate_api/adapter/input/web/bidnoticealert/AccountBidNoticeAlertController.kt#L100-L124) · [백엔드 재점검](../audits/2026-12-09-backend-readiness.md#backend-20261209-reopen)

당시 재선정 계획은 A01의 전체/분류 정렬·페이지·건수와 A02의 선택 범위·전체 해제 확인·오류 후 재조회를 자체 요구사항 Gate에서 확정하는 것이었다. 목록·해제의 인증 계정과 실제 변경·복구 검증 계획은 DEV-04·05의 후속 범위로 뒀다. [검증 항목](../../../qa/my-bid-notice-alerts.md)

<a id="pol-03-contract"></a>

## 2026-12-10 KST · A01·A02 조회와 해제 기준

### 기존 결정과 적용 범위

| 날짜·결정 주체 | 확인한 결정과 근거 |
| --- | --- |
| 사용자 · 백엔드 PR에 승인 기록, 승인일 미기재 | 전체 조회에서 `category`를 생략한다. 기존 네 분류와 분류별 요청은 유지한다. PR은 2026-12-01 KST에 병합됐다. [MATEP-223](https://app.plane.so/mate-pjt/browse/MATEP-223/) · [백엔드 PR #149](https://github.com/mate-pjt/mate-backend/pull/149) |
| 2026-12-04 KST · 사용자, 백엔드 PR에 기록 | `SELECTED`는 최대 1,000개, 결과는 `releasedCount`와 `counts`로 확정했다. 화면 밖 공고까지 해제할 수 있는 `ALL`도 지원한다. [MATEP-284](https://app.plane.so/mate-pjt/browse/MATEP-284/) · [백엔드 PR #173](https://github.com/mate-pjt/mate-backend/pull/173) |
| 2026-12-10 KST · 중앙 정책 재확인 | 계정·저장 공고별로 등록을 한 건씩 관리한다. 해제 전에 전달한 이력을 보존하며, 다시 등록해도 해제 기간에 발생한 소식을 소급 발송하지 않는다. 맞춤 이메일, 전역 상세 알림과 받은 알림 이력은 별도 범위다. [중앙 알림 정책 §1~2](https://github.com/mate-pjt/mate-docs/blob/0d5f92909871b75ab8376fb24206ad286fdc4a01/docs/domain/notification/overview.md#L5-L31) · [POL-19](POL-19.md#pol-19-contract) · [POL-20](POL-20.md) |
| 2026-12-10 KST · Codex 근거 정리 | ‘전체 선택’의 체크 범위와 ‘전체 해제’ 확인은 병합된 참조 웹에서 확인했다. 이 동작과 게시 명세의 실패 복구 기준을 DEV-05 수용 조건에 연결한다. 화면 경로·세부 문구·레이아웃·시안 예외에는 새 사용자 승인이 없다. [참조 웹 PR #39](https://github.com/mate-pjt/mate-web-reference/pull/39) · [참조 웹의 대상 결정](https://github.com/mate-pjt/mate-web-reference/blob/c55149b817b870b34bf5c8bb467c241831e1aeea/src/features/bid-alerts/bid-alert-board.tsx#L137-L152) |

### A01 · 조회

- 로그인한 본인의 활성 등록 중 사용자에게 공개된 미삭제 공고만 `GET /api/v1/me/bid-notice-alerts`에서 조회한다. 전체는 쿼리의 `category`를 생략하며 응답의 페이지 `category`는 `null`이다. 각 항목의 `category`는 항상 해당 서버 분류다. `GENERAL`은 네 분류 중 하나다. 서버가 전체 목록의 정렬·페이지를 한 번에 계산한다. [조회 Controller와 응답](https://github.com/mate-pjt/mate-backend/blob/f246c5a4610d2a7e26437e566bd7bf00787b1e6c/mate-api/src/main/java/kr/co/mate/mate_api/adapter/input/web/bidnoticealert/AccountBidNoticeAlertController.kt#L89-L165) · [공고 마감 알림 Swagger](https://api-test.mate-bid.com/swagger-ui/index.html#/%EA%B3%B5%EA%B3%A0%20%EB%A7%88%EA%B0%90%20%EC%95%8C%EB%A6%BC/getPage)
- 서버에서 `registeredAt` 내림차순, 동률은 내부 `bidNoticeId` 내림차순으로 조회한다. `page`는 0부터, `size`는 기본 20·최대 100이다. 선택 분류의 `totalElements`와 `totalPages`로 페이지를 판단하고 배지는 모든 분류의 `counts`를 사용한다. 전체의 `totalElements`는 `counts.total`이다. 범위를 넘긴 페이지는 `content`만 비고 건수는 유지되므로 첫 조회의 0건과 구분한다. 같은 응답의 페이지와 건수는 공통 서버 시각과 DB 스냅샷을 쓴다. [조회와 건수](https://github.com/mate-pjt/mate-backend/blob/f246c5a4610d2a7e26437e566bd7bf00787b1e6c/mate-api/src/main/java/kr/co/mate/mate_api/adapter/out/persistence/bidnoticealert/AccountBidNoticeAlertManagedListQueryPersistenceAdapter.kt#L31-L94) · [조회 트랜잭션](https://github.com/mate-pjt/mate-backend/blob/f246c5a4610d2a7e26437e566bd7bf00787b1e6c/mate-api/src/main/java/kr/co/mate/mate_api/application/service/bidnoticealert/AccountBidNoticeAlertService.kt#L101-L132)
- 고유 저장 공고는 개찰 완료 `RESULT_COMPLETED` → 마감·취소 `CLOSED` → 정정·재입찰 `CORRECTED` → 일반 `GENERAL` 순으로 한 분류에 속한다. 카드와 요청은 저장 공고의 내부 `bidNoticeId`로 식별한다. 하나의 저장 공고에 입찰분류 행이 여러 개 있어도 등록은 한 건이다. `bidBeginAt`, `bidCloseAt`, `openAt`에는 결측이 올 수 있다. 목록의 등록 시각과 공고 상태·일시는 각각 응답 필드를 사용한다. [분류 조건](https://github.com/mate-pjt/mate-backend/blob/f246c5a4610d2a7e26437e566bd7bf00787b1e6c/mate-api/src/main/java/kr/co/mate/mate_api/adapter/out/persistence/bidnoticealert/AccountBidNoticeAlertCategoryConditionFactory.kt#L19-L41) · [공개 조건과 항목 변환](https://github.com/mate-pjt/mate-backend/blob/f246c5a4610d2a7e26437e566bd7bf00787b1e6c/mate-api/src/main/java/kr/co/mate/mate_api/adapter/out/persistence/bidnoticealert/AccountBidNoticeAlertManagedListQueryPersistenceAdapter.kt#L153-L176)

### A02 · 선택, 확인, 해제

- 체크박스의 전체 선택은 현재 조회 범위에서 불러와 표시 중인 카드에 적용한다. 개별 선택과 전체 선택의 해제 요청은 명시한 ID만 담은 `SELECTED`다. 페이지·분류·계정이 바뀐 뒤에는 이전 범위의 ID가 새 요청에 섞이지 않아야 한다. 전체 해제는 별도 확인에서 다른 분류와 아직 불러오지 않은 페이지까지 영향을 알린 뒤 명시적 확인을 받아 `{"scope":"ALL"}`을 보낸다. 시안의 ‘전체해제’ 프레임을 현재 사용자 전체에 대한 실행 승인으로 해석하지 않는다. [참조 웹 PR #39](https://github.com/mate-pjt/mate-web-reference/pull/39) · [편집 및 확인 상태](https://github.com/mate-pjt/mate-web-reference/blob/c55149b817b870b34bf5c8bb467c241831e1aeea/src/features/bid-alerts/bid-alert-board.tsx#L137-L152)
- `POST /api/v1/me/bid-notice-alert-releases`의 `SELECTED`는 `scope`와 양의 정수 `bidNoticeIds` 1~1,000개를 받는다. 상한은 중복 제거 전 배열 길이에 적용된다. 중복 ID는 한 번 처리하고, 이미 해제·미등록이거나 다른 계정에만 있는 ID는 변경 건수에서 빠진다. `ALL`은 `scope` 하나만 받는다. 본문에 분류·페이지·계정 ID를 추가할 수 없다. 미공개·삭제 공고에 남은 활성 등록도 해제 대상이므로 `releasedCount`는 화면의 표시 건수나 요청 ID 수와 다를 수 있다. [요청 검증](https://github.com/mate-pjt/mate-backend/blob/f246c5a4610d2a7e26437e566bd7bf00787b1e6c/mate-api/src/main/java/kr/co/mate/mate_api/adapter/input/web/bidnoticealert/AccountBidNoticeAlertReleaseRequest.kt#L17-L62) · [계정 범위 업데이트](https://github.com/mate-pjt/mate-backend/blob/f246c5a4610d2a7e26437e566bd7bf00787b1e6c/mate-api/src/main/java/kr/co/mate/mate_api/adapter/out/persistence/bidnoticealert/AccountBidNoticeAlertLifecyclePersistenceAdapter.kt#L90-L108)
- 서버는 활성 계정의 행을 잠그고 해당 계정의 활성 등록을 한 번에 갱신한 뒤, 같은 트랜잭션에서 건수를 계산한다. 개별 ID별 성공·실패 결과는 제공하지 않는다. `200`의 `releasedCount`는 실제 변경 수이고 `0`도 성공이다. `counts`로 배지를 맞추고 해제 대상 카드를 목록에서 제거한다. 기존 offset 페이지가 밀리거나 마지막 페이지가 비면 현재 분류를 다시 읽어 위치를 맞춘다. [해제 트랜잭션](https://github.com/mate-pjt/mate-backend/blob/f246c5a4610d2a7e26437e566bd7bf00787b1e6c/mate-api/src/main/java/kr/co/mate/mate_api/application/service/bidnoticealert/AccountBidNoticeAlertService.kt#L135-L193) · [참조 웹 목록 갱신](https://github.com/mate-pjt/mate-web-reference/blob/c55149b817b870b34bf5c8bb467c241831e1aeea/src/features/bid-alerts/bid-alert-board.tsx#L111-L125)
- 확인창 취소는 요청을 만들지 않고, 처리 동안 중복 제출을 막는다. `400 C001`은 범위·키·ID·개수를 확인한 뒤 사용자에게 수정할 수 있게 안내한다. `401`과 계정 오류는 기존 인증·계정 확인 흐름을 따른다. 전송 단절·응답 유실·처리 여부를 알 수 없는 서버 오류에는 완료를 표시하기 전에 현재 계정 목록을 재조회해 상태를 확인한다. 이미 꺼진 행은 재요청으로 다시 변경되지 않는다. 그사이 새 등록이 있을 수 있으므로 `ALL`을 다시 실행하려면 최신 목록의 범위를 안내하고 다시 확인을 받는다. [공고 마감 알림 Swagger](https://api-test.mate-bid.com/swagger-ui/index.html#/%EA%B3%B5%EA%B3%A0%20%EB%A7%88%EA%B0%90%20%EC%95%8C%EB%A6%BC/release) · [계정 수명과 공통 HTTP 규칙](../../../ai-context/data-access.md#5-http인증-계약)

### 화면 상태와 프런트 소유 경계

| 원본 | Figma 상태 | 후속 적용 |
| --- | --- | --- |
| A01 | [2268:85301](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2268-85301) 목록 · [2302:26429](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2302-26429) 최근 업데이트 변형 | 전체/분류·건수·목록은 DEV-04가 소유한다. 참조 웹에서 최근 업데이트 변형은 회사 정보 안내 배너를 포함한다. 이를 공고 등록 목록의 정렬 기준이나 등록 API 필드로 해석하지 않는다. [참조 웹 분기](https://github.com/mate-pjt/mate-web-reference/blob/c55149b817b870b34bf5c8bb467c241831e1aeea/src/features/bid-alerts/bid-alert-board.tsx#L147-L152) |
| A02 | [2290:26111](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2290-26111) 편집 · [2293:24928](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2293-24928) 전체 선택 | 표시된 범위에서 선택할 때 바뀌는 건수·체크 상태와 편집 종료 후 선택 초기화를 DEV-05에서 확인한다. |
| A02 | [2293:25410](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2293-25410) 전체 해제 확인 · [2293:26421](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2293-26421) 해제 완료 | 참조 웹은 시안 확인 프레임을 `SELECTED`로 재현한다. 화면 밖의 등록까지 해제하는 `ALL`에는 별도의 버튼과 명시적인 대상 안내를 두었다. 성공 피드백은 서버 결과에 연결한다. [참조 웹 확인](https://github.com/mate-pjt/mate-web-reference/blob/c55149b817b870b34bf5c8bb467c241831e1aeea/src/features/bid-alerts/bid-alert-board.tsx#L137-L152) · [별도 전체 해제 검증](https://github.com/mate-pjt/mate-web-reference/pull/39) |

Figma의 여섯 1920×1080 프레임의 ID와 상태 이름을 읽었다. 세부 시각, 다른 화면 폭과 상호작용은 후속 개발에서 확인한다. 현재 프런트의 [마이페이지 메뉴](../../../../src/components/my/my-side-menu.tsx#L15)는 비활성이며 [기존 단건 HTTP Repository](../../../../src/data/bid-alerts/http-repository.ts#L4)는 상세의 조회·등록·해제를 담당한다. 향후 사용자 웹은 기존 `bidAlerts` 공개 Repository와 공급원/계정 경계를 사용한다. 목록 UI 경로와 참조 화면의 배너·카드 정보 구현은 DEV-04의 자체 Brief에서 확인한다. [현재 데이터 접근 규칙](../../../ai-context/data-access.md)

### 출처와 검증 수준

| 근거 | 2026-12-10 KST 확인 범위 |
| --- | --- |
| 백엔드 소유 소스 | 조회 `53ed6518`(#149), 해제 `ffb1788d`(#173)가 백엔드 `dev`에 반영됐다. 계약은 현재 `dev` `f246c5a4610d2a7e26437e566bd7bf00787b1e6c`에서 대조했다. [백엔드 기준 SHA](https://github.com/mate-pjt/mate-backend/tree/f246c5a4610d2a7e26437e566bd7bf00787b1e6c) |
| 테스트 배포 기록 | 해당 `dev` SHA의 `verify`·`publish`와 `Deploy immutable image to test`가 성공했다. [CI #48304415478](https://github.com/mate-pjt/mate-backend/actions/runs/48304415478) |
| 게시 OpenAPI | GET 200, OpenAPI 3.1.0/v1, 122경로. SHA-256 `f44db44570da8bb02fd436017a2849f626b119f690f71333a9aa975a215d506e`. 목록의 선택 분류·기본값, 인증, 해제 요청의 두 형태와 응답을 확인했다. [테스트 OpenAPI](https://api-test.mate-bid.com/v3/api-docs) |
| 실행 중 서버의 식별자 | 현재 요청을 처리하는 프로세스 SHA 또는 이미지 digest는 미확인이다. 공동 QA에서 백엔드 담당자가 대상 인스턴스를 대조한다. |
| 실제 응답·화면 | 이번 작업의 인증된 업무 GET/POST, 저장·복구, 앱 실행 및 브라우저·mock·HTTP 대역 실행은 0건이다. 백엔드/참조 웹 PR의 격리 합성 검증은 해당 PR 시점의 별도 증거다. [등록 공고 QA](../../../qa/my-bid-notice-alerts.md#pol-03-qa) |

- 2026-12-10 KST / Codex. 소스·배포 기록·게시 명세·참조 UI의 선택 범위를 확인했다. 다음은 QA 준비 조건, 후속 기록, WBS와 `plan.md`를 동기화하고 링크·ID·변경 범위 검사를 하는 것이다.

<a id="pol-03-handoff"></a>

## 다음 작업 인계 · DEV-04

P0의 공동 QA 자원과 QA-16의 선행 통과 조건에 새 완료 근거가 없다. POL-03을 마치면 직접 선행이 충족되는 P1 [DEV-04](DEV-04.md#dev-04-pol-03-handoff)가 우선이다. 다음 대화에서 목록 Figma·`/my`의 비활성 메뉴·`bidAlerts` Repository·분류 생략 GET을 대조하고, 서버 정렬·건수·페이지와 MBAL-01~03 기준으로 조회 전용 Brief를 작성한다. DEV-05는 DEV-04가 완료된 뒤 자체 요구사항 Gate를 거친다. 두 작업의 실행은 각각 해당 대화에서 시작한다. [선정 기준](../workflow.md#next-task-selection)

<a id="pol-03-delivery"></a>

## Git 전달

사용자가 2026-12-10에 이번 POL-03의 검증·리뷰·커밋·push·PR·CI 확인·조건 충족 시 병합과 로컬 main 동기화를 승인했다. 이번 PR에 한해 Chromatic의 월간 한도 문제가 확인될 때만 사용자가 허용한 예외를 적용하며 저장소의 병합 조건을 따른다. 백엔드 PR에 기록된 기존 계약 결정과 실제 QA의 승인 범위는 별도 근거를 따른다.

[작업 브랜치의 PR](https://github.com/mate-pjt/mate-frontend/pulls?q=is%3Apr+head%3Adocs%2Fpol-03-bid-alert-management-policy)의 최종 head에서 CI와 병합 결과를 확인한다. 기존 체크아웃의 조사 변경은 로컬 브랜치에 보존하고 로컬 main은 이를 체크아웃한 작업트리에서 원격 main으로 fast-forward한다.
