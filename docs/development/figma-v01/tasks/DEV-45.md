# DEV-45 · 회사 조건의 명시적 개인 필터 가져오기

[현재 상태·우선순위는 WBS에서 확인](../README.md) · [운영 규칙](../workflow.md) · [기준선](../baseline.md)

## 작업 정의

- 유형: 개발
- 원본 항목: L11
- 선행 작업: [POL-22](POL-22.md) / [DEV-08](DEV-08.md)
- 목적/범위: 결정된 경우 회사 조건을 개인 필터 편집값으로 명시적으로 가져오게 한다.
- 제외: 다른 기능·무관한 리팩터링·의존성 추가·임의 정책 확정. 실제 API 실행/데이터 변경·외부 메시지·커밋/푸시/배포는 기존 승인 범위와 해당 작업 요구사항을 확인한다.
- 착수/재개 조건: 선행 작업의 결과와 현재 요구사항을 확인한 뒤 착수한다.
- 책임: 다음으로 선택된 작업의 실행자. 정책 승인/테스트 자원 담당자는 착수 시 근거와 함께 특정한다. 미확인 담당자를 임의 지정하지 않는다.

## 기준선과 근거

아래는 2026-10-27 보고서 관찰값이다. 현재 구현/배포는 착수 시 다시 확인한다. 코드 경로와 줄 번호는 기준선 위치이며 현재 행 번호가 달라질 수 있다.

### L11 · 개인 필터 조회·수동 적용·계정 저장·초기화·409
- 기준선: UI **구현**, 동작 **구현**, 데이터 **API·mock**. 검증: 계약 테스트·기존 QA 기록.
- 남은 점: 실제 API 재검증 12건 대기; 회사 조건 명시 가져오기/고급 편집은 별도
- Figma: [2991:111897](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2991-111897) / [2991:112500](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2991-112500)
- 소유 소스/기존 기록: [src/components/bids/bid-list-client.tsx:170](../../../../src/components/bids/bid-list-client.tsx)、[src/components/bids/bid-list-client.tsx:207](../../../../src/components/bids/bid-list-client.tsx)、[docs/qa/personal-bid-filter.md:55](../../../../docs/qa/personal-bid-filter.md)

- 이어갈 QA 기록: [personal-bid-filter.md](../../../qa/personal-bid-filter.md). 기존 case ID와 통과/대기/차단 기록을 보존한다.

## 완료 기준

- [ ] 미연결/결측·기존 값 덮어쓰기·취소/수동 적용을 확인한다
- [ ] 저장/초기화·expectedVersion/409·계정 변경·모바일을 검증한다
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

## 2026-11-11 · QA-17 전수 점검 보완

- 근거: [감사 CF-09](../audits/2026-11-11.md#cf-09) · [route/API·출처 인덱스](../audits/2026-11-11.json).
- 범위/소유: reset의 빈 SAVED 교정은 DEV-63에 분리했다. 회사 조건 import는 계속 이 Task/POL-22가 소유한다.
- 추가 완료/재개 기준: 명시적 전체 교체·기존 saved 유지/409·회사 조건 자동 merge 없음과 reset 후 회사 기본값 억제를 서로 구별해 검증한다.
- 이 절은 날짜별 후속 계획이다. 앞선 결정/QA/예외 이력을 대체하지 않으며 제품 구현·실제 업무 API 변경/새 통합 PASS는 없다. 상태는 WBS에서만 관리한다.

<a id="dev-45-pol-22-gate"></a>

## 2026-11-23 · POL-22 정책 인계와 재개 조건

- **선행**은 [POL-22의 사용자 결정](POL-22.md#pol-22-brief)과 [DEV-08 회사 조회](DEV-08.md)다. DEV-08의 배포·합성 자료/권한별 계정 차단을 적용한다. 첫 행동은 선행 상태와 아래 서버 계약을 대조해 DEV-45 자체 요구사항 Gate를 작성하는 것이다.
- **허용할 사용자와 데이터**는 백엔드·정책 소유자가 활성 소속의 역할별/leaf별 가져오기와 희망금액 포함 범위, 회사 합치기 제한을 함께 확인해야 한다. `canImportCompany`의 현행 의미는 회사 원천 존재다. 기능 노출에는 소유 결정과 그 결정을 서버가 적용한다는 근거가 필요하다. 기존 `COMPANY_DEFAULT` 응답의 노출 범위도 소유자 확인 자료로 사용한다.
- **전부 결측 시 기존값 보존**은 현재 소속·투영·권한을 확인하는 변경 경계에서 서버가 보장해야 한다. 현재 POST는 활성 회사의 빈 투영도 `SAVED`로 저장할 수 있다. 전부 결측에서도 기존·미저장 계정 모두에 쓰기가 발생하지 않는 소유 계약과 응답을 먼저 확보한다. 일부 결측은 [필드별 정책](POL-22.md#pol-22-contract)대로 전체 교체를 검증한다.
- **확인 이후 소속 변경**은 화면에서 감지할 수 있는 변경과 서버 도착 전후의 경쟁을 모두 포함한다. 개인 `expectedVersion`만 보내는 현행 POST의 재검사는 서버가 최초로 읽은 소속부터 보호한다. 확인 시점의 회사/소속과 다른 요청을 거절하고 기존 값을 보존하는 서버 경계를 확인한다. 요청 형태와 오류 코드는 자체 Gate에서 소유 계약에 맞춰 정한다.
- **화면**은 전체 교체와 즉시 계정 저장을 명시하고 취소 시 무쓰기를 보장한다. 목록은 저장 뒤에도 같은 URL·표시 조건을 유지하고, 사용자가 `내 맞춤`을 눌러 최신 읽기로 별도 적용한다. 정확한 투영값 미리보기, 목록의 일반 저장 보조행 재도입 및 기존 화면 승인의 신규 적용은 범위 밖이다. 노출 가능한 화면·진입 위치와 권한/빈 값/충돌 상태의 시안·키보드/모바일 기준은 자체 Gate에서 승인 근거를 확인한다.
- **검증**은 [CIMP QA 계획](../../../qa/personal-bid-filter.md#pol-22-company-import-qa)을 사용한다. 현재 프론트/백엔드 실행 식별자·게시 명세·실제 응답을 구분하고, 회사 소속/권한/잠금 상태별 합성 데이터, 전부 결측/부분 결측/전체 투영, 두 탭·복수 계정, 안전한 실패와 개인 저장값·회사 원본의 확인·복구 권한을 확보한다. 미저장 계정의 `null` 버전 복원이 일반 reset으로 가능하다고 가정하지 않는다. QA-10 기존 12차단은 별도다. 이번 인계는 DEV-45 구현, 실제 API 실행 또는 로컬 선행 승인이 아니다.

<a id="dev-45-readiness-20261209"></a>

## 2026-12-09 KST · 확인 회사와 빈 조건 보존 재확인

`confirmedCompanyId`로 확인 시점의 회사를 전달할 수 있고 현재 회사가 다르면 409를 받는다. 전부 빈 투영은 기존 값·버전을 보존하며 저장 행을 새로 만들지 않는다. DEV-08 조회 범위는 완료됐다. 재개할 때 역할·통합 상태별 허용 범위와 `canImportCompany`의 의미를 확인하고, 별도 목록 적용과 CIMP의 실제 권한·복구 조건을 자체 Gate에서 검토한다. Plane 상태는 `In Review`다. [POL-22 인계](#dev-45-pol-22-gate) · [MATEP-290](https://app.plane.so/mate-pjt/browse/MATEP-290/) · [PR #147](https://github.com/mate-pjt/mate-backend/pull/147)

<a id="dev-45-gate-20261211"></a>

## 2026-12-11 KST · 요구사항 Gate와 시작점

- 유형은 개발, 원본은 L11이다. 시작점은 깨끗한 프론트 `main`과 `origin/main`의 `40a728ef4fdee46bf36bc1761c559dae16a43309`다. [POL-22 PR #105](https://github.com/mate-pjt/mate-frontend/pull/105)와 [DEV-08 PR #148](https://github.com/mate-pjt/mate-frontend/pull/148)의 병합을 시작점에서 확인했다. 같은 Task의 기존 브랜치나 미커밋 변경이 없어서 별도 worktree의 `docs/dev-45-company-filter-import-readiness`에서 Gate 결과를 기록한다.
- 2026-11-23 사용자는 전체 교체 확인과 즉시 계정 저장, 목록의 별도 적용, 전부 결측이면 기존값 보존, 권한 경계 확인 전 노출 보류를 확정했다. 2026-12-11 사용자는 GitHub 백엔드·개발 Swagger·Plane 직접 대조를 요청했고 DEV-45 범위의 검증·리뷰·커밋·push·PR·CI·조건부 병합·로컬 fast-forward와 이번 PR의 Chromatic 월간 한도 예외를 승인했다. 기능 노출은 POL-22의 조건을 따르고, 실제 업무 API·합성 계정 변경 및 복구 승인은 공동 QA에서 범위를 확인한다. [POL-22 사용자 결정](POL-22.md#pol-22-brief) · [공동 QA](../README.md#frontend-first-20261126)
- 제품 성공 기준은 승인된 회사·역할·통합 상태에서 확인한 뒤 1회만 전체 교체하고, 취소·전부 결측·확인 회사/버전 충돌·권한 거절 시 개인값을 보존하는 것이다. 목록 URL에 적용하는 행동은 기존 `내 맞춤`으로 분리한다. 계정 변경·저장/초기화·모바일 키보드와 [CIMP 정상·실패 사례](../../../qa/personal-bid-filter.md#pol-22-company-import-qa)를 검증 대상으로 삼는다.
- 확인한 프론트 패턴은 [목록의 최신 개인 필터 적용](../../../../src/components/bids/bid-list-client.tsx)과 [적용 수명 관리](../../../../src/features/bid-notice-filters/apply-controller.ts), [개인 필터 Repository 공개 진입점](../../../../src/data/personal-filters/client.ts) 및 [HTTP](../../../../src/data/personal-filters/http-repository.ts)/[mock](../../../../src/data/personal-filters/mock-repository.ts)의 GET·PUT·reset이다. 목록 화면의 계정 저장 도구 재도입, 정밀 미리보기, 회사 원본 수정, 고급 필터 편집은 별도 범위다. [데이터 접근 규칙](../../../ai-context/data-access.md)
- 첫 행동은 소유 GitHub·중앙 ADR·테스트 Swagger·Plane의 계약을 대조해 회사 변경·빈 투영·권한을 분리하는 것이다. 권한 조건이 미충족이면 제품 설계 Gate에서 멈추고 WBS, 이 기록, QA 실행 조건, 검토 근거를 정리한다. 검증은 문서 링크·앵커와 기준선 79개, Task 상태 및 선행, 기존 QA·원본 보존, Markdown 표와 `git diff --check`, read-only verifier, `ai-review` 순으로 한다.

<a id="dev-45-contract-20261211"></a>

## 2026-12-11 KST · 현재 계약과 재개 조건

| 근거 | 재확인 결과 |
| --- | --- |
| 소유 정책 | 중앙 [Accepted ADR-0014](https://github.com/mate-pjt/mate-docs/blob/0d5f92909871b75ab8376fb24206ad286fdc4a01/docs/decisions/ADR-0014-separate-personal-bid-filter-from-company-profile.md#L35-L49)는 명시적 전체 교체, 전부 결측 보존, 확인한 회사 불일치 거절을 담고 있다. 웹 노출에는 2026-11-23 사용자가 확정한 [POL-22 D2](POL-22.md#pol-22-brief)를 적용한다. |
| 백엔드 소스 | `dev` `f246c5a4610d2a7e26437e566bd7bf00787b1e6c`에서 `confirmedCompanyId`가 선택 양수다. POST는 현재 활성 소속으로 회사를 잠근 뒤 활성 소속을 다시 확인한다. 확인한 회사 불일치나 잠금 뒤 소속 상실·회사 변경은 409 `C007`이다. 일치한 회사의 투영이 전부 비고 개인 버전이 일치하면 값과 버전을 그대로 반환하고 첫 행을 생성하지 않는다. 빈 투영에서도 개인 버전이 다르면 409다. 일부 값이 있으면 개인 필터만 전체 교체한다. [서버 서비스](https://github.com/mate-pjt/mate-backend/blob/f246c5a4610d2a7e26437e566bd7bf00787b1e6c/mate-api/src/main/java/kr/co/mate/mate_api/application/service/bid/personalfilter/PersonalBidNoticeFilterService.kt#L72-L101) · [백엔드 PR #147](https://github.com/mate-pjt/mate-backend/pull/147) |
| 역할·통합·금액 | 최신 소스에서 GET의 `canImportCompany`는 활성 소속의 회사 원천이 있는 경우 참이다. POST는 활성 소속을 확인하고, 회사에서 읽은 희망금액을 지역·활성 업종과 함께 투영한다. 전부 빈 투영도 회사 원천이 있으면 참을 반환할 수 있다. 회사 희망금액을 직접 조회하는 별도 서비스는 전체 권한 집합을 검사한다. [GET과 POST](https://github.com/mate-pjt/mate-backend/blob/f246c5a4610d2a7e26437e566bd7bf00787b1e6c/mate-api/src/main/java/kr/co/mate/mate_api/application/service/bid/personalfilter/PersonalBidNoticeFilterService.kt#L40-L101) · [회사 원천 조회](https://github.com/mate-pjt/mate-backend/blob/f246c5a4610d2a7e26437e566bd7bf00787b1e6c/mate-api/src/main/java/kr/co/mate/mate_api/adapter/out/persistence/bid/personalfilter/CurrentCompanyBidNoticeFilterSourceQueryPersistenceAdapter.kt#L21-L54) · [희망금액 권한](https://github.com/mate-pjt/mate-backend/blob/f246c5a4610d2a7e26437e566bd7bf00787b1e6c/mate-api/src/main/java/kr/co/mate/mate_api/application/service/companypreference/CompanyBidNoticePreferenceService.kt#L29-L45) |
| GitHub 후속 근거 | `dev`의 가져오기 서비스 변경 이력과 PR #147의 범위·변경 파일·검토 기록, ADR 갱신 PR #40을 대조했다. 두 PR은 확인 회사와 빈 조건 보호를 반영한다. PR #147은 권한·통합 중 제한·희망금액 정책을 범위 밖으로 명시한다. [PR #147과 검토](https://github.com/mate-pjt/mate-backend/pull/147#issuecomment-7308812889) · [중앙 ADR PR #40](https://github.com/mate-pjt/mate-docs/pull/40) |
| Plane 본문·댓글·선행 | MATEP-290은 `In Review`다. 12월 4일 백엔드 담당자 기록은 현행 동작을 활성 소속이면 가져오기 허용, 통합 중 허용, 희망금액 포함으로 설명하고 세부 정책 결정을 남겼다. 선행 MATEP-166은 개인 필터의 회사 투영·전체 교체, MATEP-62는 별도 회사 선호 금액의 저장·조회·수정을 소유한다. 세 작업과 관련 검색에서 가져오기의 최종 권한표를 확인하지 못했다. [MATEP-290](https://app.plane.so/mate-pjt/browse/MATEP-290/) · [MATEP-166](https://app.plane.so/mate-pjt/browse/MATEP-166/) · [MATEP-62](https://app.plane.so/mate-pjt/browse/MATEP-62/) |
| 배포 기록 | 위 백엔드 `dev` SHA의 GitHub Actions에서 `verify`, `publish`, `Deploy immutable image to test` 성공을 확인했다. 운영 배포 job은 skipped다. [CI #48304415478](https://github.com/mate-pjt/mate-backend/actions/runs/48304415478) |
| 게시 개발 Swagger | UI와 OpenAPI GET 200, OpenAPI 3.1.0/v1, 122개 경로, 본문 SHA-256 `f44db44570da8bb02fd436017a2849f626b119f690f71333a9aa975a215d506e`다. POST 요청의 nullable `expectedVersion`, 선택 `confirmedCompanyId`와 200·400·401·403·404·409·500 설명을 확인했다. 200 예시는 기존값 보존과 미저장 기본값을, 409 예시는 확인 회사 불일치를 다룬다. 가져오기 403 설명은 출처·인증 계정 상태를 다룬다. 별도 회사 희망금액 GET/PATCH는 전체 권한을 요구하고 통합 검토의 읽기 전용 구성원 접근을 제한한다. 가져오기의 역할·통합·희망금액 허용표와 GET 표시의 연동 계약은 게시 명세에서 미확인이다. [Swagger UI](https://api-test.mate-bid.com/swagger-ui/index.html) · [OpenAPI](https://api-test.mate-bid.com/v3/api-docs) |
| 실행 중 버전·실제 응답 | 실행 프로세스의 SHA/이미지 digest 미확인, 인증된 업무 조회·변경 0건이다. PR #147의 네 가지 화면 증거는 임시 참조 웹·격리 합성 서버의 과거 기록이며 회사 일치/불일치 시연에는 요청 값을 별도로 제공했다. 이번 프론트의 동작과 실제 CIMP는 검증 대상에 남는다. |
| Figma·현재 화면 | L11의 [2991:111897](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2991-111897)·[2991:112500](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2991-112500)은 기존 개인 필터의 기준선이다. 목록 도구의 [2048:58606](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2048-58606)·[2098:65429](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2098-65429)은 기존 `내 맞춤`과 기본 도구 유지의 근거다. 해당 프레임과 과거 대조 범위에서 새 진입·확인·결측·권한·충돌 상태에 대한 화면 승인은 미확인이다. 전체 교체와 별도 적용은 동작 정책으로 이미 확정됐다. [프레임별 기존 대조](POL-22.md#pol-22-sources) · [DEV-09 화면 결정](DEV-09.md#dev-09-ui-cleanup-brief) |

**재개에 필요한 결정과 근거**는 현재 활성 소속의 허용 역할·세부 권한, 회사 통합 중 제한, 희망금액 노출 범위를 백엔드·정책 소유자가 확정한 기록이다. `canImportCompany`가 실제 요청 허용 및 기존 `COMPANY_DEFAULT`의 금액 접근과 어떻게 맞물리는지, 허용·거절 기준이 쓰기 시 서버에서 강제되는지 확인한다. 확인한 소속을 회사 ID로 유일하게 묶을 수 있는지와 같은 회사 안에서 소속·권한이 바뀌면 어떻게 처리하는지도 소유 계약에 남긴다. 사용자 요청에 따라 세 소유 출처를 직접 대조했다. 추천은 POL-22 D2에 따라 노출을 보류하는 것이다.

재개 첫 행동은 확정된 허용표와 적용 소스·게시 명세를 대조하는 것이다. 이어서 권한이 확인된 회사/소속 ID와 개인 버전의 확인 경계, 승인된 진입 화면·상태, [CIMP 실행과 복구 조건](../../../qa/personal-bid-filter.md#dev-45-cimp-readiness)을 자체 제품 Brief에서 정한다. 승인된 합성 계정·사례와 양측 실행 식별자는 공동 QA에서 확보한다.

| 2026-12-11 체크포인트 | 근거·후속 |
| --- | --- |
| 개발 요구사항 Gate | 회사 변경 거절과 전부 결측 보존은 소유 소스·명세에서 확인했다. POL-22 D2의 정책·서버 적용 근거가 남아 제품 설계·구현은 차단이다. 소유 근거와 화면 승인을 다시 확인할 때 재개한다. |
| 구현 및 QA | 제품 코드, 테스트 코드, 설정 변경은 0건이다. Next/브라우저·mock·HTTP 대역·실제 CIMP는 미실행이다. CIMP 10건의 원래 실행 판정과 QA-10의 실제 0통과·12차단은 [개인 필터 QA](../../../qa/personal-bid-filter.md#dev-45-cimp-readiness)에 남긴다. |
| 문서 검증·리뷰 범위 | [문서 검증과 Review Gate](../reviews/DEV-45.md#dev-45-review)는 이번 차단 근거와 인계 문서를 판정한다. 제품 완료 기준은 재개 후 검증한다. |

<a id="dev-45-handoff"></a>

## 2026-12-11 KST · 다음 작업 인계

- P0은 공동 QA와 QA-16 선행을 기다리고, P1의 기존 차단에는 새 재개 근거가 기록되지 않았다. 앞선 P2의 회사 정보·서류 조건을 적용하면 [DEV-37](DEV-37.md#dev-37-readiness-20261209)이 다음 재개 검토 대상이다. [DEV-35 PR #154](https://github.com/mate-pjt/mate-frontend/pull/154)가 시작 main에 반영돼 직접 선행을 충족했고 [백엔드 PR #161](https://github.com/mate-pjt/mate-backend/pull/161)이 원본 회사의 `rejectionReason` 조회 계약을 제공한다. DEV-37의 기존 차단은 자체 Gate에서 다시 판정한다. [WBS 선정 규칙](../workflow.md#next-task-selection)
- 다음 첫 행동은 POL-16 D3의 사건 전체 거절과 원본 제안 `DECLINE`을 구분하고, G03·`rejectionReason`의 양측 권한·결측·기한 및 MERGE-13~16 준비 조건을 DEV-37의 Brief에서 대조하는 것이다. 이번 범위는 선정과 인계까지다. [DEV-37 재개 근거](DEV-37.md#dev-37-readiness-20261209) · [기존 회사 통합 QA](../../../qa/company-merge.md#pol-16-merge-qa)

<a id="dev-45-delivery"></a>

## Git 전달 범위

- 2026-12-11 사용자의 [이번 승인](#dev-45-gate-20261211)을 문서 검증과 리뷰를 통과한 차단·재개 기록의 전달에 적용한다. [이번 PR의 최종 head·CI·리뷰·병합 기록](https://github.com/mate-pjt/mate-frontend/pulls?q=is%3Apr+head%3Adocs%2Fdev-45-company-filter-import-readiness)에서 문서의 main 반영을 확인한다. Chromatic 예외는 이번 PR의 월간 한도 문제에 적용된다. 제품 구현과 실제 CIMP는 위 재개 조건을 따른다.

<a id="dev-45-retired"></a>

## 2026-12-11 KST · 사용자 폐기 결정

- 사용자는 현행 웹의 `내 맞춤` 조회·목록 적용을 확인한 뒤 “보류가 아니고 폐기할 순 없니?”라고 요청했다. 이를 DEV-45의 별도 회사 조건 가져오기·계정 필터 전체 교체를 웹 실행 범위에서 철회하는 결정으로 적용한다. 이후 선정 상태는 [WBS](../README.md)가 관리한다.
- 전체공고의 기준은 Figma의 단일 [`내 맞춤` 버튼](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=2991-44775)과 서버 조회 응답의 목록 적용이다. 백엔드는 개인 저장값을 우선하고, 저장값이 없으면 활성 소속 회사의 지역·활성 업종·희망금액을 투영한다. 프론트는 최신 GET에 받은 값을 목록에 적용한다. 사용자가 앞서 승인한 읽기 전용 팀원의 개인 공고 검색용 희망금액 범위는 당시 결정으로 남긴다. [프론트 조회·적용](../../../../src/components/bids/bid-list-client.tsx) · [백엔드 조회](https://github.com/mate-pjt/mate-backend/blob/f246c5a4610d2a7e26437e566bd7bf00787b1e6c/mate-api/src/main/java/kr/co/mate/mate_api/application/service/bid/personalfilter/PersonalBidNoticeFilterService.kt#L40-L53)
- POL-22의 당시 저장 정책, 확인 회사·빈 조건 보호를 기록한 PR #162, L11 매핑과 [CIMP 10건](../../../qa/personal-bid-filter.md#dev-45-retirement-qa)의 시나리오·미실행 결과를 보존한다. Figma 화면을 복원한 뒤 별도로 실행한 루프백 브라우저 검증의 도구 출력에서 `내 맞춤` 클릭이 GET과 목록 적용으로 이어지고 가져오기 POST 0건·개인 버전 유지임을 확인했다. 실제 개발 서버의 인증 업무 호출과 CIMP 통합 검증은 미실행이다.
- 시작점은 깨끗한 main과 origin/main의 `0242832126678c161f507563817f8e0ed064b31e`다. 중간 UI와 API 어댑터를 작성했던 `feat/dev-45-company-filter-import`의 미커밋 초안은 기존 작업트리에 보존했다. 이번 Git 전달은 승인된 Task의 폐기·QA·인계 문서에 적용한다. [폐기 문서의 검토](../reviews/DEV-45.md#dev-45-retirement-review) · [폐기 기록 전달 PR](https://github.com/mate-pjt/mate-frontend/pulls?q=is%3Apr+head%3Adocs%2Fdev-45-retire-company-filter-import)
- 다음 작업은 기존 인계 후보 DEV-37이다. DEV-35가 main에 반영됐고 원본 회사가 거절 사유를 읽는 계약이 게시됐다. 첫 행동은 사건 전체 거절과 원본 제안 거절을 구분하고 G03 및 양측 조회 권한·결측·기한을 기존 MERGE-13~16에 대조하는 것이다. DEV-37의 요구사항 확인은 해당 작업에서 진행한다. [선정과 첫 행동](#dev-45-handoff)
