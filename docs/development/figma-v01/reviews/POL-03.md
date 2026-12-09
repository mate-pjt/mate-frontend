# POL-03 · 문서 검증과 리뷰

기준 프런트 `269b732`, 작업 브랜치 `docs/pol-03-bid-alert-management-policy`의 정책 문서 변경을 대상으로 한다. [요구사항과 범위](../tasks/POL-03.md#pol-03-brief) · [근거와 결정](../tasks/POL-03.md#pol-03-contract)

<a id="pol-03-context-audit"></a>

## Context Audit Report

### 결론

착수 시점 FAIL. 등록 공고의 예전 계약 대기가 현행 작업 안내로 남아 있었다. POL-03 범위의 자료에 시점과 새 근거를 연결한 뒤 PASS.

### 확인한 코드베이스 사실

`package.json`은 `pnpm@11.3.0`과 Next `16.2.9`이며 `.nvmrc` 및 CI는 Node `22.20.0`이다. 로컬 조사 당시 기본 Node는 `26.5.0`이고 문서 검증에는 Python 3을 사용했다. `test`·`lint`·`build`·`build-storybook` 스크립트가 있고 별도 `type-check`나 `format` 스크립트는 없다. 프런트의 등록 공고 관리는 메뉴가 비활성이며 상세의 단건 Repository가 존재한다. [메뉴](../../../../src/components/my/my-side-menu.tsx#L15) · [단건 계약](../../../../src/data/bid-alerts/contracts.ts#L8)

### 문서별 정합성 점검

| 문서 | 확인한 내용 |
| --- | --- |
| `base.md` | 고정 런타임, manifest의 도구·스크립트와 pnpm lockfile을 대조했다. |
| `architecture.md` | `src/app/my`의 경로, `src/components/my` 메뉴와 도메인 Repository 구성을 확인했다. |
| `data-access.md` | 7개 공급원, 공개 진입점, 공통 인증·계정 키 확인, 빌드 설정과 운영 mock 차단, sessionStorage 경계를 확인했다. 등록 공고 관리 목록은 후속 DEV-04의 범위다. |
| `plan.md` | 이전 계약 대기 이력과 현행 계약을 연결했다. WBS가 현재/다음/상태를 소유하고 79개 원본과 A01·A02의 매핑을 보존한다. |
| `harness.md` | 세 작업 스킬, 읽기 전용 verifier 정의와 `.codex/config.toml` 접근 경로를 확인했다. |
| `ai-failures.md` | 도구 출력의 범위를 계약·상태에 필요한 정보로 제한했다. 게시 OpenAPI와 실제 업무 응답은 각각의 증거를 따른다. |

### 발견된 불일치

- Major. `plan.md`와 QA 인덱스의 전체 조회 계약 대기 설명은 2026-09-28 당시 관찰이고, 12/10 게시 명세와 백엔드 `dev`에서는 두 API를 확인할 수 있다. 기존 QA 본문은 날짜가 붙은 이력으로 남기고 현행 계약·검증 조건에 연결했다. 자동 수정 Yes. [계약과 출처](../tasks/POL-03.md#pol-03-contract) · [현행 QA](../../../qa/my-bid-notice-alerts.md#pol-03-qa)

### 개발자 확인 필요 사항

실제 공동 QA 전 실행 식별자, 합성 계정과 자료, 테스트 변경·잔존·복구 범위를 확인한다. 이번 문서의 기존 계약 적용은 확인된 사용자 결정과 소유 소스를 따른다.

### 추천 수정 방향

DEV-04에서 목록 경로와 표시 내용, DEV-05에서 해제의 상태별 수용 기준을 자체 Brief로 구체화한다.

## 문서 검증과 Documentation Update Check

- Python 3 문서 검사와 `git diff --check`를 수행했다. 링크·앵커, WBS의 114개 작업·156개 의존성과 순환 부재, 원본 79개 ID와 A01·A02 연결, 기존 MBAL-01~03 판정 및 새 사례를 확인했다. 로컬 검사 도구의 링크 정규식과 민감정보 패턴을 교정한 뒤 검사 결과를 확인했다.
- `curl -fsS https://api-test.mate-bid.com/v3/api-docs`로 공개 명세를 조회했고, 백엔드 GitHub의 컨트롤러·입력 검증·트랜잭션·정렬 및 배포 잡, Figma 프레임과 참조 웹의 범위를 각 출처에서 대조했다. [근거 표](../tasks/POL-03.md#pol-03-contract)
- `pnpm test`·`pnpm lint`·`pnpm build`·`pnpm build-storybook`은 로컬에서 미실행이다. 검사 대상이 Markdown 정책 및 QA 계획이고 실행 코드, 패키지와 빌드 설정에는 변경이 없다. 인증된 업무 API, 실제·mock 브라우저와 HTTP 대역도 미실행이다.
- WBS, 작업/인계, QA와 인덱스, `plan.md`를 갱신했다. 기존 기준선·커버리지와 날짜별 판정은 보존했다. `base.md`·`architecture.md`·`data-access.md`·`harness.md`는 패키지·구조·데이터 접근·하네스 규칙이 기존과 같아 추가 갱신이 필요하지 않다. `ai-failures.md`는 작업의 문서 검사 교정을 이 파일에 남기는 것으로 충분하다.

<a id="pol-03-review"></a>

## 독립 verifier

| 검토 항목 | 결과 |
| --- | --- |
| Result | PASS. `269b732` 기준 8개 정책·QA·인계 Markdown의 초안을 읽기 전용으로 검토했다. |
| Summary | A01의 전체·분류별 조회와 A02의 선택·전체 해제, 변경 건수와 실패 후 재조회가 게시 계약에 대응한다. DEV-04/05의 소유 범위와 의존성을 확인했다. |
| Issues | Blocker·Major 없음. Minor로 Swagger 태그 링크와 PR #149의 승인일/병합일, WBS의 과거 차단과 초기 전체 조회 대안, Figma 확인 상태의 의미를 확인했다. 각각 게시 태그와 날짜의 근거를 맞추고, 최신 정책과 참조 상태를 연결했다. |
| Verification | 상대 링크 1,187개, 앵커·줄 참조 801개, 원본 79개, WBS 114개·156개 의존성, 민감정보 패턴 및 `git diff --check 269b732`를 확인했다. 고정 GitHub 소스·백엔드/참조 웹 PR·배포 잡·OpenAPI도 대조했다. |
| Documentation Update Check | 정책·계획·QA·후속 인계와 원본 보존을 확인했다. |
| Review freshness | 이 보고의 PASS는 초안에 해당한다. Minor 교정·종료/인계가 포함된 최종 diff도 동일 검증과 독립 검토를 거쳐 커밋한다. 최종 전달은 [Git 전달 기록](../tasks/POL-03.md#pol-03-delivery)에서 확인한다. |
| Developer follow-up | 정책 문서 전달에 필요한 추가 개발자 결정은 없다. 인증된 공동 QA 전에는 실행 식별자, 합성 계정과 승인된 변경·복구 범위를 확인한다. |

## ai-review

### 1. 리뷰 요약

A01의 서버 전체 조회와 A02의 사용자 의도에 따른 범위·건수·오류 복구가 소유 소스 및 참조 UI에 대응한다. 작업 범위는 정책과 후속 검증 계획이다.

### 2. 발견된 문제

Blocker·Major와 미해결 Minor가 없다. 현재 Swagger 태그, 확인된 병합일과 승인 근거, 날짜별 WBS 이력과 참조 프레임의 범위를 최종 diff에 반영했다.

### 3. 누락된 검증

실행 중 서버 식별, 인증된 업무 조회·해제와 복구, 앱 브라우저 검증은 DEV-04·05와 공동 QA에 남는다. 검토 대상은 게시 계약과 문서 diff다. [MBAL 계획](../../../qa/my-bid-notice-alerts.md#pol-03-qa)

### 4. 문서 갱신 필요 여부

등록 공고 기준과 관련 기록, QA 인덱스와 WBS를 연결했다. 상태는 WBS의 표를 따른다. 기존 기준선·커버리지와 실제 QA 이력을 보존했다.

### 5. 개발자 확인 필요

POL-03의 정책 문서 전달에는 추가 확인이 필요하지 않다. 테스트 환경에서 실제 해제·복구를 하기 전에는 명시적인 실행 범위를 확인한다.

### 6. 추천 수정 방향

DEV-04에 전체/분류 조회와 MBAL-01~03을 인계한다. DEV-05는 목록 연결을 선행으로 두고 MBAL-04~08을 이어받는다. [다음 첫 행동](../tasks/POL-03.md#pol-03-handoff)
