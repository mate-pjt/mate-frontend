# DEV-14 · 날짜 재개 점검 검증과 리뷰

<a id="dev-14-20261126-review"></a>

## 범위

2026-11-26 KST, 기준 `8fa56394b02d8c244904d4c17e7b560a04aac830`부터의 WBS, DEV-14 작업 기록, 상세 QA 및 이 리뷰 문서의 변경을 검토한다. 대상은 사용자가 지정한 날짜 범위의 재개 점검이다. [실행 범위와 결과](../tasks/DEV-14.md#dev-14-20261126-resume-check) · [상세 QA](../../../qa/bid-detail.md#dev-14-20261126-date-qa)

## 검증

| 명령 또는 확인 | 결과와 적용 범위 |
| --- | --- |
| `git fetch origin main`, `git merge --ff-only origin/main`, `git status --short --branch` | 깨끗한 시작 기준과 POL-09·인계 PR #140의 main 반영을 확인했다. |
| `git ls-remote`, `gh api` | 현행 백엔드 dev/main과 중앙 정책 소스, 변경 포함 관계, 최신 테스트 배포 성공을 확인했다. |
| `curl`, `shasum -a 256` | 공개 Swagger와 OpenAPI HTTP 200, OpenAPI 지문과 고정 소스 일치. 공개 상태·버전 경로 두 곳 HTTP 404와 응답의 버전 헤더 미확인을 기록했다. |
| `curl`, `jq --stream`, `python3` | 공개 목록 `ALL` 42행과 공고 단위 첫 100행 중 고유 추가 98행의 상세 140건 HTTP 200. 날짜 상태와 키, 유형·scope의 집계를 검토했다. 결과는 [상세 QA](../../../qa/bid-detail.md#dev-14-20261126-date-qa)에 있다. |
| Figma MCP 프레임·레이어 메타데이터 | 공사 로그인 전과 인증 회사 로그인 후의 날짜 라벨 확인. 현행 모델·매퍼·표시 코드와 대조했다. |
| Python 문서 검사, `git diff --check HEAD` | PASS. 변경 링크 49개·앵커·표 형식, WBS 114개·선행 156개와 의존성 DAG, 원본 79개, 범위와 기존 기록 보존을 검증했다. 공개 응답에서 추린 비식별 값의 집계도 확인했다. |
| `node -v`, `pnpm -v`, `package.json` | 프로젝트 기준 Node 22.20.0, pnpm 11.3.0에서 작업 가능함을 확인했다. 현재 패키지 스크립트를 검토했다. |

로컬 `pnpm test`, `pnpm lint`, `pnpm build`, `pnpm build-storybook`는 실행 입력에 영향이 없는 Markdown 변경이라 미실행이다. 제품 브라우저·mock·HTTP 대역·인증과 실제 업무 변경은 미실행이다. 공개 상세 응답의 일부 조건을 관찰했으며 SUPP 및 QA-03 사례의 판정은 유지한다. Python `urllib` 요청은 HTTP 403, 기본 `curl`은 명세 HTTP 200을 받았다. `curl`로 받은 명세의 고정 소스 동일 지문을 확인했다. Aside 브라우저 연결은 확보하지 못했다.

## Documentation Update Check

- [WBS](../README.md)와 [작업 기록](../tasks/DEV-14.md)은 날짜 확인 근거와 남은 Gate, 다음 후보 판단을 갱신한다. [상세 QA](../../../qa/bid-detail.md)는 SUPP 관찰만 추가하고 QA-03의 실제 1통과·8차단 이력을 보존한다.
- `coverage.md`와 79개 기준선은 매핑·범위 변경이 없어 유지한다. `base.md`는 패키지·실행 명령, `architecture.md`와 `data-access.md`는 Repository·DTO·컴포넌트, `plan.md`와 `harness.md`는 공통 계획·흐름의 변경이 없어 유지한다. 과거 정책과 기록의 당시 결과를 보존한다. `ai-failures.md`에 추가할 신규 구현·검증 실패 이력은 확인되지 않았다.

## Context Audit Report

### 결론

PASS. 이번에 확인한 범위의 현재 코드와 공통 문서에 사실 불일치는 발견되지 않았다. 날짜 wire가 바뀐 시점과 프론트가 아직 호환 필드를 사용하는 현재 상태를 작업 기록에 연결했다.

### 확인한 코드베이스 사실

패키지·lockfile과 기준 Node 버전, 공개 Repository 진입점·상세 mapper·React 표시 모델, mock과 데이터 구성, Figma WBS 및 harness 파일을 확인했다.

### 문서별 정합성 점검

| 문서 | 확인 결과 |
| --- | --- |
| `base.md` | Next 16.2.9, React 19.2.4, Vitest 4.1.11, pnpm 11.3.0, lockfile 9.0 및 명시된 8개 스크립트가 일치한다. |
| `architecture.md` | App Router, 상세 모델·컴포넌트 및 서버 조회 구조가 문서와 일치한다. |
| `data-access.md` | `bids/server.ts` 경계, 7개 공급원과 hybrid 구성, 빌드 snapshot·운영 mock guard, DTO와 mock 탭·계정 격리·업로드 핸들의 관찰과 모순이 없다. |
| `plan.md` | WBS가 현행 상태를 소유한다. POL-09의 11월 13일 관찰과 현재 공개 데이터 확인은 각 날짜 근거에 연결됐다. |
| `harness.md` | 세 Skill과 `verifier.toml`, placeholder config 및 작업 흐름을 확인했다. |
| `ai-failures.md` | 과거 배포 이력·실제 응답 오독과 도구 원문 출력의 예방 규칙을 적용했다. |

### 발견된 불일치

공통 문서의 Major·Minor 사실 불일치 없음. 과거 Swagger 키 관찰과 현행 키 대응은 DEV-14 기록에 남겼다.

### 개발자 확인 필요 사항

실행 버전 대응, 표본과 독립 기대값, 표시 용어 및 날짜 선행 여부는 제품 Gate의 확인 사항이다. [재개 조건](../tasks/DEV-14.md#dev-14-20261126-resume-criteria)

### 추천 수정 방향

이번 점검 증거를 WBS·Task·QA에 남긴다. 제품 요구사항은 위 조건이 충족된 뒤 확정한다.

## 읽기 전용 verifier

**결과** 날짜 재개 점검 문서 범위 PASS.

- **요약** 독립 verifier가 사용자 요구, POL-09와 WBS, 현행 DTO·mapper·화면, package scripts와 네 문서의 diff를 확인했다.
- **발견된 문제** Blocker·Major 없음. Minor 1건으로 기존 SUPP-09의 독립 Figma·브라우저 범위를 명시하라는 지적이 있었다. Task의 참조를 SUPP-01~09로 바로잡고 상세 QA에 SUPP-09를 추가했다.
- **검증** `git status`, 기준 SHA 대비 `git diff`, `git diff --check HEAD`, Python 문서 검사 및 독립 140건 집계가 통과했다. 앱 스크립트와 제품 브라우저 미실행은 위 검증 범위에 기록했다.
- **문서 갱신** WBS·Task·QA·리뷰 기록과 기존 79개 기준선, 114개 작업·156개 선행, 기존 QA·제품 소스의 범위를 확인했다.
- **검토 유효 범위** 네 문서의 diff에 적용한다. SUPP-09와 리뷰 기록을 반영한 뒤 같은 범위의 문서 검사 및 verifier와 ai-review를 다시 수행한다.
- **개발자 확인** 실행 버전, 날짜 표본, 표시 정책과 본문 계약은 제품 착수의 남은 조건이다.

## AI Review

### 1. 리뷰 요약

사용자 요청과 POL-09·PR #140의 범위, 현재 diff, 소유 소스 및 공개 응답 관찰을 대조했다. 날짜 재개 점검의 문서 범위는 PASS다. DEV-14의 제품 Gate에는 실행 대응, 사례 및 정책 결정이 남아 있다.

### 2. 발견된 문제

검토 후 남은 Blocker·Major·Minor 없음. 독립 verifier의 SUPP-09 참조 지적을 반영했다. 현행 프론트가 미확인에도 `false`인 호환값으로 ‘해당 없음’을 표시하는 위험과 날짜별 원천 의미를 제품 재개 항목에 남겼다.

### 3. 누락된 검증

실행 중인 배포 SHA·digest, 현장설명 제공·미제공, 실제 수집 시각, 명시 분류·독립 원천 기대값, 새 표시와 브라우저 통합은 미확인이다. 이번 변경에는 제품 검증을 실행할 새 UI·DTO·mock이 없다.

### 4. 문서 갱신 필요 여부

이번 WBS, Task, 상세 QA, 이 검토의 갱신이 필요하다. 원본 범위·선행 관계·POL-09 및 SUPP/QA-03의 이력은 위 Documentation Update Check에 따른다.

### 5. 개발자 확인 필요

날짜 범위 선행 허용 여부와 용어·결측 표시는 제품 재개 Gate에서 사용자가 결정한다. 배포·공개 표본은 각각의 백엔드 담당 역할의 근거가 필요하다.

### 6. 추천 수정 방향

공개 응답을 받을 인스턴스의 식별자를 먼저 대응하고 일정 제공·미제공·미확인 및 수집 시각 표본을 확보한다. 화면 용어는 그 계약과 시안의 날짜 라벨을 사용자와 대조한 뒤 확정한다.

<a id="dev-14-review"></a>

## 2026-12-04 KST · 날짜 표시 구현 검증과 리뷰

### 검증 기준과 실행 결과

기준은 깨끗한 `d09b20f3fd774bf13f0e596e3ffe9ecfd62dd906`와 [2026-12-04 Implementation Brief](../tasks/DEV-14.md#dev-14-brief)다. 기존 공개 상세 GET에서 날짜 세 가지와 원천 설명회 여부를 읽는다. 실제 업무 응답과 배포 실행 대응은 사용자가 분리한 공동 QA 일정에서 확인한다.

| 검증 | 결과 |
| --- | --- |
| `pnpm test` | Node 22.20.0, pnpm 11.3.0에서 49파일 1,394건 통과. `tests/bids.test.ts` 28건에 신규 12건이 포함된다. HTTP 대역의 정상·결측·구버전·달력 오류, KST 자정·표시 정밀도와 mock을 각각 검증했다. |
| `pnpm lint` | 통과. |
| `MATE_APP_ENV=preview pnpm build` | `api`, `mock`, CI와 같은 구성의 `hybrid` 모두 통과. 공개 상세의 Next/TypeScript 빌드를 확인했다. |
| `pnpm build-storybook` | 통과. Vite 번들 크기 안내를 관찰했다. |
| `pnpm dev`와 Playwright CLI의 Chrome | HTTP 대역과 전체 mock을 별도 Next에서 실행했다. 1440px/390px, 로그인 전/회사 소속 합성 로그인, 날짜와 조건의 독립성, 구버전, 원문 새 탭, 상세 오류와 첨부 오류를 확인했다. [상세 QA와 화면](../../../qa/bid-detail.md#dev-14-local-qa) |
| Markdown·스냅샷·`git diff --check` | 변경 링크·앵커와 Markdown 균형, 원본 79개·WBS 114개·선행 156개·순환 0개, 활성 작업, 범위, 기존 기준선·정책·QA 보존을 검사했다. |
| 실제 API 통합 | 이번 실행 0건. 게시 OpenAPI 조회, 백엔드 소스와 성공한 테스트 배포는 계약 근거다. 실행 중인 실제 서버의 식별자와 날짜별 실표본은 공동 QA에 남긴다. [증거와 범위](../tasks/DEV-14.md#dev-14-brief) |

격리 사본의 모듈 연결은 `CI=true pnpm install --frozen-lockfile`로 재구성했다. 검증에 사용한 일시는 합성이다. 기존 환경 파일과 실제 데이터 없이 진행했다.

### Context Audit Report

#### 결론

PASS. DEV-14의 변경 범위에서 실행 또는 검증을 잘못 안내하는 사실 불일치가 없다.

#### 확인한 코드베이스 사실

`package.json`의 여덟 스크립트, pnpm lockfile, `.nvmrc`, 공개 `src/data/bids/server.ts`와 상세 Repository·mapper·route, `next.config.ts`, `tests/architecture.test.ts`, WBS/QA와 Codex 하네스를 확인했다.

#### 문서별 정합성 점검

- `base.md`의 Next 16.2.9, React 19.2.4, Vitest 4.1.11, pnpm 11.3.0, Node 22.20.0, 스크립트와 빌드 설정은 확인한 파일과 일치한다. 스택과 명령 변화가 없어 갱신을 생략했다.
- `architecture.md`의 상세 경로와 제품 컴포넌트·Repository 경계가 일치한다. 폴더·경로·공용 스타일 규칙의 변경이 없어 갱신을 생략했다.
- `data-access.md`의 공개 Repository, 일곱 소스 그룹, 빌드 스냅샷, hybrid 제약, 운영 mock 차단과 HTTP DTO 경계는 기존 규칙을 따른다. 공개 상세 GET의 날짜 의미와 누락 처리를 추가했다.
- `plan.md`는 이번 구현과 공동 QA 링크를 추가했다. `README.md`가 현재와 다음 작업 상태를 소유하며 원본 연결표와 상세 QA에는 해당 결과와 근거를 기록했다.
- `harness.md`에 연결된 세 가지 Skill과 `verifier.toml`이 존재한다. 하네스 순서나 설정 변경은 없다.
- `ai-failures.md`의 기존 경계·실제 QA 구분 원칙을 적용했다. 격리 환경에서 복구한 설치 준비 문제로 프로젝트 규칙을 바꿀 근거가 없어 갱신을 생략했다.

#### 발견된 불일치

관련 범위에 없음. 11월 13일의 날짜 계약 미확보와 11월 26일 실응답은 각각 날짜가 명시된 당시의 증거로 보존했다.

#### 개발자 확인 필요 사항

로컬 작업 범위에 남은 확인은 없다. 공동 QA는 백엔드 배포 담당의 실행 식별자와 공개 공고 계약 담당의 날짜 사례가 필요하다.

#### 추천 수정 방향

공동 QA에서 제공·미제공·미확인의 실제 상태와 수집 시각을 동일 실행 식별자에 연결한다.

### 읽기 전용 verifier

- **결과와 요약** PASS. `d09b20f` 대비 리뷰 상태의 제품·테스트·문서와 합성 QA 증거를 독립 확인했다. 일정과 원천 여부가 독립이며 원문 링크·공동수급 협정 마감·상세 오류를 보존했다.
- **발견된 문제** Blocker·Major·Minor 없음.
- **검증** `git status`, `git diff`, `git diff --check`, 문서 검사를 직접 확인했다. 코드·테스트 여섯 파일과 세 격리 사본, 캡처 세 개 일치를 확인했다. 테스트 1,394건과 lint·세 빌드·Storybook 로그, 1440px/390px의 HTTP 대역과 mock 증거를 대조했다. 실제 업무 API는 공동 QA에서 확인한다.
- **문서 갱신** 데이터 접근 설명, 계획, WBS, DEV-14 기록, 연결표, 상세 QA 및 기존 기준선·정책·실제 QA 보존을 확인했다.
- **검토 유효 범위** 위 결과는 리뷰 상태의 diff에 적용된다. 완료·인계 및 리뷰 기록을 갱신한 뒤 재검토하고 결과를 [최종 PR](https://github.com/mate-pjt/mate-frontend/pulls?q=is%3Apr+head%3Afeat%2Fdev-14-bid-detail-dates)에 남긴다.
- **개발자 확인** 로컬 작업의 추가 판단은 없다. 실행 식별자와 실제 날짜·원천 여부는 공동 QA에 필요하다.

### AI Review

#### 1. 리뷰 요약

PASS. 사용자 승인과 POL-09, 두 시안과 개발 OpenAPI를 최신 `main` 기반 diff에 대조했다. 공개 상세 Repository에서 연결된 시각 세 가지, 설명회 상태, 기존 안전한 원문 URL과 상세 표시가 범위를 충족한다.

#### 2. 발견된 문제

Blocker·Major·Minor 없음. 신규 값의 불일치와 구버전 결측은 해당 표시 범위에서 처리한다. 기존 공급원·동작·저장소와 시각 기준선도 확인했다.

#### 3. 누락된 검증

개발 서버의 실행 식별자와 실제 제공·미제공·미확인, 수집 시각의 실표본은 공동 QA에 남는다. 받은 알림 STOMP는 합성 서버에서 404이고 DEV-14의 브라우저 통과 범위는 공고 상세다. [상세 QA](../../../qa/bid-detail.md#dev-14-local-qa)

#### 4. 문서 갱신 필요 여부

공개 상세 계약·현행 계획, QA와 D10 연결표, WBS와 DEV-14 기록을 갱신했다. DEV-17 기록은 다음 대화의 첫 행동만 담는다. 패키지·폴더·하네스 규칙의 변경은 없었다.

#### 5. 개발자 확인 필요

이번 구현의 추가 결정은 없다. 공동 QA의 실행 대응과 사례는 백엔드와 프론트 QA가 확보한다. DEV-17의 최신성·배너 조건은 해당 Task에서 결정한다.

#### 6. 추천 수정 방향

리뷰에서 요구한 제품 수정은 없다. 실제 날짜를 재검증할 때 합성에서 통과한 표시와 독립 기대값을 대조한다. 완료·인계 반영 뒤의 검토 유효 범위는 최종 PR에 남긴다.
