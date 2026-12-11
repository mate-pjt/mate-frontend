# DEV-44 · 가입 실적·인증 직접 수정 UI 연결

[현재 상태·우선순위는 WBS에서 확인](../README.md) · [운영 규칙](../workflow.md) · [기준선](../baseline.md)

## 작업 정의

- 유형: 개발
- 원본 항목: O09
- 선행 작업: [POL-21](POL-21.md)
- 목적/범위: 비활성 직접 변경 동작과 입력/오류/저장을 확정된 등록 흐름에 연결한다.
- 제외: 다른 기능·무관한 리팩터링·의존성 추가·임의 정책 확정. 실제 API 실행/데이터 변경·외부 메시지·커밋/푸시/배포는 기존 승인 범위와 해당 작업 요구사항을 확인한다.
- 착수/재개 조건: 선행 작업의 결과와 현재 요구사항을 확인한 뒤 착수한다.
- 책임: 다음으로 선택된 작업의 실행자. 정책 승인/테스트 자원 담당자는 착수 시 근거와 함께 특정한다. 미확인 담당자를 임의 지정하지 않는다.

## 기준선과 근거

아래는 2026-10-27 보고서 관찰값이다. 현재 구현/배포는 착수 시 다시 확인한다. 코드 경로와 줄 번호는 기준선 위치이며 현재 행 번호가 달라질 수 있다.

### O09 · 가입 중 실적·인증 직접 수정
- 기준선: UI **비활성**, 동작 **보류**, 데이터 **프론트 수정 계약 없음**. 검증: 코드 대조.
- 남은 점: 시공능력·대표면허·3종 인증 직접 변경/오류 UI와 저장 계약 확정
- Figma: [3141:53469](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3141-53469) / [3141:54519](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3141-54519) / [3141:54963](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3141-54963)
- 소유 소스/기존 기록: [src/components/auth/company-registration.tsx:84](../../../../src/components/auth/company-registration.tsx)、[docs/qa/auth.md:85](../../../../docs/qa/auth.md)

- 이어갈 QA 기록: [auth.md](../../../qa/auth.md). 기존 case ID와 통과/대기/차단 기록을 보존한다.

## 완료 기준

- [ ] 조회값/수정값·필수/범위·재조회·뒤로가기를 확인한다
- [ ] 사업자번호/OCR 양쪽 등록·서버 오류/충돌·계정 변경을 검증한다
- [ ] 현재 package scripts로 필요한 test/lint/build·diff-check와 영향 시 Storybook 검증을 통과한다.
- [ ] 요구사항 Gate에서 정한 실제 API/브라우저·권한·오류 사례와 필요한 QA case를 검증한다. 외부 조건으로 못 하면 차단/미실행과 이미 승인된 예외를 기록하며 전체 기능 통합 PASS로 표시하지 않는다.
- [ ] Documentation Update Check 및 verifier/ai-review를 통과한다. 구현만 마친 상태는 완료가 아니다.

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

<a id="dev-44-pol-21-contract-gate"></a>

## 2026-11-20 · POL-21에서 전달한 범위와 서버 선행 조건

[POL-21 사용자 결정](POL-21.md#pol-21-brief)과 [정책](POL-21.md#pol-21-contract)을 따른다. 번호·OCR 등록의 실적 확인에서 조회값 수정과 누락 보완을 모두 허용한다. 금액은 선택 입력이며 대표면허·여성기업·장애인기업·사회적기업의 미확인은 없음과 구분한다. 원본 조회값과 수기값을 구분하고, 같은 등록 후보의 단계 이동·재조회에서는 입력을 유지한다. 기존 회사의 확정값을 임의로 보정하는 권한은 이번 변경 범위에 포함되지 않는다.

### 재개에 필요한 계약과 승인

- **백엔드 등록 계약 소유자.** 사업자번호 연결과 OCR 제안의 최종 등록에서 회사·초기 소속·보정값을 함께 확정하는 요청·응답을 확인한다. 실제 저장 실패 시 이번 등록의 부분 저장이 남지 않고 기존 상태가 보존돼야 한다. 업종 ID와 평가 대상의 공급, 보정 대상의 식별·권한과 충돌, 출처·시간의 귀속, 금액 허용 범위·전송 정밀도·누락과 명시 값의 구분, 동일 요청의 멱등성 및 성공 확인·재조회가 필요하다. [MAT-256](https://linear.app/mate-pjt/issue/MAT-256)의 현행 회사 수기 API는 이 선행을 충족하지 않는다.
- **실행 버전·테스트 자원 소유자.** 최신 GitHub source, CI/배포, 개발 OpenAPI 및 실행 서버 버전의 대응을 연결한다. 번호 조회/실적 자료 없음·충돌, OCR 합성 문서·제안과 계정, 등록 후 잔존 자료·정리 담당·복구 범위의 사용 승인을 확보한다. 계약·자원 소유 역할은 확인했으며 개인 담당 지정은 미확인이다.
- **첫 행동.** 결과와 실행 대응을 확인한 뒤 DEV-44 자체 요구사항 Gate에서 [O09-01~09](../../../qa/auth.md#pol-21-o09-qa) 중 로컬과 실제 환경의 검증 범위를 정한다. 두 경로에서 입력/오류·화면 수명·원자 저장·조회 결과·등록 회귀를 검증하고 Figma 예외를 적용한 상태별 화면 확인이 필요하다. 수기 저장 계약을 확인하기 전에는 UI·mock에 성공 흐름을 활성화할 근거가 없다.

합의 시점의 변경은 POL-21 문서·QA 계획 인계다. DEV-44의 구현·시험·배포 판정과 작업 상태는 [WBS](../README.md)를 확인한다.

<a id="dev-44-readiness-20261209"></a>

## 2026-12-09 KST · 두 가입 경로의 수기 동시 저장 확인

사업자번호·증명서 등록 모두 `manualProfile`을 받는다. 신규 등록에서 회사·소속과 입력값을 함께 저장하며 실제 저장 실패 시 롤백한다. 공개 조회의 동일 평가 항목에 수기값을 보내면 409가 발생하고, 권한 없는 기존 회사 전환은 수기 저장을 거절한다. 조회 실패·자료 부재의 수기 입력부터 재개할 수 있는지, 충돌과 전환을 어떤 범위에서 노출할지 O09 요구사항과 함께 확인한다. [POL-21 인계](#dev-44-pol-21-contract-gate) · [PR #168](https://github.com/mate-pjt/mate-backend/pull/168) · [백엔드 재점검](../audits/2026-12-09-backend-readiness.md#backend-20261209-remaining)

<a id="dev-44-contract-20261211"></a>

## 2026-12-11 KST · 가입 직접 수정 요구사항과 최신 계약 대조

### 시작 기준과 승인

- 로컬과 원격 프론트 `main`은 `a206baceb74a7dd3d7237d4e5238a816b7fef4d6`로 일치했고 작업트리는 깨끗했다. 직접 선행 POL-21의 `67c8b19`와 직전 인계 DEV-37의 `ca3e933`이 포함됐다. 기존 DEV-44 브랜치는 없었다. 같은 SHA로 `feat/dev-44-onboarding-evidence` 작업트리를 만들었다.
- 사용자가 11월 20일에 승인한 D1~D3은 두 경로의 조회값 수정과 누락 보완, 선택 금액과 미확인 구분, 등록과 함께 저장, 같은 등록 후보에서 뒤로가기·재조회 시 입력 보존이다. 12월 11일 요청은 DEV-44의 검증·리뷰·Git 전달, 이 PR의 월간 한도 문제가 발생한 경우 Chromatic 예외, 다음 작업 선정과 인계를 승인했다. 공유 개발 환경의 합성 계정·회사·증명서 사용과 변경·복구 범위는 공동 QA에서 확인한다. [POL-21의 사용자 결정](POL-21.md#pol-21-brief) · [공동 QA 일정](../README.md#frontend-first-20261126)
- 현재 [공통 실적 패널](../../../../src/components/auth/company-registration.tsx)에는 비활성 직접 수정 버튼이 있고, [번호 등록](../../../../src/app/auth/company/register/business-number/registration-client.tsx)과 [증명서 등록](../../../../src/app/auth/company/register/document/registration-client.tsx)의 POST 본문에 보정값이 없다. 기존 회사 공급원, 가입 증거·계정 수명 및 OCR 식별자 복원 규칙을 함께 확인했다. [데이터 접근 가이드](../../../ai-context/data-access.md)

### 소유 계약과 관측 수준

| 근거 | 확인한 내용 |
| --- | --- |
| 백엔드 개발 소스 `46b5817ebc123fdb91614560760be9e4eeaf1d85` | 두 POST가 선택 `manualProfile`을 받는다. 등록 트랜잭션에서 처음 저장할 때 수기 작성기를 실행하고, 같은 요청의 성공 재응답은 다시 저장하지 않는다. 인증은 포함한 종류별로 `true`·`false`·`null`을 받는다. [번호 등록 서비스](https://github.com/mate-pjt/mate-backend/blob/46b5817ebc123fdb91614560760be9e4eeaf1d85/mate-api/src/main/java/kr/co/mate/mate_api/application/service/companyregistration/RegisterUnverifiedCompanyService.kt#L36-L70) · [증명서 등록 서비스](https://github.com/mate-pjt/mate-backend/blob/46b5817ebc123fdb91614560760be9e4eeaf1d85/mate-api/src/main/java/kr/co/mate/mate_api/application/service/companyregistration/RegisterVerifiedCompanyService.kt#L44-L94) · [수기 작성기](https://github.com/mate-pjt/mate-backend/blob/46b5817ebc123fdb91614560760be9e4eeaf1d85/mate-api/src/main/java/kr/co/mate/mate_api/application/service/companyregistration/CompanyRegistrationManualProfileWriter.kt#L12-L59) |
| 백엔드 `main` `50250e36167aee6c229f8a5b1d498f8ed5bd093e` | 두 요청 클래스에서 `manualProfile`을 확인하지 못했다. 이 소스에는 개발 저장 계약이 반영되지 않았다. [번호 요청](https://github.com/mate-pjt/mate-backend/blob/50250e36167aee6c229f8a5b1d498f8ed5bd093e/mate-api/src/main/java/kr/co/mate/mate_api/adapter/input/web/companyregistration/request/CreateUnverifiedCompanyRegistrationRequest.kt) · [증명서 요청](https://github.com/mate-pjt/mate-backend/blob/50250e36167aee6c229f8a5b1d498f8ed5bd093e/mate-api/src/main/java/kr/co/mate/mate_api/adapter/input/web/companyregistration/request/CreateCompanyRegistrationRequest.kt) |
| 개발 배포 기록·게시 명세 | 12월 11일 17:05 KST 테스트 배포 성공 기록의 SHA는 위 개발 소스와 일치한다. 게시 OpenAPI의 두 등록 스키마도 `manualProfile`을 제공한다. 설명은 공개 실적 조회 실패용이며, 조회 성공 시 생략하라고 명시한다. 평가 저장에 Mate 업종 ID·세부 공종명·정수 원 금액·명시적 nullable 대표면허가 필요하고 평가연도는 nullable이다. [테스트 배포](https://github.com/mate-pjt/mate-backend/actions/runs/48739504116/job/149834423410) · [개발 OpenAPI](https://api-test.mate-bid.com/v3/api-docs) |
| 실행 식별자·업무 결과 | 실행 인스턴스의 SHA와 인증 응답은 미확인이다. OpenAPI 응답만 읽었다. 등록·실제 OCR·후속 자료 조회에서 실제 결과를 얻지 않았다. |

- 평가액 저장은 동일 업종 ID와 정규화한 평가 대상에 대해 기존 활성 항목이 있으면 `409 COMPANY_PROFILE_MANUAL_CAPABILITY_DUPLICATE`를 반환하는 생성 계약이다. 금액 없이 대표면허만 별도로 저장하는 필드는 없다. 가입 조회의 주력업종은 코드·이름을 제공하고 검색 응답이 별도로 Mate 업종 ID를 제공한다. 세부 공종명과 평가 대상을 임의로 채울 근거는 없다. 기존 회사의 인증 전환에서는 수기 API의 회사 편집 권한 검사가 계속 적용된다. [평가 생성의 중복 판정](https://github.com/mate-pjt/mate-backend/blob/46b5817ebc123fdb91614560760be9e4eeaf1d85/mate-api/src/main/java/kr/co/mate/mate_api/adapter/out/persistence/companyprofile/CompanyCapabilityManualPersistenceAdapter.kt#L33-L41) · [수기 입력 DTO](https://github.com/mate-pjt/mate-backend/blob/46b5817ebc123fdb91614560760be9e4eeaf1d85/mate-api/src/main/java/kr/co/mate/mate_api/adapter/input/web/companyprofile/request/CompanyProfileManualRequests.kt#L18-L37) · [현재 회사 프로필 정책](https://github.com/mate-pjt/mate-docs/blob/0d5f92909871b75ab8376fb24206ad286fdc4a01/docs/domain/company/overview-and-profile.md#L40-L49)

### 화면과 QA 근거

| 경로·상태 | 확인 수준 |
| --- | --- |
| OCR 금액 입력 | 현재 [3141:53469](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3141-53469)에서 금액 입력값과 다음 버튼을 확인했다. 예시 추천 안내는 정책의 일부로 승인된 바 없다. |
| OCR 자료 부재 | 현재 [3141:54055](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3141-54055)에서 빈 실적 카드와 다시 불러오기·직접 입력 진입을 확인했다. |
| 번호 조회값 수정 | 현행 [결과 4061:66748](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=4061-66748)에서 조회 카드와 직접 입력 진입을, [금액 4051:75523](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=4051-75523)과 [대표면허 4051:75551](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=4051-75551)에서 별도 입력을, [수정 후 4051:75412](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=4051-75412)에서 입력 결과 확인을 봤다. |
| 번호 자료 부재 | 현행 [4051:75331](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=4051-75331)에서 빈 실적 카드와 다시 불러오기·직접 입력 진입을 확인했다. |

POL-21이 대조한 번호 프레임 `3141:54519`·`3141:54963`는 현재 조회에서 찾지 못했다. 당시 관찰은 보존하고 현행 가입 섹션에서 대응 상태를 확인했다. 금액 공란에서도 진행할 수 있고 ‘미확인’을 표현하는 기존 화면 예외를 적용한다. 조회 성공값의 보정 범위를 축소하는 결정과 새 화면 예외 승인은 별도다. [POL-21의 당시 관찰](POL-21.md#pol-21-investigation) · [POL-21 화면 예외](POL-21.md#pol-21-contract) · [O09-01~09](../../../qa/auth.md#pol-21-o09-qa)

### 제품 범위 확인

현재 계약으로는 POL-21의 조회 성공값 수정과 금액 없는 대표면허 선택을 저장까지 검증할 수 없다. 12월 11일 사용자에게 기존 기준을 유지하며 계약을 기다리는 안을 권장하고, 개발 서버가 지원하는 자료 부재의 신규 등록 범위만 먼저 구현하는 안과 함께 확인을 요청했다. 제품 실행은 이 결정 이후 범위를 확정한다. 문서에 새 재개 근거를 남기며 기존 완료 기준과 QA 원문을 이어서 사용한다.

<a id="dev-44-resume-20261211"></a>

### 재개 조건과 첫 확인

1. 등록 계약 소유자와 두 경로에서 조회 성공값과 수기값을 구분해 확정하는 계약을 확인한다. 평가 대상의 식별, 조회값 보존과 중복·버전 처리, 금액 없는 대표면허 입력, 기존 회사 전환 때 수기값의 편집 권한·확정값 보호가 확인 대상이다. 자료 부재만 먼저 연결하는 경우 사용자가 범위 변경을 승인해야 한다.
2. 대상 환경의 백엔드 소스·배포 기록·OpenAPI·실행 식별자의 대응을 확인한다. 수기값을 보낸 경우 성공 응답이 실제 동시 저장을 의미하는 환경에서 조회와 오류를 검증한다. 평가액의 원 단위 범위, 미확인과 생략, 멱등성 및 최종 재조회 계약을 이어서 확인한다.
3. 양 경로의 프레임을 실제 화면과 대조해 선택 입력·미확인 예외와 기존 등록 자격을 검증한다. 실제 O09는 계정·합성 회사·증명서 및 변경·잔존·원복 범위를 승인받은 공동 QA에서 실행한다. [사례별 대조와 검증 자원](../../../qa/auth.md#dev-44-contract-qa)

<a id="dev-44-verification-20261211"></a>

### 문서 검증과 Git 전달 기준

- 이번 산출물은 계약과 재개 조건·다음 인계 문서다. Python으로 Markdown 링크·앵커, 원본 79개와 기준선 4개, WBS 114개·선행 156개·상태 집계, O09 9건과 기존 AUTH 기록의 보존을 검사하고 `git diff --check`를 실행했다. 첫 문서 검사에서 새 대조 표의 O09-09를 원본 표와 함께 세는 검사식을 수정한 뒤 통과했다. 제품의 자동 수정은 0회다. [Context Audit와 Review Gate](../reviews/DEV-44.md#dev-44-review)
- 개발 Swagger 열람과 현재 소스 대조는 확인했다. 변경에 앱 소스·테스트·패키지·빌드 설정이 없어 로컬 앱 test/lint/build·Storybook을 실행하지 않았다. 등록 UI, mock, HTTP 대역, 실제 O09 통합도 미실행이다. [QA 근거](../../../qa/auth.md#dev-44-contract-qa)
- 이번 요청으로 검증한 조사 문서를 목적별 커밋으로 전달한다. [작업 브랜치 PR](https://github.com/mate-pjt/mate-frontend/pulls?q=is%3Apr+head%3Afeat%2Fdev-44-onboarding-evidence)에서 최신 head, 원격 CI와 병합 결과를 확인한다. 사용자의 Chromatic 월간 한도 예외는 이번 PR의 해당 원인에 한한다.

<a id="dev-44-handoff"></a>

### 다음 작업 인계 · DEV-51

- P0 공동 QA·취합에는 기존 선행이 남았다. P1의 알림 이동·공개 전 홈 점검과 P2의 최신 회사 자료·일괄 저장·서류·탈퇴·가입 실적에는 각 재개 조건을 적용했다. P3의 네이버는 MVP 노출 결정, 버전 팝업은 빌드 버전과 관리 기준을 기다린다. DEV-51은 POL-27의 비로그인 공개 열람·백엔드 공급원 결정이 완료됐고 공개 목록의 분류와 커서 계약이 게시돼 다음 요구사항 확인 대상이 된다. [WBS](../README.md) · [선정 기준](../workflow.md#next-task-selection) · [DEV-51 공개 목록 근거](DEV-51.md#dev-51-readiness-20261209)
- 다음 대화의 첫 행동은 W01 목록과 현행 GNB에서 POL-27의 발행 글 공개 범위를 확인하고, `GET /api/v1/news`의 전체·업데이트·공지 구분, 커서, 빈 목록·오류의 성공 기준을 정하는 것이다. 이번에는 DEV-51을 선정하고 인계했다. [선행 정책 결정](POL-27.md#pol-27-contract)
