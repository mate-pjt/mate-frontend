# DEV-17 요구사항 확인 기록 검토

<a id="dev-17-readiness-review"></a>

## 대상

- 2026-12-04 KST, 기준 `ea91acc249c30bc72c0a54cf945da67cab810459`. [DEV-17 원본 기준과 사용자 결정](../tasks/DEV-17.md#dev-17-readiness-20261204) · [WBS](../README.md) · [회사 QA](../../../qa/my-company.md#dev-17-readiness-qa)
- 검토할 범위는 읽기 계약 조사와 차단·재개·다음 선정의 Markdown 기록이다. DEV-17 제품과 CUPD 실제 API 통합의 완료 기준은 계속 적용한다.

## Context Audit Report

### 결론

`WARN`. 시작 기준의 WBS 요약 숫자가 상태 행과 어긋났다. 이 diff에서 WBS 집계를 동기화한다.

### 확인한 코드베이스 사실

실제 package scripts는 `dev`, `build`, `start`, `lint`, `test`, `test:watch`, `storybook`, `build-storybook`이다. pnpm 11.3.0, lockfile 9.0, `.nvmrc`의 Node 22.20.0과 설치본을 확인했다. 작업 셸의 기본 Node는 26.5.0이었다.

### 문서별 정합성 점검

| 문서 | 확인 결과 |
| --- | --- |
| `base.md` | 패키지·scripts·고정 실행 버전이 현행 파일과 일치한다. |
| `architecture.md` | 회사 화면·기능 계층·데이터 경계와 DEV-08의 읽기 흐름이 관련 소스와 일치한다. |
| `data-access.md` | 공개 진입점, 7개 그룹과 고정 snapshot, 배포 guard, 회사 조회 권한·계정 수명, 업로드 핸들 경계를 확인했다. DEV-17은 데이터 흐름을 변경하지 않았다. |
| `plan.md` | 현재·다음·상태의 권한은 WBS에 있다. U01의 79개 원본 연결과 날짜별 이력은 기존 구조를 따른다. |
| `harness.md` | 사용한 스킬과 read-only verifier 역할·순서를 확인했다. |
| `ai-failures.md` | 명세와 실제 wire를 구별하는 기존 실패 방지 기록을 적용했다. 추가할 새 반복 실패는 확인되지 않았다. |

### 발견된 불일치

- **Minor**. 시작 WBS의 요약은 완료 73·차단 23·대기 16·보류 2였고, 당시 상태 행은 완료 74·차단 22·대기 15·준비 1·보류 2였다. 이번 문서에서 DEV-17·20 전환 후 상태 행을 다시 집계했다. WBS의 숫자 동기화는 자동 수정 가능하다. [WBS](../README.md)

### 개발자 확인 필요 사항

- 읽기 계약의 소유 근거를 받은 뒤 배너 노출·해제와 갱신 진입의 제품 기준을 결정한다. 12월 4일 답변으로 계약 확보 전 DEV-17의 재개를 기다리는 결정이 확정됐다.

### 추천 수정 방향

- 재개 시 출처별 상태와 최종 저장 자료를 대조하는 조회 계약을 우선 확인한다. 기존 DEV-08의 실제 통합 대기와 CUPD 미실행 이력을 보존한다.

## 검증

| 명령·증거 | 결과 |
| --- | --- |
| `python3 /tmp/mate-dev-17.vilsBi/validate_docs.py` | Markdown 네 파일의 변경 범위·링크와 앵커, 원본 79개·기준선/연결표 5파일 보존, WBS 114개·의존성 156개·순환 없음·집계 일치·다른 상태 행 보존, CUPD 미실행과 기존 QA 이력을 확인했다. |
| `git status --short --branch`, `git diff`, `git diff --check` | 시작 작업트리가 깨끗했고 문서 네 파일만 바뀌었다. 공백 오류가 없다. |
| Figma 지정 프레임·`curl` GET OpenAPI·GitHub 소스/배포 대조 | 두 배너 시안과 현행 읽기·수집 계약의 범위를 확인했다. 소스, 배포, 게시 명세를 각각 기록했다. 실행 중 서버 버전은 미확인이다. |
| 로컬 앱 test/lint/build/Storybook과 제품 QA | 실행 소스·패키지·빌드 변경이 없어 앱 명령을 생략했다. DEV-17 브라우저·mock·HTTP 대역·실제 업무 통합은 미실행이다. |

## Documentation Update Check

- WBS와 DEV-17 기록에 결정·재개·DEV-20 인계를 남기고 회사 QA에 CUPD 미실행을 연결했다. 원본 ID 매핑·앱 구조·데이터 계약·패키지·하네스·공통 계획의 변화가 없어 `coverage.md`, 기준선과 `docs/ai-context`는 그대로 적용한다.

## 독립 verifier

- **문서 범위 PASS**. 기준 `ea91acc`의 Markdown 네 파일을 리뷰했다. Blocker·Major가 없었다. Minor 한 건을 받아, 작업 기록에서 내부 Bearer 인증의 보고서 적재와 회사 사용자의 수집 요청을 구분했다.
- 문서 검증과 소스·게시 OpenAPI의 112 paths 및 지문을 독립 확인했다. DEV-17의 계약과 CUPD 실제 통합은 각각 재개 대기와 미실행으로 판정했다.
- 보완과 검토 결과를 포함한 최종 diff의 재검토 및 Git 결과는 이 작업의 PR에서 확인한다. [작업 브랜치 PR](https://github.com/mate-pjt/mate-frontend/pulls?q=is%3Apr+head%3Adocs%2Fdev-17-freshness-readiness)

## AI Review

### 1. 리뷰 요약

사용자 결정대로 DEV-17의 요구사항 Gate 결과와 재개 조건을 기록했다. DEV-20은 선정·첫 행동까지 반영했다. 판정은 문서 변경에 적용한다.

### 2. 발견된 문제

Blocker·Major 없음. 최초 검토의 Minor 한 건인 내부 적재와 사용자 수집 권한의 표현을 소스 근거에 맞게 보완했다.

### 3. 누락된 검증

실행 빌드 대응과 실제 권한·응답, KST 연도 경계와 두 시안의 브라우저 동작은 재개 후 검증할 항목이다. 실제 통합 예외는 적용하지 않았다.

### 4. 문서 갱신 필요 여부

WBS·DEV-17 작업 기록·회사 QA·이 리뷰의 갱신을 확인했다. 기존 연결표와 선행 QA의 상태·근거를 보존했다.

### 5. 개발자 확인 필요

읽기 계약 제공 후 배너 노출·해제 및 갱신 진입의 승인이 필요하다. 이번 문서 확인과 전달에 필요한 사용자 결정은 12월 4일 답변을 반영했다.

### 6. 추천 수정 방향

백엔드가 사용자용 읽기 계약을 게시하면 출처별 최신 식별자, 연도·기준일, 미발표·회사 자료 없음·실패와 권한을 대조해 DEV-17을 재개한다.
