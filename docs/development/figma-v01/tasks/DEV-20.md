# DEV-20 · 회사 정보 직접 편집·저장

[현재 상태·우선순위는 WBS에서 확인](../README.md) · [운영 규칙](../workflow.md) · [기준선](../baseline.md)

## 작업 정의

- 유형: 개발
- 원본 항목: U03
- 선행 작업: [POL-12](POL-12.md) / [DEV-08](DEV-08.md)
- 목적/범위: 확정된 회사 필드의 입력·검증·저장·취소/오류를 구현한다. 이미지 변경은 DEV-21이다.
- 제외: 다른 기능·무관한 리팩터링·의존성 추가·임의 정책 확정. 실제 API 실행/데이터 변경·외부 메시지·커밋/푸시/배포는 기존 승인 범위와 해당 작업 요구사항을 확인한다.
- 착수/재개 조건: 선행 작업의 결과와 현재 요구사항을 확인한 뒤 착수한다.
- 책임: 다음으로 선택된 작업의 실행자. 정책 승인/테스트 자원 담당자는 착수 시 근거와 함께 특정한다. 미확인 담당자를 임의 지정하지 않는다.

## 기준선과 근거

아래는 2026-10-27 보고서 관찰값이다. 현재 구현/배포는 착수 시 다시 확인한다. 코드 경로와 줄 번호는 기준선 위치이며 현재 행 번호가 달라질 수 있다.

### U03 · 회사 정보 직접 편집·프로필 변경
- 기준선: UI **없음**, 동작 **미구현**, 데이터 **프론트 계약 없음**. 검증: 코드 대조.
- 남은 점: 업종·주소 등 편집/오류/저장, 이미지 변경 권한과 계약
- Figma: [3135:69008](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3135-69008) / [3135:69602](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3135-69602) / [3135:70640](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3135-70640)
- 소유 소스/기존 기록: [src/components/my/my-company-client.tsx:252](../../../../src/components/my/my-company-client.tsx)、[src/data/company/contracts.ts:193](../../../../src/data/company/contracts.ts)

## 완료 기준

- [ ] 필수/길이/형식·업종/주소·nullable·권한을 확인한다
- [ ] 취소/중복·버전 충돌·실패/복구·저장 후 재조회와 모바일을 검증한다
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

<a id="dev-20-pol-12-handoff"></a>

## 2026-11-13 · POL-12 직접 수정 범위/계약 선행 인계

- 승인: [POL-12 사용자 D2와 API별 공백](POL-12.md#pol-12-api-gaps)의 “지원 범위 분리/공백은 계약 선행”. 기존 capability POST 생성/active 중복·inactive 재활성화, PATCH의 amountKrw/assessmentYear/representativeLicense/expectedVersion, certification PATCH의 value/expectedVersion을 활용하는 범위부터 자체 Gate에서 설계한다. capability 생성까지 expectedVersion이 있다고 추정하지 않는다.
- 추가 완료 기준: 공종명 trim/제어문자/200자·현재 업종ID, 정수 원0..20자리/정밀도·nullable 연도1900..서버 KST현재연도·대표면허 true/false/null, 인증3종 YES/NO/UNKNOWN·행없음 version0/기존 exact version·누락키를 검증한다. ADMIN_MANUAL·외부 기준일 null·현재 provenance를 보존한다.
- 필수 계약/DTO Gate: Swagger required와 source 생성자/validation 차이·정확 금액 wire/JSON·실제 wrapper/400/404/409를 확인한다.20자리 금액을 JS number로 반올림·절삭하지 않는다. 미확보 시 해당 경계를 로컬/실제 PASS로 만들지 않는다.
- 전화번호 PATCH는 telephoneNumber만 받고 기대 버전이 없다. 평가 DELETE도 assessmentId만 받고 기대 버전이 없다. 서버가 검사하는 수정/삭제 버전 조건·충돌/최신조회/재시도 계약을 확보하기 전 이 두 UI를 활성화하지 않는다. frontend 사전 GET은 원자 충돌 방어가 아니다.
- 법적 기본정보/주소·업종의 일반 직접 편집은 별도 관리용 변경/필드 불변/버전·provenance 계약 선행이다. 외부 업종 제안 ACCEPT는 DEV-19이며 수기 업종 변경 API로 간주하지 않는다. 인증 증명서 값·회사 VERIFIED와 공공인증을 혼동하지 않는다. 로고는 DEV-21, OCR 적용은 DEV-26이다.
- 권한은 COMPANY_INFORMATION_EDIT와 활성 소속·합치기 제한이며 role/직급으로 허용하지 않는다. [CUPD-10~14/17/18](../../../qa/my-company.md#pol-12-update-qa)의 취소/중복·충돌·실패·명시 재확인·후속조회/계정 경쟁/모바일은 아직 미실행이다. DEV-08 선행/실제 QA 조건·로컬 선행 예외 없음은 보존하며 구현 미착수다.

<a id="dev-20-readiness-20261204"></a>

## 2026-12-04 KST · 일괄 저장 계약 확인과 구현 보류

- 개발 작업 DEV-20의 시작 기준은 깨끗한 로컬·원격 `main` `ebb5904b13e89083a18417ba022ac6c1154214ff`다. `git fetch origin main`과 `git merge --ff-only origin/main`으로 확인하고 `dev-20/company-profile-edit`를 만들었다. 기존 DEV-20 브랜치는 없었고 POL-12와 DEV-08의 병합 커밋은 이 기준에 포함됐다. [POL-12 PR #76](https://github.com/mate-pjt/mate-frontend/pull/76) · [DEV-08 PR #148](https://github.com/mate-pjt/mate-frontend/pull/148)

### 사용자 결정과 이번 범위

| 2026-12-04 KST · 사용자 결정 | 적용 범위 |
| --- | --- |
| 저장 화면에서 “일괄 저장 계약이 마련될 때까지 보류” 선택 | 프론트에서 항목별 저장을 먼저 연결하거나 단건 요청을 연달아 보내는 방식은 채택하지 않았다. 일괄 저장 계약이 개발 Swagger에 게시되고 소유 소스와 일치하면 DEV-20 자체 요구사항 Gate를 다시 연다. |
| 검증 방식에서 “로컬 검증과 Git 전달 먼저 (추천)” 선택 | 계약 확보 뒤 승인된 범위의 UI·저장을 로컬 자동·브라우저에서 검증하고 두 리뷰와 전달 조건을 충족하면 Git 전달을 먼저 진행한다. 실제 API QA는 공동 일정에 남긴다. 이번에는 계약 조사·시안 대조·재개 조건·인계만 수행한다. |
| 이번 대화의 Git 전달과 Chromatic 예외 승인 | 검증·리뷰를 통과한 이번 DEV-20 기록의 커밋·push·PR·최종 CI·정상 병합·로컬 main fast-forward에 적용한다. 이번 PR의 Chromatic 월간 한도 실패만 예외가 될 수 있다. 실제 업무 API 변경·외부 업무 요청·운영·배포는 별도 승인 범위다. |

### Figma와 현행 화면

| 화면 상태 | 근거와 영향 |
| --- | --- |
| `/my/company` 조회와 편집 진입 | `3135:69008`의 편집 진입과 기본정보·평가·인증 표시를 확인했다. 현행 DEV-08 화면에는 기본정보, 업종별 평가와 인증 3종 조회, 섹션별 재시도가 있다. 평가액·인증 상태와 각각의 출처를 표시한다. 내부 화면 모델에는 수정에 필요한 평가·인증 버전이 없다. [기본정보 시안](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3135-69008) · [현행 화면](../../../../src/components/my/company-profile-sections.tsx) · [현행 HTTP 매핑](../../../../src/data/company/company-profile-api.ts) |
| 회사 정보 편집과 저장 | `3135:69602`는 전화번호·주소·주력 업종 등 여러 입력을 한 편집 화면에 보여 주고 `3910:133472`의 저장 영역을 공유한다. 시안의 입력 노출만으로 직접 변경을 허용하지 않는다. 이번 결정은 한 화면에서 일괄 저장할 계약을 기다리는 것이며 별도 화면 예외는 승인되지 않았다. [편집 시안](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3135-69602) · [저장 영역](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3910-133472) · [POL-12 필드별 후속 기준](POL-12.md#pol-12-mat-287-handoff) |
| 프로필 사진 상태 | `3135:70640`의 사진 상태는 DEV-21 소유다. 이번 검토는 세 상태의 구조와 기능 경계를 확인했으며 전체 화면의 시각 일치나 모바일 결과는 미판정이다. [사진 상태 시안](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3135-70640) · [DEV-21 범위](DEV-21.md) |

### 현행 단건 계약과 검증 수준

| 구분 | 확인 결과 |
| --- | --- |
| 백엔드 소스 | `dev` `d0e9e791555f2e29fc6c519fa6bb7f1cede24bee`의 회사 프로필 수기 Controller에서 시공능력평가액 POST `201`, 평가 ID 단위 PATCH `200`, 인증 유형 단위 PATCH `200`을 확인했다. 성공 본문은 `isSuccess`와 `data`를 담는 `CommonResponse`다. 회사 정보 수기 일괄 저장 경로는 확인하지 못했다. [수기 Controller](https://github.com/mate-pjt/mate-backend/blob/d0e9e791555f2e29fc6c519fa6bb7f1cede24bee/mate-api/src/main/java/kr/co/mate/mate_api/adapter/input/web/companyprofile/CompanyProfileManualController.kt) · [공통 응답](https://github.com/mate-pjt/mate-backend/blob/d0e9e791555f2e29fc6c519fa6bb7f1cede24bee/mate-api/src/main/java/kr/co/mate/mate_api/global/common/CommonResponse.kt) |
| 게시 명세 | 개발 OpenAPI GET `200`, OpenAPI `3.1.0`·`v1`·112개 경로, SHA-256 `5055a424db5741982cffd8f4cfc95a8de0e3623ca9ebf414d04b99c28ad911d6`. 세 단건 쓰기와 평가·인증 GET은 게시됐다. 평가 POST·PATCH의 `representativeLicense`는 필수 키이며 `null` 허용, 인증 `value`와 `expectedVersion`도 필수다. `assessmentYear`는 선택 키이며 `null`을 받을 수 있다. 공종명 검증과 KST 연도 상한, 성공 wrapper는 소스까지 대조했다. [개발 OpenAPI](https://api-test.mate-bid.com/v3/api-docs) · [요청 DTO](https://github.com/mate-pjt/mate-backend/blob/d0e9e791555f2e29fc6c519fa6bb7f1cede24bee/mate-api/src/main/java/kr/co/mate/mate_api/adapter/input/web/companyprofile/request/CompanyProfileManualRequests.kt) |
| 시공능력평가액 | 생성에는 활성 업종 마스터의 `industryId`, trim한 비어 있지 않은 공종명(최대 200자, 제어문자 제외), 0부터 20자리 정수 원까지의 JSON 숫자가 필요하다. 평가연도는 `null` 또는 1900년부터 서버의 KST 현재 연도까지, 대표면허는 `true`·`false`·`null`이다. 생성에는 기대 버전이 없으며 활성 중복은 `409`, 비활성 동일 항목은 기존 ID로 재활성화된다. 수정은 기존 평가의 정확한 버전을 사용하며 동일 수기값이면 버전이 유지될 수 있다. 업종 원본 연결과 금액 원문의 정밀도는 재개 시 확인한다. [검증·버전 정책](https://github.com/mate-pjt/mate-backend/blob/d0e9e791555f2e29fc6c519fa6bb7f1cede24bee/mate-api/src/main/java/kr/co/mate/mate_api/domain/companyprofile/CompanyCapabilityManualPolicy.kt) · [활성 업종 확인](https://github.com/mate-pjt/mate-backend/blob/d0e9e791555f2e29fc6c519fa6bb7f1cede24bee/mate-api/src/main/java/kr/co/mate/mate_api/adapter/out/persistence/companyprofile/CompanyCapabilityManualStateStore.kt) |
| 기업 인증과 오류 | 여성기업·장애인기업·사회적기업은 각각 `true`·`false`·`null`을 YES·NO·UNKNOWN으로 저장한다. 행 부재와 비활성 행은 기대 버전 `0`, 활성 행은 조회한 정확한 버전을 사용한다. 수기 응답의 출처는 `ADMIN_MANUAL`, 외부 기준일은 `null`이다. `400` 입력 오류, `404` 현재 업종 또는 평가 없음, `409` 중복·버전 충돌을 소스에서 확인했다. [인증 서비스](https://github.com/mate-pjt/mate-backend/blob/d0e9e791555f2e29fc6c519fa6bb7f1cede24bee/mate-api/src/main/java/kr/co/mate/mate_api/application/service/companyprofile/manual/CompanyCertificationManualCommandService.kt) · [인증 버전 정책](https://github.com/mate-pjt/mate-backend/blob/d0e9e791555f2e29fc6c519fa6bb7f1cede24bee/mate-api/src/main/java/kr/co/mate/mate_api/domain/companyprofile/CompanyCertificationManualPolicy.kt#L18) · [오류 코드](https://github.com/mate-pjt/mate-backend/blob/d0e9e791555f2e29fc6c519fa6bb7f1cede24bee/mate-api/src/main/java/kr/co/mate/mate_api/global/exception/CompanyProfileManualErrorCode.kt) |
| 권한과 다른 저장 범위 | 두 쓰기 서비스는 활성 계정·해당 회사 소속의 `COMPANY_INFORMATION_EDIT`를 요구한다. `memberships/me`의 유효 권한에는 합치기 제한이 적용된다. 법적 기본정보·주소·주력 업종·설립 연월은 POL-12의 관리 계약 범위를 따른다. 전화번호와 평가 삭제는 각각의 동시 변경과 후속 조회 계약을 확인하기 전까지 활성화하지 않는다. 로고·수집·선택 반영·OCR은 각 소유 Task에서 다룬다. [서버 권한](https://github.com/mate-pjt/mate-backend/blob/d0e9e791555f2e29fc6c519fa6bb7f1cede24bee/mate-api/src/main/java/kr/co/mate/mate_api/application/service/companymembership/CompanyAuthorizationService.kt) · [POL-12 결정](POL-12.md#pol-12-contract) |
| CI·배포 이력과 실제 응답 | 위 소스의 백엔드 `verify`, `publish`, `deploy`가 성공했고 테스트 배포 `8230642626`의 성공을 확인했다. 개발 환경의 실행 중 프론트·백엔드 빌드 식별자와 권한별 실제 응답은 미확인이다. 업무 API 호출·변경은 0건이다. [백엔드 CI](https://github.com/mate-pjt/mate-backend/actions/runs/46909635395) · [회사 QA](../../../qa/my-company.md#dev-20-readiness-qa) |

### DEV-20 재개 조건과 검증 계획

1. 백엔드 회사 프로필 계약 담당이 일괄 저장 계약을 게시하면 소유 소스·Swagger·실행 식별을 각각 확인한다. 한 번에 저장할 항목, 필수·미전달·`null`, 정확한 금액, 검증하는 대상별 버전, 권한, 동시 충돌이나 실패 때 반영되는 범위와 최신 조회·재시도를 확인한다. 재개 검토의 추천안은 전부 반영 또는 전부 미반영이다. 실제 원자성·오류 계약과 편집 화면은 재개 시 확정한다. 기존 제안 선택 반영은 외부 자료를 적용하는 DEV-19의 계약으로 사용한다.
2. 지원하는 필드와 표시만 하는 필드, 빈 평가에서 업종 선택, 인증 `UNKNOWN`과 행 부재, 사용자 취소·재확인 및 후속 조회를 기준으로 Brief를 작성한다. 필요 검토 대상은 기존 공개 company Repository와 HTTP·mock 어댑터, `features/company/company-profile.ts`, `/my/company`의 현재 섹션이다. 계약을 확인한 뒤 실제 수정 파일을 제시한다.
3. 로컬 검증은 `pnpm test`, `pnpm lint`, api·mock·hybrid의 `pnpm build`, `git diff --check`와 Next 브라우저 검증을 포함한다. 공용 UI나 Storybook 영향이 있으면 `pnpm build-storybook`을 추가한다. 단건 응답과 별개로 일괄 범위의 실패·중복·충돌 및 조회 실패, 계정·소속 전환, 키보드·320px·390px를 검증한다. 실제 통합은 승인된 합성 회사·계정과 변경·잔존·복구, 실행 대응을 공동 QA에서 확보한다. [예정 사례](../../../qa/my-company.md#dev-20-readiness-qa)

### 이번 검증과 Git 전달

- 수정 파일은 이 작업 기록, WBS, 회사 QA, 검토 기록의 Markdown 네 개다. 링크·ID·의존성과 상태 집계·원본 기준선과 기존 이력 보존·`git diff --check`를 검사한다. 앱·설정·패키지 변경이 없어 로컬 앱 test/lint/build·Storybook은 미실행이다. DEV-20 제품 구현·mock·HTTP 대역·브라우저·실제 API QA도 미실행이다. [검증과 두 리뷰](../reviews/DEV-20.md#dev-20-readiness-review)
- 최종 head의 원격 CI·리뷰·병합은 작업 브랜치 PR에서 확인한다. WBS의 DEV-20 상태는 계약을 기다리는 차단으로 기록한다. [작업 브랜치 PR](https://github.com/mate-pjt/mate-frontend/pulls?q=is%3Apr+head%3Adev-20%2Fcompany-profile-edit)

<a id="dev-20-dev-35-handoff"></a>

### 다음 요구사항 Gate · DEV-35

- P0의 실제 통합과 취합은 공동 일정 및 선행을 기다리고 P1에는 착수할 후보가 없다. P2의 DEV-18·19는 선행을, DEV-21은 회사 이미지 전용 관리 계약을 기다린다. 다음 순서에서 DEV-34·DEV-08의 직접 선행이 충족된 DEV-35를 선정했다. 팀원 검토와 회사 정보 요약·일괄 이전/건너뛰기 기준은 기존 POL-16 D2를 적용한다. [WBS 선정 기준](../workflow.md#next-task-selection) · [DEV-35](DEV-35.md) · [POL-16 기준](POL-16.md#pol-16-contract)
- 다음 대화에서는 받은 회사 통합 사건의 팀원 검토와 회사 정보 검토에 대해 현행 사건 상세·팀원 결정·수동 설정 계약, 유효 권한·버전과 MERGE-05~08의 실행 조건을 대조해 자체 Brief부터 작성한다. 이번에는 다음 작업의 선정과 인계까지다. [회사 통합 QA](../../../qa/company-merge.md#pol-16-merge-qa)

<a id="dev-20-readiness-20261209"></a>

## 2026-12-09 KST · 기본정보 편집 API 재확인

`PUT .../basic-information`의 범위는 업종·대표 업종·주소·개업일이다. 기존 회사의 평가액·인증 쓰기는 단건이다. 재선정하려면 사용자가 선택한 기존 회사 평가액·인증의 일괄 저장 계약이 필요하다. 사진 API는 DEV-21의 업로드·교체에 사용한다. [PR #180](https://github.com/mate-pjt/mate-backend/pull/180) · [기존 사용자 결정](#dev-20-readiness-20261204) · [백엔드 재점검](../audits/2026-12-09-backend-readiness.md#backend-20261209-remaining)
