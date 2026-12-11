# DEV-37 · 통합 요청 거절·상태 갱신

[현재 상태·우선순위는 WBS에서 확인](../README.md) · [운영 규칙](../workflow.md) · [기준선](../baseline.md)

## 작업 정의

- 유형: 개발
- 원본 항목: G03
- 선행 작업: [DEV-35](DEV-35.md)
- 목적/범위: 거절 사유/확인·서버 명령·양측 상태 갱신을 연결한다.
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

- [ ] 취소·중복·이미 승인/취소된 요청·권한/실패를 확인한다
- [ ] 거절 후 양측 상태·재요청 허용 정책·자료 미변경을 검증한다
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

<a id="dev-37-pol-16-handoff"></a>

## 2026-11-20 · POL-16 D3 계약 선행

- [사용자 D3](POL-16.md#pol-16-brief)는 인증 회사가 사건 전체를 거절한 때 원본 회사의 거절 화면에 실제 사유를 표시하는 계약을 먼저 확보하기로 결정했다. 팀원별 결정과 원본의 제안 `DECLINE`, 인증 회사의 사건 거절은 별개다. 사건 거절 입력은 존재하며 읽기 DTO에는 인증 회사가 입력한 사유가 없다. `proposalResponse.reason`에는 원본의 제안 거절 사유만 담긴다.
- DEV-35 선행과 함께 백엔드의 허용 역할, 사건·거절 주체·실제 사유·기한, 결측/구형 사건, 타사 접근과 권한 회수 시 응답 기준을 확보한다. 현재는 2026-11-20 고정 소스 및 개발 Swagger에서 이 읽기 계약을 확인할 수 없으며 API 형태와 일정은 미정이다. [현행 응답 근거](POL-16.md#pol-16-investigation)
- 재개 첫 행동은 소유 API의 고정 소스·게시 Swagger, 실행 대응과 승인된 합성 사건의 권한별 실제 응답을 다시 확인하는 것이다. 사유 조회를 먼저 확보한 뒤 [G03 거절 frame과 MERGE-13~16](../../../qa/company-merge.md#pol-16-merge-qa)을 사용해 명시 거절·양측 상태·기한과 이의제기 안내를 검증한다. 운영 심사·복구 실행은 별도 승인 범위다.

<a id="dev-37-readiness-20261209"></a>

## 2026-12-09 KST · 원본 회사의 거절 사유 조회 확인

`TARGET_REVIEW_REJECTED`의 사유를 읽는 `rejectionReason`이 사건 조회에 추가됐다. DEV-35 이후 원본/인증 회사의 조회 권한, 결측과 권한 회수, 사유·기한 표시를 [MERGE-13~16](../../../qa/company-merge.md#pol-16-merge-qa)과 대조한다. [PR #161](https://github.com/mate-pjt/mate-backend/pull/161) · [백엔드 재점검](../audits/2026-12-09-backend-readiness.md#backend-20261209-remaining)

<a id="dev-37-brief"></a>

## 2026-12-11 KST · Implementation Brief

- 개발 P2 G03. 로컬·원격 main의 시작점은 `b4d1e81`이고 작업트리는 깨끗했다. DEV-35 `269b732`, DEV-36 `40a728e`가 선행 반영됐다. 새 작업 브랜치 `feat/dev-37-company-merge-rejection`은 같은 HEAD에서 별도 작업트리로 시작했다.
- 범위는 인증 회사가 현재 열린 회사 간 통합 사건 전체를 사유와 함께 명시 거절하는 흐름, 성공 뒤 같은 사건의 양측 조회, 적격 원본의 실제 사유·기한·이의제기 상태 안내다. 팀원별 결정과 원본 제안 `DECLINE`은 각각의 기존 경로를 사용한다. 동일 사건의 재신청은 서버가 허용하지 않는 상태에서 제공하지 않는다. 이의제기·문의의 제출과 운영 판정·정리 실행은 범위 밖이다.
- [POL-16 D3](POL-16.md#pol-16-brief)의 2026-11-20 사용자 결정에 따라 실제 사유 필드를 사용한다. 기준은 [중앙 정책](https://github.com/mate-pjt/mate-docs/blob/0d5f92909871b75ab8376fb24206ad286fdc4a01/docs/domain/company/merge-and-dispute.md)과 [백엔드 #161](https://github.com/mate-pjt/mate-backend/pull/161)이다. PR은 `Source` 조회와 `TARGET_REVIEW_REJECTED`를 조건으로 명시한다. 고정 소스의 `Source` 조회는 현재 원본 소속 또는 자신의 사건 행을 검증한다. 명세의 ‘요청을 보낸 원본 회사 사용자’ 설명과 함께 대조했고, 웹은 현재 원본 소속 문맥과 서버가 허용해 반환한 값만 사용한다. 적용 전후 소속이 바뀌면 이전 사유를 폐기한다. `null`·구형 결측에는 신청 메시지와 제안 답변을 끌어오지 않는다.
- 현행 `dev` 소스는 `f246c5a4610d2a7e26437e566bd7bf00787b1e6c`이다. 해당 [CI·테스트 배포](https://github.com/mate-pjt/mate-backend/actions/runs/48304415478)는 성공했다. [개발 OpenAPI](https://api-test.mate-bid.com/v3/api-docs)에서 `/current`, 사건 상세, `/rejection` 및 `rejectionReason`, `rejectedAt`, `appealDueAt`을 확인했다. 이 증거와 실제 실행 프로세스 SHA·역할별 업무 응답은 구분한다. 2026-11-26 [프론트 우선과 공동 QA](../README.md#frontend-first-20261126)에 따라 로컬 검증·리뷰·Git 전달 후, 실제 MERGE-13~16은 백엔드 배포·합성 사건 담당과 공동 QA에서 검증한다. 이번 2026-12-11 요청의 Git 승인과 Chromatic 월간 한도 예외는 DEV-37에 적용된다.
- [거절 확인 3077:127950](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3077-127950), [거절 완료 3077:129182](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3077-129182), [원본 회사 3298:52565](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3298-52565)를 대조했다. 확인·사유 입력·완료 알림·거절 사유 카드에 현재 토큰과 컴포넌트를 사용한다. 입력 한도 1~500자와 검토 이력 보존, 인증 회사의 조회 가능한 거절 상태는 정책과 서버가 정한다. Figma 전체 화면의 별도 예외 승인은 없다.
- 수정 범위는 `src/data/company/company-merge-{contracts,input,api,mock}.ts`, `src/features/company/company-merge.ts`, `src/components/my/company-merge-{client,dialog,review,finalization,case}.tsx`, 회사 통합 회귀 테스트와 작업·QA·공통 문서다. 공개 `company/client.ts`, Next 경로, 공급원, 패키지와 CI 설정을 사용한다. 확인창 취소·중복·권한/계정 변경·정확한 revision·응답 유실의 읽기 복구부터 구현한다. `POST` 성공 표시는 동일 사건 재조회가 뒷받침해야 한다.
- 검증 계획은 Node 22.20.0의 `pnpm test`, `pnpm lint`, api/mock/hybrid `pnpm build`, `git diff --check`, Chrome 두 폭의 Next 목업·HTTP 대역 및 문서 연결 검사다. MERGE-13~16에서 거절 주체와 사유, 이미 닫힌 사건, 자료 미반영, 접근 회수, 서버 기한, 이의 접수·재검토·정리 상태를 점검한다. 최초 단계의 확인 질문은 없다.

### 착수 체크포인트

2026-12-11 KST · `feat/dev-37-company-merge-rejection` / `b4d1e81` · 기존 변경 0건. 현재 포트는 검토·최종화와 제안 응답을 지원하며 전체 거절 및 사유 모델을 연결할 차례다. 기준선·소스·정책 대조를 마쳤다. 첫 수정은 거절 명령과 읽기 DTO 경계다.

### 구현·검증 체크포인트

2026-12-11 KST · 포트/HTTP/mock, 화면과 검토 결과 재조회, 신규 회귀 검사를 추가했다. 최초 검증에서 lint와 기존 통합 계약 120개를 통과했다. 전체 테스트는 저장 직후 오래된 상세의 오류 분류 1건, API 빌드는 확인창 종류를 좁히는 TypeScript 검사 1건에서 실패했다. 수정 1/3에서 저장 뒤 뒤처진 revision을 결과 미확정으로 분류하고 확인창 제출 타입을 명시적으로 좁혔다. 다음은 전체 자동 검증 재실행 및 로컬 브라우저 확인이다.

<a id="dev-37-verification"></a>

## 2026-12-11 KST · 검증과 문서 갱신 체크포인트

| 구분 | 확인한 명령과 결과 |
| --- | --- |
| 자동 검증 | Node 22.20.0·pnpm 11.3.0. `pnpm test` 57파일·1,620개 통과, 신설 거절 회귀 39개. `pnpm lint`, Preview api/mock/hybrid의 `pnpm build`, `git diff --check` 통과. 운영 mock 빌드 차단도 확인했다. |
| 로컬 브라우저 | 루프백 HTTP 대역에서 정상 명령과 동일 사건 원본 조회, 별도 상태·권한·오류 22개를 확인했다. 검토 보완 뒤 기한 경계·지연 응답·서버 시계 차이를 다시 검증했다. 전체 mock 및 API 인증·company mock의 hybrid도 확인했다. [MERGE-13~16 로컬 QA 및 화면](../../../qa/company-merge.md#dev-37-local-qa) |
| 소유 계약 | 최신 백엔드 소스에서 사건 거절의 상태·시각·revision 저장, 상태 전이 뒤 내부 알림, 철회된 신청의 검토 개시 결측을 확인했다. 소속과 원본 자료 반영은 별도 처리로 남는다. [거절 writer](https://github.com/mate-pjt/mate-backend/blob/f246c5a4610d2a7e26437e566bd7bf00787b1e6c/mate-api/src/main/java/kr/co/mate/mate_api/adapter/out/persistence/companymerge/CompanyMergeReviewWriter.kt#L258-L321) · [개시 reader](https://github.com/mate-pjt/mate-backend/blob/f246c5a4610d2a7e26437e566bd7bf00787b1e6c/mate-api/src/main/java/kr/co/mate/mate_api/adapter/out/persistence/companymerge/CompanyMergeCaseOpeningReader.kt#L9-L21) |
| 실제 업무 통합 | MERGE-13~16 실행 0·통과 0·차단 4. 개발 서버 실행 식별자와 합성 역할·기한·정리 표본 및 변경·복구 범위는 공동 QA 담당과 확인한다. |
| Storybook | 공유 버튼·토큰·스토리·설정은 기존 것을 사용했다. 도메인 전용 화면은 Next에서 검증했고, 로컬 `build-storybook`은 별도 실행하지 않았다. 원격 Chromatic은 Git 전달에서 확인한다. |

브라우저 확인에서 확인창 설명을 단어 단위로 줄바꿈하도록 조정한 뒤 정상 제출과 원본 화면을 다시 확인했다. 사유 조회 허용 범위와 합성 재현은 `architecture.md`, `data-access.md`, Repository 개발 가이드, QA에 반영했다. `plan.md`에는 이번 동작의 이력과 WBS 연결을 남겼다. `base.md`와 `harness.md`의 실행 명령·규칙에는 변경이 없다. 재발 방지 규칙을 추가할 반복 장애 근거는 없었다. 기준선과 79개 원본 매핑을 보존했다.

첫 read-only verifier는 통합 테스트 159개를 따로 실행하고 PASS와 Minor 2건을 보고했다. 수정 2/3에서 중복 문맥 검사를 제거하고, 기한이 지난 후 도착한 읽기도 같은 사건·기한에 한해 자동 재조회하도록 보완했다. 테스트·lint·구성별 빌드와 Chrome 기한 3사례를 재검증했다. [두 검토의 근거](../reviews/DEV-37.md#dev-37-review)

<a id="dev-37-delivery"></a>

## Git 전달 기준

사용자의 2026-12-11 요청은 DEV-37의 커밋·push·PR·CI 확인·조건 충족 후 병합·로컬 main 동기화를 승인한다. 같은 요청이 허용한 Chromatic 예외는 이 PR의 월간 사용량 한도에 해당한다. 최종 head의 CI·리뷰·병합 기록은 [이 작업 브랜치의 PR](https://github.com/mate-pjt/mate-frontend/pulls?q=is%3Apr+head%3Afeat%2Fdev-37-company-merge-rejection)에서 확인한다.

<a id="dev-37-handoff"></a>

## 다음 작업 인계 · DEV-44

- P0 공동 QA·취합과 P1의 기존 착수 조건이 남아 있다. 앞선 P2의 연도별 최신 자료, 기존 회사 일괄 저장, 서류 및 탈퇴는 각 재개 조건을 기다린다. DEV-44는 직접 선행인 [POL-21](POL-21.md#pol-21-contract)이 완료됐고, 이전 차단 사유인 가입 등록과 보정의 공동 저장 계약이 두 등록 경로에 게시됐다. [계약 변화와 재개 근거](DEV-44.md#dev-44-readiness-20261209) · [선정 기준](../workflow.md#next-task-selection)
- 다음 첫 행동은 번호 조회와 증명서 OCR 등록의 `manualProfile`, 자료 부재·조회 실패, 동일 평가 항목의 409, 기존 회사 인증 전환 권한을 [O09-01~09](../../../qa/auth.md#pol-21-o09-qa)와 대조하는 자체 Gate다. DEV-44의 기존 차단 상태를 유지하며 이 대화는 선정·인계까지다.
