# DEV-21 · 회사 프로필 이미지 변경

[현재 상태·우선순위는 WBS에서 확인](../README.md) · [운영 규칙](../workflow.md) · [기준선](../baseline.md)

## 작업 정의

- 유형: 개발
- 원본 항목: U03
- 선행 작업: [POL-12](POL-12.md) / [DEV-08](DEV-08.md)
- 목적/범위: 권한과 업로드 계약이 확정된 프로필 이미지만 변경한다.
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

- [x] 형식/크기·권한·업로드 실패/재시도·계정 변경을 확인한다
- [x] 서명 정보 비노출·완료 후 이미지 갱신·삭제 허용 정책을 검증한다
- [x] 현재 package scripts로 필요한 test/lint/build·diff-check와 영향 시 Storybook 검증을 통과한다.
- [x] 요구사항 Gate에서 정한 실제 API/브라우저·권한·오류 사례와 필요한 QA case를 검증한다. 외부 조건으로 못 하면 차단/미실행과 이미 승인된 예외를 기록하며 전체 기능 통합 PASS로 표시하지 않는다.
- [x] Documentation Update Check 및 verifier/ai-review를 통과한다. 구현만 마친 상태는 완료가 아니다.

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

<a id="dev-21-pol-12-handoff"></a>

## 2026-11-13 · POL-12 이미지 관리 계약 선행 인계

- 승인/근거: [POL-12 D2·이미지 공백](POL-12.md#pol-12-api-gaps), Figma3135:70640/관련 직접편집 frame의 JPG/PNG·최대5MB 안내. 이번 source/개발 OpenAPI에서 회사 로고 전용 관리 계약을 확인하지 못했으며 backend 전체의 기능 불가능을 단정하지 않는다.
- 추가 완료/재개 기준: 이미지 식별자/조회·업로드 세션/완료·교체/삭제, 정확 byte 한도·실제 형식/MIME·픽셀/URL 보안, leaf·회사/계정·expectedVersion/충돌·실패/잔존/기존 파일 정리·원복 계약을 먼저 확보한다. 필드명/endpoint·5MB의 임의 byte 해석을 확정하지 않는다.
- 기존 가입 문서 업로드·서명 정보나 프론트 임시 이미지 URL을 로고 저장 API로 재사용하지 않는다. 확보 후 opaque handle/HTTP 내부 전송·계정별 격리/미확정 처리 원칙과 실제 파일/경쟁/복구·모바일 [CUPD-15/17/18](../../../qa/my-company.md#pol-12-update-qa)을 자체 Gate에서 설계한다.
- POL-12 정책/Git 전달은 DEV-08 선행/실제 자료·사용·변경·복구 승인이나 로컬 선행 예외가 아니다. 제품 구현/파일 업로드 미실행·기존 차단을 유지한다. 현재 상태는 WBS에서만 확인한다.

<a id="dev-21-readiness-20261209"></a>

## 2026-12-09 KST · 프로필 사진 업로드·교체 계약 확인

업로드 세션, 저장소 PUT, 교체 확정과 회사 조회의 `profilePhotoUrl`을 확인했다. POL-12·DEV-08을 바탕으로 편집 권한, JPG/PNG·5MB 경계, 실패 시 기존 사진 표시, 서명 만료·재조회·CORS를 자체 요구사항 Gate에서 확인한다. PR 화면 증거는 저장소 대역을 사용했다. [PR #182](https://github.com/mate-pjt/mate-backend/pull/182) · [백엔드 재점검](../audits/2026-12-09-backend-readiness.md#backend-20261209-reopen)

<a id="dev-21-dev-13-handoff"></a>

## 2026-12-11 KST · DEV-13에서 인계

WBS의 첫 적격 후보로 선택됐다. 선행 [POL-12](POL-12.md#pol-12-api-gaps)와 [DEV-08](DEV-08.md#dev-08-verification), 게시된 이미지 업로드·교체 계약이 근거다. [선정 이유](DEV-13.md#dev-13-handoff)

다음 대화에서 POL-12 D2와 현재 계약을 대조한다. 회사 조회의 현행 사진, 편집 권한, JPG/PNG·용량, 만료·교체 실패 뒤 기존 사진 유지, 삭제의 제공 범위와 사용할 QA 자원을 자체 Brief에서 확인한다. 이번 인계에서 DEV-21 제품 구현·업로드는 시작하지 않았다.

<a id="dev-21-brief"></a>

## 2026-12-11 KST · 착수 범위와 설계

- DEV-21은 U03 중 `/my/company`의 회사 프로필 사진 조회·업로드·교체만 담당한다. 개인 Google 사진, 가입 문서, DEV-20의 일반 편집, 사진 삭제·이전 사진 복구, 저장소 운영·배포는 범위 밖이다.
- 승인 범위는 POL-12 D2와 [버전 설명 정정](POL-12.md#pol-12-mat-287-handoff), 2026-11-16 [MATEP-281](https://app.plane.so/mate-pjt/browse/MATEP-281/)에 기록된 앱 사진·실패 시 보존 방향, 2026-12-11 이 대화 사용자 답변 `조회·업로드·교체만 진행 (권장)`에 따른다. 마지막 확정이 반영되는 백엔드 동작은 두 편집자의 충돌을 검출하는 보장이 아니다. 저장소에서 기존 사진과 미확정 파일이 자동 정리되지 않는 한계를 그대로 기록한다. 삭제·복구나 새 보존 정책을 확정하지 않는다.
- 백엔드 [PR #182](https://github.com/mate-pjt/mate-backend/pull/182) 병합 `da5f7dc94144`, 현재 `dev` `f246c5a4610d` 소스, [개발 OpenAPI](https://api-test.mate-bid.com/v3/api-docs)를 각각 확인했다. [테스트 배포 CI](https://github.com/mate-pjt/mate-backend/actions/runs/48304415478)의 deploy는 성공했으나 실행 중 식별자·인증 업무 응답·실제 S3 전송은 확인하지 않았다.
- 조회는 `COMPANY_INFORMATION_VIEW`, 교체는 `COMPANY_INFORMATION_EDIT`과 현재 활성 소속을 사용한다. JPG/PNG, 1~5,242,880바이트와 파일 SHA-256, 10분 저장소 PUT, `uploadId`로 교체 PUT을 연결한다. 파일 머리 바이트와 MIME을 대조하고 브라우저 디코딩을 확인하되 별도 픽셀 제한·악성 파일 검사를 보장하지 않는다. 전송·확정 실패에 기존 사진을 보존한다. 명시적 `503` 응답의 동일 ID 확정 재시도와 응답 유실 뒤 읽기 전용 확인을 구분한다. 별도 DELETE는 명세와 소스에 없다.
- [직접 편집 3135:69602](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3135-69602)의 `사진 바꾸기`(3910:133136)와 [교체 완료 3135:70640](https://www.figma.com/design/Eayi1SWD8Xq8tGBmlp5SV2/?node-id=3135-70640)의 성공 토스트(3135:70647)를 확인했다. 70640은 기존 기록의 업로드 창이 아니라 성공 상태다. 현재 나의 회사 기본정보 헤더에 사진 조작만 둔다. 전체 직접 편집 화면은 DEV-20의 소유이며 전체 화면에 대한 별도 디자인 예외는 확인하지 않았다.
- 수정 대상은 `src/data/company`의 사진 계약·HTTP/mock·client 포트, `src/features/company/company-profile-photo.ts`, `src/components/my/company-profile-photo.tsx`와 `my-company-client.tsx`, 사진 계약·흐름 테스트, 관련 QA·작업·WBS·리뷰 문서다. 기존 dossier 업로드에 사진을 섞지 않는다. 기본정보·DEV-08 카드 흐름은 두고 사진 읽기·오류를 독립시킨다. 저장소 주소·서명 정보는 HTTP 내부에만 두고 화면에는 Blob만 넘긴다. mock에는 합성 사진 선택 여부만 계정과 회사별로 보존한다.
- 순서는 데이터 경계 → 현재 소속·권한·화면 수명과 사진 UI → 자동·브라우저 검증 → Documentation Update Check와 두 리뷰다. 실제 스크립트는 `pnpm test`, `pnpm lint`, API/mock/hybrid `pnpm build`, `git diff --check`다. 로컬 Next의 목업과 HTTP/저장소 대역을 분리해 320/390/데스크톱, 파일·권한·실패·재시도·경쟁·회귀를 검증한다. 실서버 CUPD-15/17/18은 승인된 합성 계정/회사·파일, 사용·잔존·복구 조건과 실행 식별자가 확보된 공동 일정에서 수행한다.

| 시점 | 확인 및 다음 행동 |
| --- | --- |
| 착수 | 로컬·원격 `main` `28b91031546a`와 POL-12 #76·DEV-08 #148 병합을 확인했다. 미커밋 변경·기존 DEV-21 브랜치는 없었다. 전용 `feat/dev-21-company-profile-photo` 워크트리에서 사진 Repository와 해당 화면만 연결한다. |
| 구현·첫 검사 | 사진 계약·권한과 화면을 연결했다. 첫 41건 검사에서 같은 회사의 소속 ID가 바뀌었을 때 권한 실패를 전송 뒤 편집권한 회수처럼 처리하는 문제를 확인했다. 수정 1/3에서 발송 전 범위 실패를 즉시 가리도록 했다. 전체 재검사와 로컬 브라우저를 이어간다. |

<a id="dev-21-verification"></a>

## 2026-12-11 KST · 검증과 문서 갱신

- Node 22.20.0·pnpm 11.3.0에서 `pnpm test` 55파일·1,540건(DEV-21 신규 43건), `pnpm lint`, `pnpm build` API/mock/hybrid 3개가 통과했다. 운영 모드 시작 시 mock을 포함한 Preview 결과물이 거부되는 것을 확인했다. 공용 UI와 Storybook을 변경하지 않아 `pnpm build-storybook`은 이번 로컬 검사에서 제외한다.
- Aside 브라우저의 HTTP·저장소 전송 대역 12개 시나리오, 전체 mock 2개, hybrid 1개를 확인했다. 320·390·1440px, 키보드·초점, 5MB 안내와 입력단 거부, 읽기 전용, 만료·전송 실패, `503` 확정만 재시도, 손상 응답 뒤 GET, 확정 성공 뒤 사진 읽기 실패와 화면 이탈을 포함한다. [회사 QA와 요청 수](../../../qa/my-company.md#dev-21-local-qa)
- 실제 개발 서버의 권한별 GET·업로드·교체 및 실제 S3 CORS는 미실행이다. 소스 commit, 성공 배포 기록, Swagger 게시와 실행 중 식별자/업무 응답을 구분했다. 이전 사진 파일·미확정 파일의 자동 정리와 삭제/복구를 구현 또는 통과로 표시하지 않는다. 해당 환경·합성 자원·잔존/복구 승인은 공동 QA에서 얻는다.
- Documentation Update Check는 WBS·이 기록·회사 QA와 브라우저 증거를 갱신한다. `data-access.md`와 `architecture.md`에는 사진 경계, `plan.md`에는 검증 링크만 기록한다. 반복된 Figma 출력 범위는 `ai-failures.md`에 보관한다. package/scripts·설정·하네스·coverage와 원본 기준선은 변경하지 않았다.
- 초기 시작 오류는 외부 검증 사본에서 pnpm이 연결한 설치 디렉터리의 교체 확인을 요구한 것이었다. 사본의 symlink만 해제하고 `pnpm install --frozen-lockfile --prefer-offline`으로 해결했다. 제품 수정 횟수에는 포함하지 않는다. 제품 자동 수정 2/3과 재시험 결과를 위 체크포인트에 기록했다.

- 최종 제품·테스트 diff의 독립 verifier는 PASS이며 Blocker/Major/Minor가 없다. 첫 리뷰 뒤 보완과 재검증은 아래 기록을 따른다. 두 리뷰 결과는 [DEV-21 검토 기록](../reviews/DEV-21.md#dev-21-review)과 연결한다. WBS·인계 마무리 뒤 추가된 문서 diff와 링크도 별도 확인한다.

<a id="dev-21-delivery"></a>

## Git 전달 기준

이 대화 사용자는 DEV-21의 리뷰 뒤 목적별 커밋·push·PR·최종 head CI 확인·저장소 정상 병합·로컬 main fast-forward를 승인했다. 이번 PR에서 확인되는 Chromatic 월간 한도는 별도 예외다. 이전 승인이나 이 예외를 실제 업무 API, 인프라 배포, 보호 규칙 우회에 적용하지 않는다. `feat/dev-21-company-profile-photo`의 런타임·테스트·문서를 분리하고 PR을 `type: feature`로 등록한다. 최종 검사·병합은 [해당 브랜치의 PR](https://github.com/mate-pjt/mate-frontend/pulls?q=is%3Apr+head%3Afeat%2Fdev-21-company-profile-photo)과 실행 기록으로 구분한다.

### 최초 리뷰 뒤 보완

- 최초 verifier는 Major 2건을 확인했다. PNG 머리 8바이트만 있는 파일이 확정되어 기존 사진을 대체하고 표시가 깨지는 현상을 브라우저 대역에서 재현했다(발급·파일 PUT·확정 각각 1회). 또한 미확정 뒤 재조회에 실패할 때 신규 교체 잠금이 풀렸다. 수정 2/3에서 전송 전 브라우저의 실제 이미지 디코딩과 읽기 성공 전 쓰기 잠금 보존을 함께 적용했다. 기존 사진 보존 및 서버 요청 0, 재조회 실패 뒤 쓰기 1회 유지·후속 읽기 회복을 재현했다. 전체 자동 검사와 브라우저를 다시 통과한 뒤 읽기 전용 검토를 다시 요청한다.

<a id="dev-21-handoff"></a>

## 2026-12-11 KST · 다음 Task 인계

- **DEV-36 · 통합 전체/일부 승인·완료**를 한 건 선정한다. P0의 실제 통합 QA·취합은 기존 승인 및 선행을 기다린다. P1의 재개 조건과 DEV-17·20의 계약 차단, DEV-18·19의 미충족 선행은 이번 작업으로 달라지지 않았다. DEV-36은 P2 대기 순서에서 직접 선행 DEV-35가 완료된 첫 후보이고, [DEV-35 PR #154](https://github.com/mate-pjt/mate-frontend/pull/154)가 시작 `main`에 포함돼 있다.
- 다음 첫 행동은 DEV-35의 팀원·회사 정보 검토 결과와 POL-16 G03을 기준으로 통합 전체/부분 승인 및 명시 최종화의 현행 API·권한·revision을 대조하는 것이다. [DEV-36](DEV-36.md) 자체 Gate에서 MERGE-09~12 공동 검증의 합성 사건과 권한·변경·잔존/복구 조건을 확인한다. 이번 대화에서는 선정·인계만 했고 구현·QA·정책 판정을 시작하지 않았다.
