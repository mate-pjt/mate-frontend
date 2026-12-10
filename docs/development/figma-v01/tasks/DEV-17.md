# DEV-17 · 연도별 최신 정보·갱신 안내

[현재 상태·우선순위는 WBS에서 확인](../README.md) · [운영 규칙](../workflow.md) · [기준선](../baseline.md)

## 작업 정의

- 유형: 개발
- 원본 항목: U01
- 선행 작업: [POL-12](POL-12.md) / [DEV-08](DEV-08.md)
- 목적/범위: 기준 연도와 최신/이전 정보 상태를 회사 관리에 표시하고 갱신 진입을 연결한다.
- 제외: 다른 기능·무관한 리팩터링·의존성 추가·임의 정책 확정. 실제 API 실행/데이터 변경·외부 메시지·커밋/푸시/배포는 기존 승인 범위와 해당 작업 요구사항을 확인한다.
- 착수/재개 조건: 선행 작업의 결과와 현재 요구사항을 확인한 뒤 착수한다.
- 책임: 다음으로 선택된 작업의 실행자. 정책 승인/테스트 자원 담당자는 착수 시 근거와 함께 특정한다. 미확인 담당자를 임의 지정하지 않는다.

## 기준선과 근거

아래는 2026-10-27 보고서 관찰값이다. 현재 구현/배포는 착수 시 다시 확인한다. 코드 경로와 줄 번호는 기준선 위치이며 현재 행 번호가 달라질 수 있다.

### U01 · 최근/연도별 회사 정보 갱신 안내
- 기준선: UI **없음**, 동작 **미구현**, 데이터 **프론트 계약 없음**. 검증: 코드 대조.
- 남은 점: 해 바뀜·최신/이전 데이터 상태와 갱신 진입을 구현
- Figma: [3134:66829](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3134-66829) / [3135:68266](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3135-68266)
- 소유 소스/기존 기록: [src/components/my/my-company-client.tsx:252](../../../../src/components/my/my-company-client.tsx)、[docs/qa/my-company.md:8](../../../../docs/qa/my-company.md)

## 완료 기준

- [ ] 해 바뀜·최신/이전/미보유·기준일·권한별 문구를 확인한다
- [ ] 진입 경로·오류·모바일과 기존 대시보드 회귀를 검증한다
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

<a id="dev-17-pol-12-handoff"></a>

## 2026-11-13 · POL-12 연도/최신성 기준 인계

- 정책: [POL-12 D3/v1](POL-12.md#pol-12-contract). Figma3134:66829/3135:68266의 해 바뀜 배너·‘최신 정보 불러오기’를 유지한다. 현재연도/수집 완료·제안0건만으로 평가연도를 올리거나 ‘실시간 최신’을 보장하지 않는다. 평가연도·자료 기준일·확정/관측·run 시각을 구분하고 null은 추정하지 않는다.
- 추가 완료 기준: 현재 source/게시 계약으로 source별 최신 자료 식별·올해 미발표/없음/실패의 구분, 배너의 구체적인 노출/해제 조건을 자체 Gate에서 제시·확정한다. 이번 D3는 해당 조건·추가 문구/배치·화면 예외를 대신 승인하지 않았다. 표시/갱신 진입은 다른 Task의 수집·선택 적용을 자동 실행하지 않는다.
- 현재 frontend 기본정보만으로 위 판정 자료가 충족됐다고 간주하지 않는다. 필요 필드/실제 contract·필드별 provenance·연말 KST 경계·권한/읽기 전용·loading/error와 모바일·기존 대시보드 회귀를 검증한다. [CUPD-01/02/10/18](../../../qa/my-company.md#pol-12-update-qa)은 아직 계획/미실행이다.
- POL-12 정책 선행만 확보했다. DEV-08의 배포/실행 대응·합성 자원/사용·잔존/복구 미준비 및 로컬 선행 예외 없음은 유지한다. 이 인계는 DEV-17 구현/실제 통합 착수가 아니며 현재 상태는 WBS만 소유한다.
- 다음 첫 행동: 자신의 선행/Git·최신 source/Swagger·자료/실제 QA 조건을 재확인하고 위 노출/해제 정책·수정 파일/검증 계획부터 Gate를 제시한다.

<a id="dev-17-20261204-handoff"></a>

## 2026-12-04 KST · DEV-14 종료 후 선정과 인계

- P0 실제 QA와 결과 취합의 조건이 남아 있고, P1의 대기 작업은 선행이 미완료다. 프론트 우선 후보 DEV-49의 공식 버전 출처·책임 결정도 남아 있다. P2 대기 중 WBS 표에서 선행이 모두 완료된 첫 후보는 DEV-17이다. [POL-12 정책 PR #76](https://github.com/mate-pjt/mate-frontend/pull/76)과 [DEV-08 조회 PR #148](https://github.com/mate-pjt/mate-frontend/pull/148)의 main 반영을 확인했다. [WBS](../README.md) · [DEV-14 인계](DEV-14.md#dev-14-handoff)
- 다음 첫 행동은 U01의 연도 변경 시안과 [POL-12 D3](POL-12.md#pol-12-contract), 현재 나의 회사 조회를 최신 소유 소스와 개발 Swagger에 대조하는 것이다. 자료의 평가연도·기준일·발표 상태·조회 실패를 구별해 표시할 계약과 배너의 노출·해제 기준을 자체 요구사항 Gate에서 확인한다. 이어서 갱신 진입의 범위와 브라우저 검증 방법을 정리한다. [기존 기준과 남은 조건](#dev-17-pol-12-handoff)
- 이번 대화에서 DEV-17의 요구사항 Gate, 계약 조사·구현·실제 QA는 미실행이다. DEV-08의 실서버 권한·자료 검증은 공동 QA에 남는다. 수집 실행과 비교·선택 적용은 DEV-18·19의 범위다.

<a id="dev-17-readiness-20261204"></a>

## 2026-12-04 KST · 읽기 계약 확인과 재개 조건

- DEV-17은 P2 개발 Task이며 U01의 대상은 `/my/company` 회사 관리 화면이다. 깨끗한 `main`과 `origin/main`의 `ea91acc249c30bc72c0a54cf945da67cab810459`를 확인하고 `docs/dev-17-freshness-readiness`에서 이 체크포인트를 기록했다. [POL-12 #76](https://github.com/mate-pjt/mate-frontend/pull/76) · [DEV-08 #148](https://github.com/mate-pjt/mate-frontend/pull/148) · [DEV-14 #151](https://github.com/mate-pjt/mate-frontend/pull/151)
- 2026-11-13 사용자가 D3로 해가 바뀐 경우의 배너와 ‘최신 정보 불러오기’를 유지하고 자료별 연도와 시각을 구분하기로 결정했다. [POL-12 D3](POL-12.md#pol-12-contract)
- 2026-12-04 사용자는 현행 계약의 공백을 확인한 뒤 **“읽기 계약 확보 후 DEV-17 재개 (추천)”**를 선택했다. 이 결정과 이번 문서·Git 전달 승인을 적용한다. 배너 노출·해제 세부 정책, 새 문구·화면 예외, 갱신 진입 동선은 계약 확보 후 결정할 항목이다.

### 디자인과 회사 조회

| 근거 | 확인한 범위 |
| --- | --- |
| [Figma 3134:66829](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3134-66829) · [3135:68266](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3135-68266) | 두 ‘해가 바뀐 경우’ 프레임의 메타데이터와 해당 배너 [3134:67899](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3134-67899)·[3135:68281](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3135-68281)의 스크린샷을 확인했다. 본문 상단 배너의 ‘최신 정보 불러오기’를 확인했다. 전체 화면과 모바일은 후속 브라우저 검증의 범위다. |
| [DEV-08 화면](../../../../src/components/my/my-company-client.tsx) · [평가·인증 섹션](../../../../src/components/my/company-profile-sections.tsx) · [조회 흐름](../../../../src/features/company/company-profile.ts) | 기본 정보와 저장된 시공능력평가액·인증 3종을 분리한다. 평가연도·기준일, 인증의 확인 상태·관리자 확정 시각, 조회 오류·권한 제한을 표현한다. 활성 소속과 `COMPANY_INFORMATION_VIEW`를 읽기 전후에 확인한다. |
| [회사 Repository 계약](../../../../src/data/company/company-profile-contracts.ts) · [HTTP 조회](../../../../src/data/company/company-profile-api.ts) | 평가·인증 GET은 저장된 자료의 근거를 제공한다. 자료가 속한 원천의 올해 발표 여부와 현재 열람 가능한 최신 자료 식별자는 제공하지 않는다. |

### 현행 계약과 아직 필요한 근거

| 증거 | 확인 결과 |
| --- | --- |
| 백엔드 개발 소스 `d0e9e791555f2e29fc6c519fa6bb7f1cede24bee` | 시공능력의 `assessmentYear`·`snapshotDate`와 인증의 `snapshotDate`·`confirmedAt`는 저장값과 근거의 시점이다. 목록의 `asOf`는 조회 기준일이다. 공사실적 GET도 요청 연도별로 저장된 `SUCCESS` 관측만 반환한다. [조회 경로](https://github.com/mate-pjt/mate-backend/blob/d0e9e791555f2e29fc6c519fa6bb7f1cede24bee/mate-api/src/main/java/kr/co/mate/mate_api/adapter/input/web/companyprofile/CompanyProfileQueryController.kt) · [응답 스키마](https://github.com/mate-pjt/mate-backend/blob/d0e9e791555f2e29fc6c519fa6bb7f1cede24bee/mate-api/src/main/java/kr/co/mate/mate_api/adapter/input/web/companyprofile/response/CompanyProfileQueryResponses.kt) |
| 수집 상태와 제안 | run 조회는 주어진 run의 단계 상태·시각을 제공한다. G2B에서 적재된 authoritative snapshot이 없거나 해당 회사 행이 없으면 모두 `NO_DATA`다. `NO_DATA`만으로 올해 미발표를 판정할 수 없다. 제안의 `snapshotId`·`snapshotDate`는 그 제안의 근거이며, 제안 0건으로 출처별 최신 자료 적용을 확인할 수 없다. [run 응답](https://github.com/mate-pjt/mate-backend/blob/d0e9e791555f2e29fc6c519fa6bb7f1cede24bee/mate-api/src/main/java/kr/co/mate/mate_api/adapter/input/web/companyprofile/response/CompanyProfileEnrichmentRunResponse.kt) · [G2B 단계 판정](https://github.com/mate-pjt/mate-backend/blob/d0e9e791555f2e29fc6c519fa6bb7f1cede24bee/mate-api/src/main/java/kr/co/mate/mate_api/application/service/companyprofile/enrichment/G2bCapabilityReportStepExecutor.kt) · [제안 응답](https://github.com/mate-pjt/mate-backend/blob/d0e9e791555f2e29fc6c519fa6bb7f1cede24bee/mate-api/src/main/java/kr/co/mate/mate_api/adapter/input/web/companyprofile/response/CompanyProfileProposalResponses.kt) |
| 권한·소유 정책 | 회사 조회와 `COMPANY_INFORMATION_REFRESH_REQUEST`는 다른 권한이다. 후자는 기존 수집 생성·상태 조회에 적용된다. 회사 보고서 적재는 내부 Bearer 인증을 사용하는 별도 POST다. DEV-17에 필요한 사용자용 최신성 조회의 권한과 합치기 읽기 전용 동작은 읽기 계약에 명시되어야 한다. [프로필 소스 정책](https://github.com/mate-pjt/mate-docs/blob/d65be8f27305c0d2ea290a9c4d3becb54f183088/docs/domain/company/overview-and-profile.md) · [권한](https://github.com/mate-pjt/mate-docs/blob/d65be8f27305c0d2ea290a9c4d3becb54f183088/docs/domain/company/permissions.md) · [수집 권한 검사](https://github.com/mate-pjt/mate-backend/blob/d0e9e791555f2e29fc6c519fa6bb7f1cede24bee/mate-api/src/main/java/kr/co/mate/mate_api/application/service/companyprofile/enrichment/CompanyProfileEnrichmentRunService.kt) · [보고서 적재](https://github.com/mate-pjt/mate-backend/blob/d0e9e791555f2e29fc6c519fa6bb7f1cede24bee/mate-api/src/main/java/kr/co/mate/mate_api/adapter/input/web/companyprofile/ProcurementCompanyReportSnapshotController.kt#L26) |
| CI·배포 기록 | 위 개발 소스 SHA의 `verify`, `publish`, `deploy` 성공을 확인했다. [백엔드 CI 46909635395](https://github.com/mate-pjt/mate-backend/actions/runs/46909635395) |
| 게시 OpenAPI | 2026-12-04 KST에 `curl` GET 200, OpenAPI 3.1.0, v1, 112 paths, SHA-256 `5055a424db5741982cffd8f4cfc95a8de0e3623ca9ebf414d04b99c28ad911d6`를 확인했다. 기본정보·현재 소속 권한·평가·인증·실적·수집·제안의 게시 경로와 필드를 대조했다. 출처별 최신 자료 식별과 미발표·자료 없음·실패를 구별하는 사용자용 조회 계약은 확인하지 못했다. [개발 OpenAPI](https://api-test.mate-bid.com/v3/api-docs) |
| 실행 중 서버 버전·실제 응답 | 개발 인스턴스가 실행하는 프론트·백엔드 빌드 식별자는 미확인이다. 실제 계정·회사 업무 API 호출과 변경은 미실행이다. [CUPD 예정 사례](../../../qa/my-company.md#dev-17-readiness-qa) |

### 재개 체크리스트

1. 백엔드의 회사 프로필 계약 담당이 회사 소속 범위에서 읽을 수 있는 계약을 게시하면 최초 행동으로 소유 소스와 개발 Swagger를 대조한다. 출처별 최신 자료의 버전 또는 식별자, 평가연도와 자료 기준일, 적용·관측 시점의 의미를 확인한다. 올해 미발표, 해당 회사 자료 없음, 일시·지속 실패를 분리할 의미와 권한·읽기 전용·결측 처리도 확인한다. 이 기록에서 신규 API의 경로나 필드명은 확정하지 않았다.
2. 정책 승인자와 배너의 노출·해제 조건, KST 연도 경계, 갱신 진입에서 DEV-18에 넘길 동선을 확정한다. 평가연도와 자료 기준일의 null을 보존하고 달력이 바뀌거나 수집이 끝났다는 이유로 자료의 연도나 최신 상태를 올리지 않는 D3를 적용한다. DEV-18의 수집 실행·차이 비교와 DEV-19의 선택 적용은 해당 작업이 소유한다.
3. DEV-08의 화면·기능 계층과 공개 company Repository를 기준으로 수정 파일을 특정한다. `pnpm test`, `pnpm lint`, 구성별 `pnpm build`, `git diff --check`, 실제 Next 브라우저를 계획한다. 모바일 320·390px, 키보드, 로딩·오류와 기존 대시보드 회귀를 포함한다. 실제 통합은 실행 빌드 식별자와 권한별 승인된 합성 자료·기대값·오류 재현·복구 조건으로 공동 QA에서 확인한다. [DEV-08 실제 QA 조건](DEV-08.md#dev-08-verification) · [CUPD 예정 사례](../../../qa/my-company.md#dev-17-readiness-qa)

### 이번 산출물과 전달 기준

- 수정 범위는 이 작업 기록, WBS, 회사 QA의 미실행 기록, 검토 문서다. Markdown 링크·ID·의존성·집계·기준선/이력 보존과 `git diff --check`를 적용한다. 코드·패키지·빌드 변경이 없어 로컬 앱 test/lint/build/Storybook과 DEV-17 제품·mock·HTTP 대역·실제 API QA는 미실행이다. [검증 및 리뷰](../reviews/DEV-17.md#dev-17-readiness-review)
- 이번 사용자의 명시적 Git 승인은 검증된 이 준비 기록의 커밋·PR·CI 확인과 조건 충족 시 정상 병합·로컬 main 동기화에 적용한다. 이번 PR의 Chromatic 월간 한도 예외는 해당 한도가 실패 원인일 때 적용한다. 최종 head의 CI·리뷰·병합은 [작업 브랜치 PR](https://github.com/mate-pjt/mate-frontend/pulls?q=is%3Apr+head%3Adocs%2Fdev-17-freshness-readiness)에서 확인한다.

<a id="dev-17-dev-20-handoff"></a>

### 다음 요구사항 Gate · DEV-20

- P0의 실제 통합 QA·결과 취합과 P1의 상위 후보는 기존 선행을 기다린다. DEV-18·19는 DEV-17의 완료를 기다린다. [WBS](../README.md)에서 POL-12와 DEV-08의 완료를 확인했고, 다음 P2 후보 중 POL-12 D2가 현행 계약으로 지원되는 범위부터 검토하도록 정한 [DEV-20](DEV-20.md#dev-20-pol-12-handoff)을 선정했다.
- 다음 대화의 첫 행동은 지원 중인 시공능력평가액 생성·수정과 기업 인증 3종 직접 수정의 입력·정확 금액·편집 권한·오류 계약 및 실제 QA 조건을 DEV-20 자체 Gate에서 확인하는 것이다. 다른 직접 편집 항목의 계약 선행과 DEV-08의 실제 QA 조건도 확인한다. 이번 작업은 DEV-20의 선정과 인계까지다.

<a id="dev-17-readiness-20261209"></a>

## 2026-12-09 KST · 회사 자료 상태 API 재확인

`profile-data-statuses`는 평가액·인증·공사실적 단위의 상태를 제공한다. `NO_DATA_THIS_YEAR`는 올해 자료가 저장돼 있지 않은 상태다. 연도 전환 배너의 조건인 원천 발표 여부와 최신 자료 식별·저장본 비교는 MATEP-288에서 확인해야 한다. [MATEP-288](https://app.plane.so/mate-pjt/browse/MATEP-288/) · [PR #169](https://github.com/mate-pjt/mate-backend/pull/169) · [백엔드 재점검](../audits/2026-12-09-backend-readiness.md#backend-20261209-remaining)
