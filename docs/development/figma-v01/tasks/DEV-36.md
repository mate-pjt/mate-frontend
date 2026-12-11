# DEV-36 · 통합 전체/일부 승인·완료

[현재 상태·우선순위는 WBS에서 확인](../README.md) · [운영 규칙](../workflow.md) · [기준선](../baseline.md)

## 작업 정의

- 유형: 개발
- 원본 항목: G03
- 선행 작업: [DEV-35](DEV-35.md)
- 목적/범위: 검토 결과에 따라 선택한 팀원/직급/실적을 전체 또는 부분 승인한다.
- 제외: 다른 기능·무관한 리팩터링·의존성 추가·임의 정책 확정. 실제 API 실행/데이터 변경·외부 메시지·커밋/푸시/배포는 기존 승인 범위와 해당 작업 요구사항을 확인한다.
- 착수/재개 조건: 선행 작업의 결과와 현재 요구사항을 확인한 뒤 착수한다.
- 책임: 다음으로 선택된 작업의 실행자. 정책 승인/테스트 자원 담당자는 착수 시 근거와 함께 특정한다. 미확인 담당자를 임의 지정하지 않는다.

## 기준선과 근거

아래는 2026-10-27 보고서 관찰값이다. 현재 구현/배포는 착수 시 다시 확인한다. 코드 경로와 줄 번호는 기준선 위치이며 현재 행 번호가 달라질 수 있다.

### G03 · 전체/일부 승인·거절·충돌/완료
- 기준선: UI **없음**, 동작 **미구현**, 데이터 **프론트 계약 없음**. 검증: 코드 대조.
- 남은 점: 팀원 권한·직급·실적 선택 및 통합 후 데이터 일관성 검증
- Figma: [3076:66722](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3076-66722) / [3077:127263](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3077-127263) / [3077:129182](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3077-129182)
- 소유 소스/기존 기록: [src/components/my/my-side-menu.tsx:13](../../../../src/components/my/my-side-menu.tsx)、[src/data/company/contracts.ts:193](../../../../src/data/company/contracts.ts)

## 완료 기준

- [ ] 선택 없음/부분/전체·중복 승인·동시 변경·권한을 확인한다
- [ ] 완료 후 회사/팀원/실적 일관성·세션 갱신 실패·감사/복구를 검증한다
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

## 2026-11-20 · POL-16 인계

[POL-16 G03 승인](POL-16.md#pol-16-contract)에 따라 전체·부분 결정과 자료 이전 선택 후 명시 최종화를 소유한다. 최신 revision, 대표자 승인, 존속 회사의 최후 관리자, 최종화의 원자성과 실제 이전 수, 자료 보존·정리의 구분을 검증한다. 실제 이전 범위는 서버 allowlist의 수동 설정이다. DEV-35 완료와 [MERGE-09~12](../../../qa/company-merge.md#pol-16-merge-qa)의 합성 사건·잔존/복구 조건을 자체 Gate에서 확인한다.

<a id="dev-36-brief"></a>

## 2026-12-11 KST · 착수 Brief와 설계

- 시작 로컬·원격 `main`은 `76872a693686b8c1e8211a18ca5e893ed020e434`로 일치했고 작업트리는 깨끗했다. 같은 DEV-36 브랜치는 없었다. [선행 DEV-35 PR #154](https://github.com/mate-pjt/mate-frontend/pull/154)의 병합 `269b732`가 포함된다. 같은 main에서 독립 체크아웃 `feat/dev-36-company-merge-finalization`을 만들었다.
- 개발 범위는 기존 `/my/company-merge` G03 승인·확정이다. 팀원과 회사 정보의 저장된 결정을 읽고, 필요한 대표자 승인과 `canFinalize === true`, 현재 인증 회사 소속·검토 leaf·사건 revision이 확인된 경우 사용자 클릭으로 한 번 확정한다. 전체·부분·전원 제외, `TRANSFER`·`SKIP`, 기존 회사 내 검토를 구분한다. 0명 반영의 효과는 제출 전에 표시한다.
- 성공은 정확한 사건의 `FINALIZED`와 서버의 실제 인원 수로 판단한다. 마지막 관리자·동시 변경·권한 오류는 저장되지 않은 결과로 다루고, 응답 유실은 같은 사건 읽기로 확인한다. 세션 갱신 단절과 원본 자료 정리는 확정 결과와 별도다. 본인 회사와 팀원 화면은 기존 조회 경계를 사용한다.
- [POL-16 D1~D3와 G03](POL-16.md#pol-16-contract)은 2026-11-20 사용자 결정이다. 자료의 서버 요약과 일괄 선택은 D2 범위다. 사건 전체 거절·사유·이의/운영 복구, 변경·문서 파기 job, 새 계약·라이브러리는 각각 소유 경계를 따른다. [2026-11-26 프론트 우선·공동 QA](../README.md#frontend-first-20261126)에 따라 실제 MERGE-09~12는 합성 사건과 변경·잔존·복구 승인 뒤 확인한다. 2026-12-11 사용자는 이번 Task의 Git 전달과 이 PR의 Chromatic 월간 한도 예외를 승인했다.
- [전체 3076:66722](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3076-66722), [부분 3077:127263](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3077-127263), [전원 제외 검토 3068:61910](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3068-61910)의 단계·요약·행동을 읽었다. [3077:129182](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3077-129182)의 거절 완료는 DEV-37 소유다. 요약 수치는 저장된 선택과 서버가 제공한 자료를 사용하고, 실제 반영 수는 사건 상세에서 읽는다. 현재 셸과 기존 컴포넌트를 사용하며 별도 전체 화면 예외 승인은 이 근거에 포함되지 않는다.
- `src/data/company/company-merge-{contracts,input,api,mock}.ts`에 확정 명령과 결과를 연결하고, `src/features/company/company-merge.ts`와 통합 전용 UI에서 세 번째 화면·exact 재확인·세션 오류를 연결한다. 검토/확정 구분, 이중 클릭, 갱신 뒤 권한·사건 전환, 0명과 집계 누락이 주요 위험이다. 기존 공개 company 진입점, 탭별 mock, `Button`과 Tailwind 토큰을 사용한다. 단계 이름만 URL에 두는 현재 화면 규칙을 따른다.
- 현행 [백엔드 dev](https://github.com/mate-pjt/mate-backend/tree/f246c5a4610d2a7e26437e566bd7bf00787b1e6c)의 요청 및 트랜잭션과 [중앙 정책](https://github.com/mate-pjt/mate-docs/blob/0d5f92909871b75ab8376fb24206ad286fdc4a01/docs/domain/company/merge-and-dispute.md)을 대조했다. [해당 dev CI](https://github.com/mate-pjt/mate-backend/actions/runs/48304415478)는 verify·publish·deploy 성공이다. [게시 명세](https://api-test.mate-bid.com/v3/api-docs) OpenAPI 3.1.0/v1은 SHA-256 `f44db44570da8bb02fd436017a2849f626b119f690f71333a9aa975a215d506e`이며 최종화·exact GET을 제공한다. 실행 process SHA와 실제 업무 응답은 별도 미확인이다.
- 검증 계획은 고정 소스·설계 상태, Node 22.20.0/pnpm 11.3.0의 계약 회귀와 `pnpm test`, `pnpm lint`, `pnpm build` API·mock·hybrid Preview 및 `pnpm build-storybook`, Next와 Aside 브라우저에서 목업·루프백 HTTP, `git diff --check`와 문서 연결·기준선, verifier와 ai-review다. 순서는 계약·목업 → 화면·결과 확정 → 회귀·브라우저다. 다음 첫 행동은 Repository의 확정 명령과 읽기 모델을 연결하는 것이다.

<a id="dev-36-verification"></a>

## 2026-12-11 KST · 구현과 검증 체크포인트

- 회사 정보 검토 뒤 기존 세 번째 단계에서 확정 요약을 연다. 같은 사건의 최신 검토 권한과 `revision`을 대조해 `POST …/finalization`에 `expectedRevision`만 전달한다. `FINALIZED`와 실제 인원 수는 응답과 동일 사건 상세로 확인한다. 완료 사건은 현재 요청 목록에서 빠지며, 진행 중인 화면의 정확한 상세에서 결과를 다시 확인할 수 있다. [Controller](https://github.com/mate-pjt/mate-backend/blob/f246c5a4610d2a7e26437e566bd7bf00787b1e6c/mate-api/src/main/java/kr/co/mate/mate_api/adapter/input/web/companymerge/CompanyMergeController.kt) · [조회](https://github.com/mate-pjt/mate-backend/blob/f246c5a4610d2a7e26437e566bd7bf00787b1e6c/mate-api/src/main/java/kr/co/mate/mate_api/adapter/out/persistence/companymerge/CompanyMergeQueryPersistenceAdapter.kt)
- 최후 관리자 `CM006`과 revision·대표자 충돌, 권한 상실, 응답 유실을 다룬다. 검토 명령과 확정은 분리되며 화면에서 보낸 쓰기는 자동 재전송하지 않는다. 일시적인 세션 갱신 실패에서는 확인된 실제 인원 수를 유지한 채 다시 확인하도록 안내한다. 동일 회사·소속·검토 leaf를 다시 확인한다. [최종화 및 rollback](https://github.com/mate-pjt/mate-backend/blob/f246c5a4610d2a7e26437e566bd7bf00787b1e6c/mate-api/src/main/java/kr/co/mate/mate_api/adapter/out/persistence/companymerge/CompanyMergeFinalizeWriter.kt)
- 12/11 소스 대조에서 성공 사건의 원본 파기·정리 결과는 별도 작업에 저장되며 해당 완료 writer가 사건을 갱신하지 않는 점을 확인했다. 화면은 원본을 별도 정리 대상으로 표시한다. 사건 예시의 정리 시각은 성공 건의 cleanup job 상태와 별개다. [정리 완료 writer](https://github.com/mate-pjt/mate-backend/blob/f246c5a4610d2a7e26437e566bd7bf00787b1e6c/mate-api/src/main/java/kr/co/mate/mate_api/adapter/out/persistence/companymerge/FinalizedCompanyMergeCleanupCompletionWriter.kt)
- 보조 TypeScript 검사에서 확정 명령이 기존 제안 팝업의 입력 타입에 섞이는 오류를 교정했다. 정리 표시는 소유 writer를 대조해 조정했고, exact 결과 확인 뒤 세션과 역할 재검사 순서를 맞췄다. 자동 검사와 API·mock·hybrid 빌드를 다시 통과했다. 다음 행동은 최종 브라우저와 문서 검증, 두 리뷰다.

| 검증 | 결과 |
| --- | --- |
| `pnpm test` | 56파일·1,581건 통과. 최종화 회귀 41건 포함. |
| `pnpm lint`, `pnpm build` | lint 및 API·mock·hybrid Preview 빌드 통과. |
| `pnpm build-storybook` | 통과. 번들 크기 경고가 나왔다. |
| `pnpm exec tsc --noEmit --incremental false` | 두 테스트 파일의 기존 오류 5개가 기준 main과 동일하다. 정식 Next 빌드와 Vitest는 통과했다. |
| Next·Aside 브라우저 | 1920×1080·390×844, 목업과 HTTP 대역 14사례. [사례와 수치](../../../qa/company-merge.md#dev-36-local-qa) |
| 실제 개발 API MERGE-09~12 | 실행 0건·통과 0건·4차단. 배포 기록·게시 계약은 확인했고 공동 QA에서 실행 식별자와 역할·자료 변경/잔존·복구 조건을 확보한다. |

- Documentation Update Check에서 architecture·data-access·plan, 실행 가이드, QA와 현재 Task/WBS 갱신을 적용했다. package/scripts와 하네스는 기존 계약을 사용한다. 기준선과 원본 79개 ID·coverage의 G03 소유 연결은 그대로 유효하다. 보조 타입 확인에서 교정한 이번 타입 확장은 아래 검토에 기록했다. [검토](../reviews/DEV-36.md#dev-36-review)

- 검토에서는 로컬 기능과 문서 범위 PASS를 확인했다. 기존 직급 ID의 이름이 응답에 없으면 확정 요약에 승인자 이름을 표시한다. 완료 상세 재확인은 현재 계정·탭의 사건 문맥에 연결된다. 새 진입은 현재 요청을 읽는다. 실제 MERGE-09~12의 소속·자료 이전 및 정리 감사 결과는 [재개 조건](../../../qa/company-merge.md#dev-36-local-qa)에 남겼다.

<a id="dev-36-handoff"></a>

## 다음 작업 인계 · DEV-45

P0 실제 QA·취합과 P1의 미충족 선행, 앞선 P2 차단을 적용했다. [DEV-45](DEV-45.md#dev-45-readiness-20261209)는 [POL-22](POL-22.md#pol-22-brief)와 [DEV-08](DEV-08.md)의 선행이 충족된 P2 후보이며, 현재 WBS에서 준비·대기 중 선행을 충족한 차순위다. [선정 기준](../workflow.md#next-task-selection)

다음 대화의 첫 행동은 회사 조건의 명시 가져오기를 POL-22와 12/09 확인 계약에 대조하는 것이다. `canImportCompany`의 역할·통합 상태별 범위, `confirmedCompanyId`를 보낸 뒤 회사가 바뀐 경우, 전부 빈 조건에서 기존 개인값을 유지하는 경계를 확인한다. 회사 조건 미리보기·개인 필터 저장·`내 맞춤` 적용과 CIMP의 실제 검증 범위는 DEV-45의 자체 요구사항 Gate에서 확인한다. 이번에는 후보 선정과 인계만 기록했다.

<a id="dev-36-delivery"></a>

## Git 전달

2026-12-11 요청으로 `feat/dev-36-company-merge-finalization`의 런타임·회귀 테스트·문서를 세 목적의 커밋으로 전달한다. PR에서는 실제 head의 테스트·lint·세 구성 빌드와 리뷰 및 정상 병합 조건을 확인한다. Chromatic 월간 한도 문제가 확인되면 이번 PR에 한해 승인된 예외를 적용한다. [작업 브랜치의 PR](https://github.com/mate-pjt/mate-frontend/pulls?q=is%3Apr+head%3Afeat%2Fdev-36-company-merge-finalization)

정상 병합 뒤 원본 로컬 `main`을 fast-forward로 동기화한다. 실행 중 서버와 업무 데이터 검증은 공동 QA 근거를 따른다.
