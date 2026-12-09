# DEV-35 · 받은 통합 요청의 단계별 검토

[현재 상태·우선순위는 WBS에서 확인](../README.md) · [운영 규칙](../workflow.md) · [기준선](../baseline.md)

## 작업 정의

- 유형: 개발
- 원본 항목: G02
- 선행 작업: [DEV-34](DEV-34.md) / [DEV-08](DEV-08.md)
- 목적/범위: 받은 요청의 팀원/권한과 회사 정보 검토를 연결한다.
- 제외: 다른 기능·무관한 리팩터링·의존성 추가·임의 정책 확정. 실제 API 실행/데이터 변경·외부 메시지·커밋/푸시/배포는 기존 승인 범위와 해당 작업 요구사항을 확인한다.
- 착수/재개 조건: 선행 작업의 결과와 현재 요구사항을 확인한 뒤 착수한다.
- 책임: 다음으로 선택된 작업의 실행자. 정책 승인/테스트 자원 담당자는 착수 시 근거와 함께 특정한다. 미확인 담당자를 임의 지정하지 않는다.

## 기준선과 근거

아래는 2026-10-27 보고서 관찰값이다. 현재 구현/배포는 착수 시 다시 확인한다. 코드 경로와 줄 번호는 기준선 위치이며 현재 행 번호가 달라질 수 있다.

### G02 · 받은 통합 요청의 팀원·회사 정보 검토
- 기준선: UI **없음**, 동작 **미구현**, 데이터 **프론트 계약 없음**. 검증: 코드 대조.
- 남은 점: 팀원 검토와 회사 정보 검토를 완료해야 통합 승인하는 단계 제어
- Figma: [3052:55919](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3052-55919) / [3066:56069](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3066-56069) / [3070:62541](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3070-62541)
- 소유 소스/기존 기록: [src/components/my/my-side-menu.tsx:13](../../../../src/components/my/my-side-menu.tsx)

## 완료 기준

- [x] 두 검토의 완료 조건·선택 보존·뒤로가기·권한을 확인한다
- [x] 요청 취소/변경·미수집 자료·버전 충돌·오류를 검증한다
- [x] 현재 package scripts로 필요한 test/lint/build·diff-check와 영향 시 Storybook 검증을 통과한다.
- [x] 요구사항 Gate에서 정한 실제 API/브라우저·권한·오류 사례와 필요한 QA case를 검증한다. 외부 조건으로 못 하면 차단/미실행과 이미 승인된 예외를 기록하며 전체 기능 통합 PASS로 표시하지 않는다.
- [x] Documentation Update Check 및 verifier/ai-review를 통과한다. 구현만 마친 상태는 완료가 아니다.

## 착수 전 Implementation Brief / 설계 Gate

아래는 2026-10-27 작성 시점의 후보 정의다. 이번 작업의 범위·승인과 구현 계획은 [착수 Brief](#dev-35-brief)에 기록했다.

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

[POL-16 G02 및 D2](POL-16.md#pol-16-contract)에 따라 팀원 검토와 회사 정보 검토를 이어서 다룬다. 검토 개시·leaf·대표자 조건을 확인하고 팀원별·묶음 결정을 검증한다. 회사 정보는 요약 네 가지와 자료 전체의 `TRANSFER`/`SKIP` 결정이다. 기존 DEV-34·DEV-08 선행과 DEV-08의 차단은 WBS대로 적용한다. [MERGE-05~08 실행 조건](../../../qa/company-merge.md#pol-16-merge-qa)을 자체 Gate에서 확인한다.


<a id="dev-35-brief"></a>

## 2026-12-09 KST · 착수 Brief

- G02의 개발 Task다. 받은 사건에서 팀원 결정을 저장한 뒤 회사 정보 검토로 진행한다. 팀원 단건·선택 묶음·원본 직급 묶음, 원본 대표자의 명시적 역할 설정과 현재 대표자의 별도 승인, 회사 정보의 세 건수와 공고 선호 설정 유무·전체 이전/건너뛰기를 연결한다.
- [2026-11-20 사용자 D2](POL-16.md#pol-16-contract)는 두 단계와 회사 정보 요약·전체 결정의 화면 예외를 승인했다. G02 시안 [팀원 표](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3052-55919), [대표자 검토 팝업](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3066-56069), [회사 정보](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3070-62541)의 구조를 확인했다. 검토 계약에는 이메일이 없고 공고 선호는 설정 여부만 제공한다. 이메일 자리는 미제공으로 표시한다. 비교 범위는 G02 본문이며 공통 셸을 사용한다.
- 팀원 미결정이 남아 있으면 다음 단계로 갈 수 없다. 단계 이동, 브라우저 뒤로, 새로고침에서 서버가 저장한 결정과 승인 상태를 표시한다. 미저장 팝업 입력은 닫거나 사건·계정·권한 또는 revision이 달라지면 폐기한다. 대표자 별도 승인은 후보와 현재 revision에 귀속되므로 회사 정보 결정 뒤 최신 승인 여부를 다시 적용한다. 구형 같은 회사 사건의 수동 자료는 해당 없음이다.
- `src/data/company`의 기존 포트·HTTP/mapper·목업, `src/features/company/company-merge.ts`의 활성 소속·정확 사건·중복/Abort 경계, `src/components/my`의 검토 컴포넌트와 팀원 팝업 패턴을 사용한다. 팀원 행의 명령 식별자와 최소 표시값만 가져오며, 회사 간 최종 이전·사건 전체 거절·철회/재발송·문서 처리·배포는 후속 범위다.
- 주요 위험은 오발송, 다른 사건 또는 권한 상실 뒤의 민감 표시, 동시 revision 충돌과 응답 유실이다. 제출은 사용자 클릭에서만 시작하고 같은 회사·소속·사건·revision·leaf·capability를 다시 확인한다. 실패 시 자동 쓰기 재시도 없이 같은 사건을 조회한다.
- Node 22.20.0/pnpm 11.3.0의 자동 테스트·lint·API/mock/hybrid Preview 빌드·Storybook·diff-check, 실제 Next 브라우저의 합성 목업/HTTP 대역, 문서 연결과 두 리뷰를 검증한다. 실제 업무 사건 검증은 [11/26 사용자 프론트 우선 결정](../README.md#frontend-first-20261126)의 공동 QA에 두고 실행 식별자·승인된 합성 사건, 역할별 계정, 변경/복구 범위가 준비되면 MERGE-05~08을 진행한다.

### 근거와 승인 범위

| 구분 | 2026-12-09 KST 확인 |
| --- | --- |
| 프론트 선행 | [DEV-34 #94](https://github.com/mate-pjt/mate-frontend/pull/94)와 [DEV-08 #148](https://github.com/mate-pjt/mate-frontend/pull/148)의 병합 커밋은 시작 main에 포함된다. 두 작업의 실제 QA 차단은 각 기록에 남는다. |
| 소유 정책 | [중앙 회사 합치기 정책](https://github.com/mate-pjt/mate-docs/blob/4d140eff82b690b0c7ab08d53cbb5418e7782da0/docs/domain/company/merge-and-dispute.md)과 POL-16 D2를 적용한다. |
| 소유 소스 | 백엔드 `dev` `e21542753978da94c7fb0bd3ebe3f44ef1d9daa8`의 [Controller](https://github.com/mate-pjt/mate-backend/blob/e21542753978da94c7fb0bd3ebe3f44ef1d9daa8/mate-api/src/main/java/kr/co/mate/mate_api/adapter/input/web/companymerge/CompanyMergeController.kt), [검토 저장](https://github.com/mate-pjt/mate-backend/blob/e21542753978da94c7fb0bd3ebe3f44ef1d9daa8/mate-api/src/main/java/kr/co/mate/mate_api/adapter/out/persistence/companymerge/CompanyMergeReviewWriter.kt), [조회](https://github.com/mate-pjt/mate-backend/blob/e21542753978da94c7fb0bd3ebe3f44ef1d9daa8/mate-api/src/main/java/kr/co/mate/mate_api/adapter/out/persistence/companymerge/CompanyMergeQueryPersistenceAdapter.kt)에서 검토 개시·대표자 별도 승인·일괄 적용과 대상별 읽기를 확인했다. |
| 배포 기록 | [최신 dev CI](https://github.com/mate-pjt/mate-backend/actions/runs/47756356160)의 verify/publish는 성공했고 test deploy는 실패했다. [앞선 성공 배포](https://github.com/mate-pjt/mate-backend/actions/runs/47518279741)의 SHA는 `05d69ba4e5e5ec717729f75be12d08ffffa44791`이다. |
| 게시 계약 | [테스트 OpenAPI](https://api-test.mate-bid.com/v3/api-docs) 3.1.0/v1의 122개 경로 중 통합 17개, SHA-256 `f44db44570da8bb02fd436017a2849f626b119f690f71333a9aa975a215d506e`. current/exact, 단건·묶음 팀원 결정, 수동 설정 결정, 대표자 승인과 409를 대조했다. |
| 실행 SHA / 실제 응답 | 미확인 / 실제 업무 요청 미실행. |
| 이번 승인 | 12/09 사용자가 지정한 DEV-35의 검증·리뷰·커밋·push·PR·CI·정상 병합 및 로컬 main 동기화다. Chromatic 월간 한도 오류는 이 PR의 예외다. 실제 데이터 사용·변경·복구와 배포는 공동 QA 또는 소유자 범위를 따른다. |

### 착수 체크포인트

- `feat/dev-35-company-merge-review`는 로컬/원격 main `0584faaf0f4ae18245680593719a8103e3e26987`에서 만들었다. 기존 같은 Task 브랜치·PR은 없었다. 원본 checkout의 11개 수정 문서 및 신규 12/09 백엔드 재개 조사 문서는 별도 작업으로 확인했으며 독립 작업트리는 깨끗했다.
- Context Audit은 package/scripts와 7개 공급원·하네스·WBS 후보 조건을 현행 기준에 대조했다. G02가 팀원·자료를 읽고 결정하는 범위는 구현 완료 시 컨텍스트와 QA에 갱신한다. 기준선 G02와 기존 작업 이력은 유지한다.
- 다음 첫 행동은 기존 회사 Repository에 검토 응답과 네 명령을 연결하고, 정확한 사건에서만 검토 화면을 열도록 하는 것이다.


<a id="dev-35-verification"></a>

## 2026-12-09 KST · 개발과 검증 결과

- 기존 company Repository와 `/my/company-merge`에 팀원 결정, 회사 정보 일괄 결정 및 별도 대표자 승인을 연결했다. 저장 응답을 같은 사건의 증가한 revision 및 요청했던 결정과 대조한다. 역할과 소속·사건에 따라 캐시하지 않는 읽기를 재확인한다.
- 대표자 전환은 실제 관리자 전체 권한 계약을 사용한다. 기존 대표자의 별도 승인이 필요하면 회사 정보 결정 뒤 현재 후보와 revision으로 승인한다. 소속이나 자료의 실제 이전과 사건 전체 거절은 DEV-36·37에서 다룬다. [QA와 화면 대응](../../../qa/company-merge.md#dev-35-local-qa)

| 구분 | 명령·환경 | 결과 |
| --- | --- | --- |
| 전체 자동 | `pnpm test` | Vitest 50파일·1,429건 통과. DEV-35 계약·권한·동시성은 35건이다. |
| 정적 검사·빌드 | `pnpm lint`, `pnpm build` | lint와 CI 대응 API·mock·hybrid Preview 빌드 3개 통과. |
| Storybook | `pnpm build-storybook` | 통과. 기존 크기 경고는 빌드를 막지 않았다. |
| 실제 Next의 브라우저 | Aside Chromium, 합성 목업 및 루프백 HTTP 대역 | 1920×1080·390×844 검토 화면, 단건·선택·직급 그룹, 대표자와 0·false·null, 뒤로/재조회, 권한 및 409·저장 뒤 503을 확인했다. |
| 실제 개발 업무 | MERGE-05~08 | 0통과·4차단. 공유 개발 서버의 실행 식별자, 합성 사건·역할별 계정 및 결정 기록의 복구 범위를 준비한다. |
| 보조 TypeScript | `pnpm exec tsc --noEmit --incremental false` | 시작 main과 결과가 동일하다. 두 기존 테스트 파일의 오류 5개가 있으며 정식 Next 빌드 및 Vitest는 통과했다. |
| 문서 | 상대 링크·앵커·114개 작업과 의존성·원본 79개·기준선 및 `git diff --check` | 작업 114개·의존성 156개와 원본 79개, 변경 범위와 기존 이력을 확인했다. |

- 테스트 도구 교정 2회에서 공용 Button의 지원 크기를 적용하고, 신규 테스트 호출의 AuthAccess 타입을 맞췄다. 동일 시점에 단계 이동의 초점을 정리했다. 보조 검증 환경의 pnpm 링크와 HTTP 합성 응답의 누락 필드는 격리 환경에서 교정했다. 공식 검증을 재실행했다.
- Documentation Update Check는 data-access·architecture·plan, 실행 가이드와 QA 인덱스·사례, 현재 작업 기록·WBS를 동기화했다. 기존 원본·coverage 매핑, package/scripts 및 하네스는 현재 내용이 유효하다. [AI Review와 독립 verifier](../reviews/DEV-35.md#dev-35-review)

<a id="dev-35-handoff"></a>

## 다음 작업 인계 · POL-03

P0의 실제 통합 자원과 QA-16의 선행 결과를 기다리는 상태를 확인했다. P1에서 [POL-03](POL-03.md)의 기존 전체 목록·선택/전체 해제 계약 공백에 변화가 있다. 게시 OpenAPI에 카테고리를 생략할 수 있는 전체 목록 GET 및 일괄 해제 POST가 있고, 백엔드에 두 계약이 병합됐다. POL-03을 기다리는 DEV-04와 DEV-04를 기다리는 DEV-05의 대기는 이어진다. [백엔드 PR #149](https://github.com/mate-pjt/mate-backend/pull/149) · [백엔드 PR #173](https://github.com/mate-pjt/mate-backend/pull/173) · [테스트 OpenAPI](https://api-test.mate-bid.com/v3/api-docs)

다음 대화에서는 POL-03의 A01·A02를 GET의 전체/분류별 정렬·페이지·건수와 POST의 선택/전체 대상·실패 후 상태 조회에 대조해 정책 확인을 시작한다. 실행 환경 식별자와 실제 역할/해제·복구 조건을 확인한다. 이번 인계는 WBS의 후보 선정까지만 적용하고 POL-03의 기존 상태는 자체 Gate를 따른다.

<a id="dev-35-delivery"></a>

## Git 전달

`feat/dev-35-company-merge-review`의 목적별 런타임·테스트·문서 커밋을 전달한다. 이번 PR의 Chromatic 월간 한도 예외와 실제 공동 QA 차단을 분리한다. [작업 브랜치의 PR](https://github.com/mate-pjt/mate-frontend/pulls?q=is%3Apr+head%3Afeat%2Fdev-35-company-merge-review)에서 최종 head의 CI·검토·병합 상태를 확인한다.

기존 재개 조사 문서가 WBS와 plan에 걸쳐 있다. 원본 체크아웃의 미커밋 내용은 로컬 보존 브랜치에 둔다. 병합 후 독립 체크아웃의 로컬 main을 원격 main으로 fast-forward하고 두 작업트리의 상태를 확인한다.
