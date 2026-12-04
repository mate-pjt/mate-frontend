# DEV-20 요구사항 확인 기록 검토

<a id="dev-20-readiness-review"></a>

## 대상

- 2026-12-04 KST, 비교 기준 `ebb5904b13e89083a18417ba022ac6c1154214ff`. 사용자 선택에 따른 회사 정보 일괄 저장 계약 대기, 현재 단건 계약과 U03의 시안, 실제 QA 미실행, DEV-35 인계를 담은 Markdown diff를 검토한다. [사용자 결정과 확인 근거](../tasks/DEV-20.md#dev-20-readiness-20261204) · [WBS](../README.md) · [회사 QA](../../../qa/my-company.md#dev-20-readiness-qa)

## Context Audit Report

### 결론

`PASS`. 이번 확인에 필요한 패키지·회사 조회 구조·하네스와 문서 기준이 일치한다.

### 확인한 코드베이스 사실

현재 `package.json`은 pnpm 11.3.0과 `dev`, `build`, `start`, `lint`, `test`, `test:watch`, `storybook`, `build-storybook`을 정의한다. lockfile은 9.0이고 `.nvmrc`는 Node 22.20.0을 지정한다. 기본 셸의 Node 26.5.0과 별도로 지정 버전 설치본이 있다.

### 문서별 정합성 점검

| 문서 | 결과 |
| --- | --- |
| `base.md` | 도구·scripts·고정 Node 버전을 현행 파일에서 확인했다. |
| `architecture.md` | `/my/company`에서 기능 계층과 company Repository를 통해 평가·인증을 독립 조회하는 DEV-08의 구조와 일치한다. |
| `data-access.md` | 7개 공급원과 고정 설정, 운영 mock 거부, 회사 공개 진입점, 세션·권한과 정확한 금액 매핑의 경계를 확인했다. 이 기록으로 데이터 흐름을 변경하지 않았다. |
| `plan.md` | WBS가 현재·다음·상태를 관리한다. U03을 포함한 79개 원본 항목의 연결과 날짜별 이력을 보존했다. |
| `harness.md` | `feature-workflow`, `context-audit`, `ai-review` 및 read-only verifier 정의와 이번 순서를 확인했다. |
| `ai-failures.md` | 외부 자료에서 필요한 필드만 추출하고 게시 명세·실제 응답을 따로 판단하는 기존 기준을 적용했다. 새 기록으로 분리할 반복 실패는 확인되지 않았다. |

### 발견된 불일치

선별한 구현·AI 컨텍스트에서 신규 불일치가 없다. DEV-20의 11월 13일 명세 관찰은 이력으로 두고, 현재 게시된 필수·nullable 키와 소스의 추가 검증을 날짜를 붙여 기록했다.

### 개발자 확인 필요 사항

일괄 계약을 확보하면 실제 반영 단위·실패와 충돌·정확한 금액 보존·시안 범위를 확인한다. 현재 문서 감사에 필요한 추가 결정은 없다.

### 추천 수정 방향

DEV-20 재개 조건은 작업 기록과 WBS에 두고, 새로운 조회·저장 구조가 확정되면 대응하는 데이터 접근 문서를 함께 갱신한다.

## 문서 검증과 Documentation Update Check

- `git diff --check`와 Markdown의 변경 링크·앵커, WBS 114개 상태·선행, 원본 79개 ID와 U03·G02 연결, 과거 Task·QA 기록 보존을 검사했다. 기존 전체 CUPD 18건 미실행·CDASH 실제 0통과·12차단을 유지한다.
- WBS, DEV-20 기록, 회사 QA의 재개 항목 및 이 검토 문서를 갱신했다. 원본·연결표는 그대로 사용할 수 있다. 실행 소스·패키지·scripts·도구·하네스·소유 구조 변화가 없어 `base.md`, `architecture.md`, `data-access.md`, `plan.md`, `harness.md`, `ai-failures.md`는 기존 역할을 따른다.
- 로컬 `pnpm test`, `pnpm lint`, `pnpm build`, `pnpm build-storybook`, 제품 브라우저, mock, HTTP 대역은 이번 Markdown 작업에 미실행이다. 실제 API는 승인된 회사·계정·변경·복구 조건을 갖춘 공동 QA에서 확인한다.

## 독립 검증

- 최초 read-only verifier는 `PASS`로 판정했다. 네 문서 diff의 링크·상태·기준선과 실제 QA 이력, Figma 세 상태, 고정 소스·개발 명세·배포 이력·선행 커밋을 확인했다. Blocker·Major는 없었다.
- Minor 한 건을 보완했다. 인증 행이 부재하거나 비활성이면 기대 버전 `0`이고, 활성 행에는 조회한 정확한 버전이 필요하다. 작업 기록과 CUPD-12에 적용했다. [서버 인증 정책](https://github.com/mate-pjt/mate-backend/blob/d0e9e791555f2e29fc6c519fa6bb7f1cede24bee/mate-api/src/main/java/kr/co/mate/mate_api/domain/companyprofile/CompanyCertificationManualPolicy.kt#L18)
- 보완을 포함한 네 파일을 재검토 대상으로 제출한다. 최종 전달 대상의 리뷰 결과는 PR 검증 근거에도 남긴다. [작업 브랜치 PR](https://github.com/mate-pjt/mate-frontend/pulls?q=is%3Apr+head%3Adev-20%2Fcompany-profile-edit)

## ai-review

### 1. 리뷰 요약

현재 단건 계약을 확인하고 일괄 저장 계약 확보 뒤 진행한다는 사용자 결정과 재개 조건을 기록했다. DEV-35는 선택 이유와 다음 행동을 연결했다. 문서 검토 판정은 `PASS`다.

### 2. 발견된 문제

인증 버전 설명의 Minor 한 건을 수정했다. 재검토에서 미해결 Blocker·Major·Minor가 없다. 제품의 U03 완료 기준과 실제 통합 조건은 DEV-20 재개에 적용한다.

### 3. 누락된 검증

일괄 저장의 정확 금액·버전·충돌을 포함한 앱 동작, 모바일·키보드, 실행 버전과 실제 권한별 응답은 재개 후 검증할 사례다. 게시 명세 확인은 완료했고 업무 API 통합은 실행 0건이다.

### 4. 문서 갱신 필요 여부

DEV-20 작업·회사 QA·WBS·이 검토에 결정과 확인 수준을 반영했다. 원본 ID·QA 증거·과거 승인과 변경 전 제품 범위를 보존했다.

### 5. 개발자 확인 필요

제공된 일괄 계약에서 저장 필드·권한·버전·실패 단위와 안전한 실제 QA 조건을 재개 Gate에서 확인한다. 이번 문서 전달에 추가 확인은 없다.

### 6. 추천 수정 방향

일괄 계약이 게시되면 지원 필드와 한 번의 저장 결과를 먼저 대조한다. 사용자 승인 순서에 따라 로컬 구현 검증과 Git 전달을 적용하고 실제 확인은 공동 QA 기록에 추가한다.
