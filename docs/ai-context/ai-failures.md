# Mate AI Failure Log

Use this file to record recurring AI workflow failures and prevention rules. Do not record secrets, credentials, private customer data, or `.env` values.

## Current Known Failures

<a id="qa-05-auth-log-output"></a>

## 2026-11-02 - 로컬 서버 종료 원문 출력에 인증 거래 query 포함

- Task: QA-05 회사 조회 한정 실제 QA의 로컬 HTTPS 서버 정리.
- Expected behavior: 서버 실행/종료 결과는 비식별 경로·상태와 exit/소유 PID·포트 반환만 출력하고 인증 query 원문을 도구 출력에도 남기지 않는다.
- Actual failure: 브라우저 관측은 인증 query를 읽지 않았지만, 종료를 위해 `write_stdin` 결과를 원문 그대로 출력하면서 누적 Next 요청 로그의 callback 거래 식별자가 도구 결과에 포함됐다. 원문 값은 이 기록에 재출력하지 않는다. QA-04의 별도 관측 출력 사건도 이미 공개 기록돼 있어 반복 방지가 필요하다.
- Root cause: 자격 증명을 직접 읽는 호출뿐 아니라 프로세스 누적 로그도 민감값 출처라는 점을 종료 경로의 출력 필터에 반영하지 않았다.
- Detection command or review step: 서버 종료 도구 출력 확인 직후 사용자에게 사건을 알리고 QA-05/my-company/auth 기록과 Review Gate의 잔여 한계로 공개했다.
- Fix: 해당 값 원문을 문서/QA 증거/PR에 복사하지 않고 추가 인증을 반복하지 않았다. QA-A 로그아웃 200·두 회사 경로 refresh 401, 소유 프로세스 종료 0/잔여 없음·포트 반환을 확인했다. 이 정리는 과거 출력의 삭제나 해당 거래/모든 인증 값의 무효화 검증을 뜻하지 않는다. 서버 설정·계정/거래 회수 작업은 임의 수행하지 않았다.
- Prevention rule: 인증 전에 서버 로그 수집/출력에 query 제거를 적용한다. 시작·대기·종료 결과를 도구에 넘기기 전 안전한 요약으로 제한하고 `write_stdin` 등의 누적 stdout/stderr를 그대로 `text()`/도구 결과에 출력하지 않는다. 종료는 확인한 소유 PID/group·exit·포트 반환으로 검증한다. 읽기 전용 검토도 원문 인증 로그를 다시 열거나 인용하지 않는다.
- Related files: `docs/development/figma-v01/tasks/QA-05.md`, `docs/qa/my-company.md`, `docs/qa/auth.md`. 런타임/하네스 설정 변경은 없다.

## 2026-09-29 - 테스트 배포 브랜치 대신 main으로 OAuth 오류 분석

- Task: 테스트 서버의 Google OAuth 시작 요청 `OAUTH_REQUEST_INVALID` 진단.
- Expected behavior: 테스트 배포 대상인 백엔드 `dev`의 최신 계약과 브라우저 요청을 비교한다.
- Actual failure: `main`의 이전 소스만 보고 시작 endpoint에 해당 오류 분기가 없다고 판단해 서버 로그 확인을 우선 제안했다. `dev`에는 MAT-234 변경으로 필수 `returnOrigin` 검증이 추가되어 있었다.
- Root cause: 저장소 기본 브랜치를 테스트 서버 배포 브랜치로 가정했다.
- Detection command or review step: 백엔드 `dev`의 OAuth controller/service와 배포 workflow를 확인하고, 기존 요청의 400 및 수정 후 실제 브라우저 가입·재로그인을 비교했다. 테스트 서버의 실행 SHA 자체는 확인하지 못했다.
- Fix: OAuth 시작 요청에 현재 브라우저 Origin을 `returnOrigin`으로, 귀환 후 가입·session completion 요청에 `flowId`를 전달한다.
- Prevention rule: 배포 오류를 진단할 때 환경별 배포 브랜치·실행 식별자를 먼저 확인한다. 확인되지 않은 실행 SHA는 소스 브랜치 SHA와 구분하고, 계약 변경은 실제 브라우저 흐름으로 검증한다.
- Related files: `src/data/auth/http-repository.ts`, `src/data/shared/http.ts`, `src/app/auth/callback/`, `src/app/auth/signup/`, `docs/qa/auth.md`.

## 2026-09-27 - 공통 응답 성공 필드 오독

- Task: Google 로그인·회사 온보딩 실제 API 연결 코드 구현.
- Expected behavior: 백엔드 `CommonResponse`의 성공 응답을 정확히 판정한다.
- Actual failure: Swagger와 백엔드 저장소의 직렬화 테스트에 나온 `success`를 실제 테스트 서버 JSON 필드로 간주해, 정상 응답도 실패로 처리하는 코드가 정적 검증을 통과했다.
- Root cause: 문서·저장소 테스트와 배포된 서버의 JSON 응답을 직접 대조하지 않았다.
- Detection command or review step: 테스트 서버의 `GET /api/v1/regions`, `GET /api/v1/industries`, `GET /api/v1/bid-notices` 정상 응답과 인증 오류 응답에서 `isSuccess`를 확인했다. 같은 서버의 `/v3/api-docs` 공통 응답 스키마는 `success`로 표시한다.
- Fix: 사용자 결정에 따라 프론트 공통 응답 판정을 테스트 서버의 `isSuccess`로 통일한다. Swagger와 백엔드 저장소 테스트의 불일치는 백엔드 확인 사항으로 남긴다.
- Prevention rule: 새로운 API 경계를 작성할 때 문서뿐 아니라 배포 서버의 정상·오류 JSON 응답을 확인한다. `lint`와 `build`만으로 런타임 계약이 검증됐다고 보지 않는다.
- Related files: `src/data/auth/http-repository.ts`, `src/data/shared/http.ts`, `src/data/bids/api-types.ts`, `src/data/bids/http-repository.ts`, `src/data/bids/detail-http-repository.ts`.

## 2026-08-10 - 정적 검증만으로 PR 준비 상태 판단

- Task: Figma 기반 홈, mock 인증, 입찰공고 목록 변경의 commit/PR 준비 상태 검토.
- Expected behavior: 사용자 흐름, 보안 경계, 표시 문구와 데이터 필드의 의미까지 확인한 뒤 PR 준비 여부를 판단한다.
- Actual failure: lint, build, Storybook build는 통과했지만 mock 인증의 외부 경로 이동 가능성, 홈 카드의 가공된 필드, 비어 있는 기본 개찰 결과, `입찰개시일`과 다른 날짜 필드 사용이 후속 리뷰에서 발견됐다.
- Root cause: 정적 검사 결과를 사용자 동작과 도메인 데이터 의미 검증으로 확대 해석했다.
- Detection command or review step: 악성 `next` 값을 사용한 브라우저 흐름, 기본 query 조합 확인, 카드 원본 데이터 대조, 필터 라벨과 모델 필드 대조.
- Fix: 내부 경로 검증 함수를 추가하고, 홈 카드를 실제 mock 필드로 구성했으며, 기본 결과 fixture와 `bidStartedAt` 기간 필터를 보완했다.
- Prevention rule: PR 전 Review Gate에서 보안 입력, 기본 URL 상태, 사용자 노출 라벨과 실제 데이터 필드, fixture별 결과 차이를 별도 시나리오로 검증한다.
- Related files: `src/lib/auth-redirect.ts`, `src/app/auth/page.tsx`, `src/app/page.tsx`, `src/components/bids/bid-list-model.ts`, `src/data/bids/mock-repository.ts`.

<a id="pol-30-github-metadata"></a>

## 2026-11-12 - POL-30 GitHub 작성자 메타데이터 출력 재발

- Task: POL-30 중앙 정책/backend ref 조사.
- Expected behavior: 기존 QA-10/POL-02/DEV-63 예방 규칙을 외부 조회 전에 확인하고 branch 이름·SHA만 출력한다.
- Actual failure: branch 중첩 응답 문자열의 앞부분을 출력해 불필요한 공개 작성자 메타데이터·서명 일부가 포함됐다. 원문 값은 재인용하지 않는다. 환경파일·인증정보·업무 API 응답 조회와 구분한다.
- Root cause: 전체 응답 대신 앞부분만 표시해도 안전하다고 잘못 판단했고, 관련 실패 기록을 끝까지 읽기 전에 원격 조회를 수행했다. 문자열 길이 제한은 허용 필드 추출을 대신하지 못한다.
- Detection command or review step: primary가 출력 직후 확인해 사용자에게 공개했다. read-only verifier에도 잔여 한계를 전달한다.
- Fix: 이후 중첩 JSON을 내부에서 파싱해 branch는 SHA, tree는 필요한 경로, 파일은 필요한 본문, PR/CI는 head/check/병합 조건만 추출한다. 문서/receipt/PR에 작성자 정보나 원문 응답을 저장하지 않는다. 교정이 기존 출력을 삭제·무효화했다는 뜻은 아니다.
- Prevention rule: 기존 규칙과 함께 **원문 응답의 substring/slice도 출력 금지**다. 먼저 허용 필드로 새 객체를 구성한 뒤 출력한다. 병렬 결과 역시 각 반환값에 같은 경계를 적용한다.
- Related files: `docs/development/figma-v01/tasks/POL-30.md`, `docs/development/figma-v01/reviews/POL-30-context.md`. 제품·하네스 설정 변경으로 확대하지 않는다.

### 2026-11-16 · POL-14 조사에서 같은 출력 경계 재발

- GitHub branch 응답 전체를 출력해 작성자 메타데이터/서명 일부가 포함됐고, 첫 Figma metadata의 예시 인물 필드도 원문 출력됐다. 실제 env/credential·업무 계정/응답 조회와 구별하며 원문을 재인용하지 않는다.
- 원인: 위 실패 기록을 충분히 읽기 전에 조회했고, 병렬 반환값의 중첩 구조와 Figma text node를 허용 필드로 먼저 줄이지 않았다.
- 조치/검증: 이후 GitHub는 SHA/계약·check 필드만 파싱하고 Figma는 frame ID/일반 상태·라벨만 추출한다. Task/검토/PR에 작성자·예시 개인정보/원문 응답을 복사하지 않았다. 기존 출력의 삭제나 무노출 PASS를 뜻하지 않는다.
- 기존 예방 규칙을 유지하며 디자인 metadata도 같은 출력 경계로 다룬다. [조사/제한](../development/figma-v01/tasks/POL-14.md#pol-14-investigation)·[검토](../development/figma-v01/reviews/POL-14.md). 제품/하네스 설정 변경 없음.

## 2026-11-16 · 정책 검증에서 이전 도구 세션 임시 경로 가정

- Task/기대: POL-14 확정 시 공개 OpenAPI 재조회 지문은 도구가 반환한 현재 증거 경로를 사용하고 앞선 영구 기록의 지문과 비교한다.
- 실패/원인: 새 대화의 Aside 저장 root를 이전 세션으로 가정해 파일 존재 검사 실패. 새 경로로 수정한 뒤에도 이전 세션 원문이 남아 있다고 가정해 FileNotFoundError가 이어졌다. 제품/서버 계약 실패가 아니라 증거 수명 오판이다.
- 수정/재검증: 현재 원문을 작업 증거 폴더로 복사하고 Task에 보존된 기존 SHA256과 비교했다. 경로 검사 자동 수정2/3·세 번째 실행 PASS, OpenAPI 지문 동일·TEAM26/결정3/후속7 연결 PASS. 실패 원문에 포함된 불필요 경로/메타데이터는 여기 재인용하지 않는다.
- 예방: 임시 세션의 절대 경로/파일 잔존을 다음 대화의 근거로 가정하지 않는다. 도구가 반환한 현재 경로를 즉시 기록/작업 증거로 복사하고 문서의 고정 URL·commit/내용 지문을 복구 기준으로 둔다. 공개 계약 증거 외 env/자격/업무 개인정보를 읽거나 복사하는 규칙으로 확대하지 않는다.
- 관련: [확정 정책 검증](../development/figma-v01/tasks/POL-14.md#pol-14-verification)·[검토](../development/figma-v01/reviews/POL-14.md). 제품/하네스 설정 변경 없음.

## Failure Entry Template

```md
## YYYY-MM-DD - Short title

- Task:
- Expected behavior:
- Actual failure:
- Root cause:
- Detection command or review step:
- Fix:
- Prevention rule:
- Related files:
```

## Failure Categories To Track

- Requirement drift: implementation does not match the structured requirement or success criteria.
- Scope creep: unrelated refactor, formatting, package, or source changes are included.
- Verification gap: agent reports success without running available `package.json` scripts.
- Existing worktree damage: agent reverts or overwrites unrelated developer changes.
- Styling mismatch: UI ignores established tokens, typography, or component patterns.
- Type or build risk: code looks plausible but fails strict TypeScript or Next build validation.
- Security issue: secret, token, password, personal data, or `.env` value is requested, read, or printed.

## Prevention Rules

- Start feature work with `$feature-workflow`.
- Run `$ai-review` before PR or commit.
- Use verifier for independent PASS or FAIL when the change affects user-facing behavior or shared components.
- Use only actual scripts from `package.json`; currently `pnpm test`, `pnpm lint`, `pnpm build`, and `git diff --check` are the primary app verification commands, and `pnpm build-storybook` is required for Storybook or shared UI catalog changes.
- If automatic fixes fail 3 times, stop and ask for developer analysis instead of continuing speculative edits.

## Repository 전환 후 예방 검사 (2026-09-30)

과거 실패 이력의 경로는 현재 Repository 경로로 동기화했다. 과거의 실제 QA 판정은 변경하지 않는다.

- wrapper 오독: `tests/http.test.ts`와 `tests/bids.test.ts`에서 `isSuccess`와 잘못된 `success`, 빈 data, HTTP 오류를 검사한다.
- OAuth 계약 오독: `tests/auth.test.ts`에서 `returnOrigin`, `flowId`, 안전한 복귀 경로, 가상 가입·로그인 분기를 검사한다. 실제 배포 계약 확인을 이 대역 테스트로 대체하지 않는다.
- 정적 PASS의 확대 해석: `docs/qa/repositories.md`에서 mock 브라우저/HTTP 대역/실제 API 검증을 분리하고 이전 통합 대기를 보존한다.
- 계정 경쟁·완료 표시: 중간 verifier가 발견한 늦은 upload descriptor의 계정 오염과 등록 성공 뒤 refresh 401/403에 대한 회귀 테스트 및 완료 화면 검사를 추가한다. 계약·세션·UI를 함께 확인한다.
- 운영 guard: Next instrumentation의 throw만으로 서버 프로세스가 종료되지 않는 것을 실제 시작 검사에서 확인했다. 운영 mock 거부 시 종료 코드 1까지 검사한다.

## 2026-11-04 - GitHub 상태 조회에서 불필요한 작성자 메타데이터 출력

- Task: QA-10 개인 필터 사전 점검의 Git 전달 조건 확인.
- Expected behavior: 저장소 merge 허용 방식·main SHA/protected/필수 checks·ruleset 등 필요한 필드만 출력한다. 공개 Git 응답의 작성자 정보도 현재 작업에 필요하지 않으면 표시하지 않는다.
- Actual failure: GitHub branch 조회의 `structuredContent.content`와 중첩 응답을 그대로 도구 출력에 넘겨 공개 커밋 작성자 이름·noreply 주소·프로필 링크가 포함됐다. 실제 값은 이 기록에 복사하지 않는다. 인증정보·환경파일·API 사용자 응답을 조회한 사건과 구분한다.
- Root cause: `.env`/인증 로그만 차단하면 충분하다고 여기고, GitHub의 구조화 응답에도 불필요한 개인 식별 메타데이터가 중첩될 수 있음을 출력 경계에 적용하지 않았다.
- Detection command or review step: primary의 GitHub get_repo/main branch/rulesets 병렬 조회 결과 출력 직후 확인. 사용자와 read-only verifier에 알리고 후속 문서/검증 범위를 다시 제시했다.
- Fix: 이후 GitHub 응답을 파싱해 SHA·merge 허용·보호/checks·CI job·PR 상태 등의 허용 필드로만 투영한다. 저장용 receipt도 같은 요약만 보존하고 원문 응답은 추가 출력/재인용하지 않는다. 이 교정으로 이미 발생한 도구 출력이 삭제된 것으로 주장하지 않는다.
- Prevention rule: MCP 응답 전체, `structuredContent`, `.content` 문자열 또는 중첩 JSON을 그대로 `text()`/`notify()`/파일에 쓰지 않는다. 먼저 필요한 필드를 명시해 추출하고 오류도 안전한 상태/요약만 표시한다. 공개 작성자 메타데이터·commit signature/payload·프로필 링크를 CI/병합 검사에 함께 기록하지 않는다.
- Related files: `docs/development/figma-v01/tasks/QA-10.md`, `docs/development/figma-v01/reviews/QA-10.md`. 런타임·API·하네스 설정 변경 없음.

## 2026-11-05 - POL-02 GitHub 원문 출력 방지 규칙 미적용 재발

- Task: POL-02 정책 근거의 중앙 문서/Backend main·dev ref 확인.
- Expected behavior: branch 응답은 이름·commit SHA·필요한 상태만 추출해 표시한다. 기존 2026-11-04 예방 규칙을 첫 GitHub 호출부터 적용한다.
- Actual failure: 초기 branch 조회3건의 응답 객체와 중첩 content를 원문 출력해 작업에 불필요한 공개 커밋 작성자 메타데이터·서명/payload가 포함됐다. 실제 값은 재인용하지 않는다. 환경파일·인증정보·업무 API 개인정보를 읽은 사건과 구분한다.
- Root cause: feature 작업의 ai-failures 사전 읽기보다 원격 근거 조회를 먼저 수행했고, connector 출력에 allowlist를 적용하지 않았다. 기존 예방 규칙이 있는 같은 유형의 재발이다.
- Detection command or review step: 원문 출력 직후 기존 실패 기록을 확인하고 사용자에게 사건·교정·기록 범위를 공개했다. verifier에도 이 한계를 전달한다.
- Fix: 이후 branch 응답을 파싱해 SHA만 출력하고, tree는 필요한 파일 경로만, 파일 조회는 관련 정책/코드 본문만 표시했다. Git/CI/PR receipt도 필요한 필드만 보존한다. 이미 출력된 내용이 삭제되거나 무효화됐다고 주장하지 않는다.
- Prevention rule: 외부 호출 전에 ai-failures의 해당 출력 경계 규칙부터 확인한다. `structuredContent.content`를 먼저 해석하고 명시적 필드 투영 후 출력한다. 전체 MCP 응답·중첩 원문·Git 작성자/서명/payload는 `text`/`notify`/증거 파일에 넘기지 않는다. 오류는 상태/안전한 요약만 표시한다.
- Related files: `docs/development/figma-v01/tasks/POL-02.md`, `docs/development/figma-v01/reviews/POL-02.md`. 런타임·API·하네스 설정 변경은 없다.

## 2026-11-11 - DEV-63 GitHub 작성자 메타데이터 원문 출력 재발

- Task: DEV-63의 최신 backend dev ref 확인.
- Expected behavior: 외부 조회 전 기존 출력 예방 규칙을 적용하고 SHA·경로·필요한 계약만 표시한다.
- Actual failure: branch 응답 전체를 `text()`에 전달해 불필요한 공개 작성자 메타데이터·서명/payload가 도구 출력에 포함됐다. 실제 값은 복사하지 않는다. 환경파일·인증정보·실제 업무 응답을 읽은 사건과 구분한다.
- Root cause: 독립 조회를 묶는 과정에서 중첩 connector 응답의 allowlist 투영을 빠뜨렸다. 기존 QA-10/POL-02와 같은 유형의 재발이다.
- Detection command or review step: 원문 출력 직후 사용자에게 알리고 이후 응답을 필요한 필드로 투영했다. read-only verifier에도 한계를 전달한다.
- Fix: GitHub branch/PR/CI 조회의 중첩 JSON을 내부에서 파싱한 뒤 SHA·병합 조건·check 상태만 출력한다. tree는 관련 경로, 파일은 필요한 코드/정책만 표시한다. 이미 발생한 출력이 삭제·무효화됐다고 주장하지 않는다.
- Prevention rule: `Promise.allSettled` 결과도 응답 전체를 출력하지 않는다. 각 반환값에서 명시적 허용 필드를 먼저 추출한다. 오류 역시 상태/안전한 요약만 남긴다.
- Related files: `docs/development/figma-v01/tasks/DEV-63.md`, `docs/development/figma-v01/reviews/DEV-63.md`. 제품·하네스 설정의 변경 사유로 확대하지 않는다.

## 2026-11-11 - 생성한 Markdown에 patch 접두문자 잔존

- Task: QA-17 전수 점검 보고서와 검토 기록 생성.
- Expected behavior: 새 제목·개조식·빈 줄이 일반 Markdown으로 저장되고, 링크/ID/보존 검사뿐 아니라 실제 문서 형식도 확인한다.
- Actual failure: CF-23 보고서 블록과 이후 독립 검토 요약 블록의 줄 앞에 literal `+`가 두 번 남아 제목/목록이 정상 렌더링되지 않았다. 링크·지문 검사는 이 형식 문제를 잡지 못했고 read-only verifier가 발견했다.
- Root cause: patch용 접두문자를 문자열로 생성하는 문서 본문에도 포함했다. 내용/링크 검사와 Markdown 형식 검사를 분리하지 않았다.
- Detection command or review step: verifier가 실제 파일의 해당 블록을 읽고 지적했다. 이후 이번에 변경한 Markdown 전체에서 잘못된 줄 시작 접두문자와 CF 제목 개수를 검사했다.
- Fix: 문제가 있는 새 블록의 접두문자만 제거하고 내용·원본 이력을 유지했다. 문서 검사에 형식 검사를 추가하고 전체 재검사·같은 verifier의 freshness를 다시 수행한다.
- Prevention rule: patch 자체와 파일에 저장할 문자열을 구분한다. 생성 후 새 제목/목록 블록을 직접 읽고, 링크/ID 검사와 함께 잘못된 patch 접두문자·발견 제목의 누락을 검사한다. 앞선 PASS 뒤 검토 요약을 붙인 경우도 같은 검사를 다시 실행한다.
- Related files: `docs/development/figma-v01/audits/2026-11-11.md`, `docs/development/figma-v01/reviews/QA-17.md`. 제품 코드·설정·실제 업무 API 변경 없음. 검사 스크립트는 저장소 밖 감사 증거 디렉터리에 보존한다.

## 2026-11-12 - 적용 버튼 이동으로 팝오버 닫기 경계 변경

- Task: DEV-55 개인 필터 도구막대 배치 정렬.
- Expected behavior: 열린 필터의 미저장 draft는 ‘내 맞춤’ 수동 적용 전에 닫히며 계정의 저장 조건만 URL에 적용된다.
- Actual failure: 적용 버튼을 toolbar rootRef 내부로 옮기면서 기존 outside pointerdown의 contains 검사에 걸려 팝오버가 남았다. 실제 Next에서 미저장 서울 draft가 지역 없는 저장 조건 적용 뒤에도 남는 것을 재현했다. 첫187 tests·브라우저 개별 동작 검증과 primary ai-review는 이 조합을 놓쳤고 독립 verifier가 Major로 발견했다.
- Root cause: 이벤트 핸들러 내용 보존만 확인하고 DOM 소속·ref/이벤트 경계의 변화가 기존 닫기 동작에 미치는 영향을 조합 검증하지 않았다.
- Detection command or review step: read-only verifier의 source 대조와 SAVED 준비→지역 draft 변경→내 맞춤 적용→잔존 팝오버/URL 대조. Task에 교정 전 manifest·FAIL을 보존한다.
- Fix: toolbar가 선행 action render callback에 close 함수를 제공하고 클릭/Enter/Space 모두 닫은 뒤 기존 적용 함수를 호출한다. 해당 세 입력과 재개방 draft·계정 불변을 실제 Next에서 재검증하고 두 리뷰를 다시 수행한다. 최종 결과는 DEV-55 검토 기록을 따른다.
- Prevention rule: 버튼/팝오버 DOM을 옮길 때 기존 contains·바깥 클릭·focus/keyboard·전파 경계를 함께 확인한다. ‘미저장 draft가 열린 상태→새 적용 동작→닫힘→재개방은 현재 적용값’ 순서를 회귀에 포함하며 handler가 같다는 사실만으로 행동 보존을 주장하지 않는다.
- Related files: `src/components/bids/bid-filter-toolbar.tsx`, `src/components/bids/bid-list-client.tsx`, `docs/development/figma-v01/tasks/DEV-55.md`, `docs/development/figma-v01/reviews/DEV-55.md`. 데이터 계약·별도 제품 정책 변경은 없다.

## 2026-11-12 - 최신 필터 조회와 탐색 의도 사이의 경쟁

- Task: DEV-55 후속 최신 GET·동등성 표시.
- Expected behavior: 최신 조회 중 사용자가 목록 필터/검색/화면을 변경하면 이전 조회가 그 의도를 덮지 않는다.
- Actual failure: 실제 window URL만 수명으로 비교해 router.push 이후 새 RSC가 도착하기 전의 공백에서 이전 GET이 유효했다. 검색 RSC1.2초·GET0.4초 대역 순서에서 새 검색이 사라지고 personal=1이 적용됐다. 초기213 tests와 정상 URL 변경 검증만으로는 드러나지 않았고 read-only verifier의 조합 검토로 재현했다.
- Root cause: 탐색 완료를 사용자 의도 발생과 같은 시점으로 취급했다.
- Detection command or review step: 실제 Next에서 새 검색의 RSC를 보류한 동안 먼저 apply GET을 완료하고 query/URL을 대조했다.
- Fix: 중앙 navigate에서 router.push 전에 조회 controller를 dispose하고 AbortSignal/pending 수명을 종료한다. 같은 지연 순서와 URL 왕복·계정/화면 종료, 최신 적용 전체 흐름을 재검증한다. 최종 결과는 후속 Task/QA/리뷰 기록을 따른다.
- Prevention rule: 비동기 조회가 URL을 적용할 때 탐색 의도·URL commit·응답 도착을 별도 사건으로 검증한다. URL 변경 완료 뒤의 취소만으로 수명 보호를 주장하지 않는다.
- Related files: `src/components/bids/bid-list-client.tsx`, `src/features/bid-notice-filters/apply-controller.ts`, `docs/development/figma-v01/tasks/DEV-55.md`. 기존 source/DTO·별도 저장 정책은 바꾸지 않는다.

## 2026-11-12 - DEV-60 GitHub 작성자 메타데이터 출력 재발

- Task: DEV-60 현행 backend dev 확인.
- Expected behavior: 기존 출력 예방 규칙을 외부 호출 전에 적용해 SHA·필요 경로/계약만 표시한다.
- Actual failure: branch 중첩 응답 전체를 도구 출력에 전달해 불필요 공개 작성자/서명 메타데이터가 포함됐다. 원문 값은 기록하지 않는다. 환경파일·인증정보·실제 업무 응답 조회와 구분한다.
- Root cause: 여러 독립 도구 결과의 공통 출력 경계에서 필드 투영을 누락했고 실패 기록의 해당 규칙을 읽기 전에 호출했다.
- Detection command or review step: primary가 원문 출력 후 확인해 사용자에게 공개했으며 Task와 독립 verifier에 한계를 전달한다.
- Fix: 이후 tree는 관련 경로, 파일은 필요한 코드/정책 본문, Git/CI/PR은 SHA·check·병합 조건만 투영한다. 이미 발생한 출력의 삭제/무효화를 주장하지 않는다.
- Prevention rule: 원격 호출 전 해당 실패 규칙을 먼저 읽고 각 응답 유형의 allowlist를 정한 뒤 호출한다. 전체 structuredContent/content·중첩 원문·substring을 그대로 출력/저장하지 않는다.
- Related files: `docs/development/figma-v01/tasks/DEV-60.md`, `docs/development/figma-v01/reviews/DEV-60-context.md`. 제품/하네스 설정 변경 없음.

<a id="pol-08-output-projection"></a>

## 2026-11-13 - POL-08 원격 응답/디자인 출력의 선별 누락 재발

- Task: POL-08 중앙 정책/backend/Figma 조사.
- Expected behavior: 기존 예방 규칙을 먼저 적용해 Git은 ref/SHA, Figma는 관련 이력 frame/문구만 표시한다.
- Actual failure: 초기 branch 응답 전체에 공개 작성자/서명 메타데이터가, 넓은 Figma metadata에 불필요한 연락처 예시가 포함됐다. 실제 값은 재인용하지 않는다. 환경파일/credential을 읽은 사건과 구분한다.
- Root cause: 필요한 필드를 추출하기 전에 여러 도구 응답을 공통 출력 경계에 그대로 넘겼고 관련 실패 기록을 끝까지 읽기 전에 조회했다. 출력 길이 제한도 필요한 범위 선별을 대신하지 못한다.
- Detection command or review step: primary가 출력 후 확인하고 사용자에게 공개했다. Task/독립 verifier에도 잔여 한계를 전달했다.
- Fix: 이후 ref/SHA·관련 source 본문·schema key·허용 frame 문구/비식별 공개 조회 필드만 추출한다. 문서/PR/receipt에 원문 metadata/연락처·임시 Figma asset URL을 복사하지 않는다. 이전 도구 출력이 삭제됐다고 주장하지 않는다.
- Prevention rule: 원격 호출 전 응답 유형별 출력 allowlist를 정하고 내부 파싱 뒤 새 객체를 만든다. 전체/중첩 원문·부분 문자열을 출력하지 않는다. Figma도 기능에 필요한 하위 노드 또는 문구만 추출한다.
- Related files: `docs/development/figma-v01/tasks/POL-08.md`, `docs/development/figma-v01/reviews/POL-08-context.md`. 제품/하네스 설정 변경 없음.

<a id="pol-08-endpoint-inference"></a>

## 2026-11-13 - 전용 endpoint 부재를 기능 연결 불가로 확대

- Task: POL-08 정정 차수 조회 계약 조사.
- Expected behavior: 전용 endpoint 유무와 기존 공개 API 조합으로 필요한 데이터를 얻을 수 있는지를 별도 조사한 뒤 제공 경계를 설명한다.
- Actual failure: 전용 이력 API/상세 이력 필드가 없음을 확인한 뒤 기존 목록의 no-view 경로를 충분히 대조하지 않고 ‘연결하려면 새 backend 계약이 필요’하다고 설명해 사용자 추가 질문/조사가 발생했다.
- Root cause: 문서의 endpoint 이름/상세 shape에 집중했고 기존 공고 단위 목록·keyword/상태 조건·차수 식별자·페이지/저장 key를 함께 읽지 않았다.
- Detection command or review step: 사용자 ‘결정 전에 백엔드 계약을 더 조사’ 요청 후 source/Swagger·읽기 전용 공개 GET3건과 독립 verifier로 no-view 경로를 확인했다.
- Fix: 기존 API로 공개 수집 차수를 조회할 경로가 있다는 점과 부분 검색/페이지/수집 완전성 한계를 설명하고 초기 연결 불가 판단을 정정했다. 사용자가 최종 선택한 전용 계약 선행은 별도 정책 결정으로 기록한다. 이 결정이 초기 단정을 사후 정당화하지 않는다.
- Prevention rule: 미지원 판단 전 저장 identity→기존 조회 입력/필터→응답 식별자/페이지→공개 경계→현재 소비 계층을 대조한다. 데이터 부재/전용 계약 부재/조합 가능성/전체 이력 보장은 구분하고 제한된 성공 응답을 제품 통합 PASS로 확대하지 않는다.
- Related files: `docs/development/figma-v01/tasks/POL-08.md`, `docs/development/figma-v01/reviews/POL-08-sources.json`. 새 endpoint/제품 구현은 하지 않았다.

<a id="pol-09-asset-output"></a>

## 2026-11-13 - POL-09 Figma 임시 이미지 주소 출력 재발

- Task: POL-09 정책 설명을 위한 관련 Figma 카드 screenshot 조회.
- Expected behavior: tool 응답의 임시 asset 주소를 내부 다운로드에만 사용하고, 사용자에게는 영속 Figma node 링크·로컬 이미지 파일을 전달한다.
- Actual failure: screenshot 응답의 text content를 그대로 출력해 임시 asset 주소가 도구 출력에 포함됐다. 실제 주소는 다시 기록하지 않는다. 환경파일·실제 계정 credential을 읽은 사건과 구분한다.
- Root cause: 기존 allowlist 원칙을 Git/source/Figma metadata에는 적용했지만 screenshot 응답에는 같은 출력 경계를 적용하지 않았다.
- Detection command or review step: primary가 출력 직후 확인해 사용자에게 알리고 부분 이미지를 로컬 파일로 전달했다.
- Fix: 이후 URL은 내부 파싱/다운로드 인자에만 사용하고 node ID·크기·로컬 경로·종료 코드만 출력한다. 문서/PR/receipt에 임시 URL을 복사하지 않는다. 이전 출력 삭제를 주장하지 않는다.
- Prevention rule: 이미지 응답도 외부 원문이다. `content`를 그대로 출력하지 않고 매 응답 종류마다 허용 필드의 새 객체를 만든다.
- Related files: `docs/development/figma-v01/tasks/POL-09.md`, `docs/development/figma-v01/reviews/POL-09-context.md`. 제품/하네스 설정 변경 없음.

## 2026-11-13 - DEV-56 Figma 자산 주소 선별 누락 재발

- Task: DEV-56 공통 헤더 디자인 조사.
- Expected behavior: Figma 응답에서 필요한 node/코드·치수만 선별하고 임시 asset URL은 내부 다운로드에만 사용한다.
- Actual failure: 초기에 전체 화면 코드의 자산 상수가 도구 출력에 포함됐다. 필터가 `www.figma.com`을 포함하지 않아 임시 URL을 놓쳤다. 실제 주소를 재기록하지 않는다. 실제 계정 credential/환경파일을 읽은 사건과 구분한다.
- Root cause: 차단 정규식으로 전체 응답을 정화하려 했고 출력 allowlist를 먼저 구성하지 않았다.
- Detection command or review step: primary가 원문 출력 뒤 확인·사용자에게 알렸고 read-only verifier에도 이 한계를 전달한다.
- Fix: 이후 관련 GNB child node·치수·비식별 결과만 새 객체로 출력한다. 영속 Figma node 링크와 합성 브라우저 캡처만 문서/PR에 저장한다. 과거 도구 출력이 삭제됐다고 주장하지 않는다.
- Prevention rule: 외부 응답은 출력할 필드와 하위 노드를 먼저 정한다. URL 차단 정규식/부분 문자열은 allowlist를 대신하지 않는다. 실제 로그인은 DOM 결과의 일치 여부와 경로/HTTP 상태만 남기고 응답 본문/헤더·이름·메일·OAuth query를 저장하지 않는다.
- Related files: `docs/development/figma-v01/tasks/DEV-56.md`, `docs/development/figma-v01/reviews/DEV-56-context.md`. 도구/하네스 설정 변경 없음.

<a id="pol-10-figma-metadata-output"></a>

## 2026-11-13 - POL-10 Figma 메타데이터의 예시 신원 필드 출력 재발

- Task: 소속 신청 취소의 대기/완료 상태 조사.
- Expected behavior: 기존 POL-08의 디자인 응답 allowlist 규칙을 적용해 필요한 버튼/완료 안내의 노드 ID와 문구만 표시한다.
- Actual failure: 대기 frame metadata 원문을 도구 출력에 전달해 작업과 무관한 예시 신원/연락처 필드가 포함됐다. 값을 재인용하지 않는다. 실제 계정 응답·환경파일·credential을 읽은 사건과 구분한다.
- Root cause: frame metadata도 외부 응답이라는 기존 규칙을 적용하지 않고 전체 문자열을 출력했다. 하위 버튼/안내 노드가 알려진 뒤에도 frame 전체 응답을 선별 없이 표시했다.
- Detection command or review step: primary가 원문 출력 후 사용자에게 공개했고 Task/Context Audit 및 read-only verifier에 잔여 한계를 전달한다.
- Fix: 이후 지정 버튼/toast/CTA 하위 노드의 text만 읽고 허용 필드로 출력했다. 임시 이미지 주소·원문 metadata·신원 예시는 문서/QA/PR에 복사하지 않는다. 기존 도구 출력이 삭제·무효화됐다고 주장하지 않는다.
- Prevention rule: 디자인 metadata도 원문/부분 문자열을 그대로 출력하지 않는다. 먼저 필요한 노드 ID·상태·비식별 문구의 allowlist를 정하고 새 결과 객체로 투영한다. 기능에 불필요한 예시 신원 필드는 증거로 보관하지 않는다.
- Related files: `docs/development/figma-v01/tasks/POL-10.md`, `docs/development/figma-v01/reviews/POL-10-context.md`. 제품·하네스 설정 변경 없음.

<a id="dev-15-nested-401"></a>

## 2026-11-13 · DEV-15 후속 조회의 최종401 누락

- Task: 소속 신청 취소 후 완료/충돌의 최신 상태 확인.
- Expected behavior: 명령 자체와 후속 조회 모두 최종401이면 보호 자료를 숨기고 로그인/복귀로 연결한다. 이미 확인된 취소 성공은 별도 완료 안내로 보존한다.
- Actual failure: 독립 verifier가 Major1로 판정했다. 충돌 뒤 `load` catch는 error 객체를 버리고, 성공 뒤 catch는 모든 오류를 일반 경고로 바꿔 최종401을 UI에 전달하지 않았다. 공통 HTTP의 refresh 성공 뒤 두 번째401은 provider가 자동 해제하지 않는다.
- Root cause: 취소 명령의401만 테스트하고 후속 GET/refresh 뒤 재요청401을 빠뜨렸다. 성공 유지와 인증 오류 전달을 별개의 결과로 설계하지 못했다.
- Detection: read-only verifier의 원본 POL-10/HTTP·controller/UI 대조. 전체 자동 테스트466개 PASS가 이 분기 검증을 대신하지 못했다.
- Fix: 두 catch의 오류 객체 전달, 성공 뒤 확인된 완료 notice+로그인 분기, 404/409 뒤401·성공 뒤401 자동 회귀3개와 합성 브라우저2사례를 추가했다. 실제 API QA 차단은 보존한다.
- Prevention rule: 다단계 mutation→refresh/GET의 각 최종401 경로를 별도 검증한다. 성공 여부와 인증·재조회 가능 여부를 나눠 표시하며, 오류를 일반 문자열/경고로 바꿀 때 인증 정보가 사라지지 않게 한다.
- Related files: `src/features/company/membership-cancellation.ts`, `src/components/my/my-company-client.tsx`, `tests/membership-cancellation-controller.test.ts`, DEV-15 Task/리뷰·회사 QA.

<a id="pol-11-git-metadata-output"></a>

## 2026-11-13 · POL-11 Git 상세 메타데이터 출력

- Task: POL-11 정책 문서의 목적별 커밋 검증.
- Expected behavior: 필요한 SHA·커밋 제목·파일/범위만 조회하고 작성자 신원 필드는 출력하지 않는다.
- Actual failure: `git show --format=fuller --stat`의 출력에 작성자 이메일이 포함됐다. 실제 값은 이 기록/문서/PR에 복사하지 않는다. 환경파일·credential을 읽은 사건과 구분한다.
- Root cause: 검증에 불필요한 fuller 형식을 선택해 Git 기본 작성자/커미터 필드를 출력했다.
- Detection: primary가 도구 출력 직후 확인하고 사용자에게 알렸다. 기존 출력이 삭제됐다고 주장하지 않는다.
- Fix: 이후 `git log --format='%h %s'` 또는 필요한 JSON 필드만 투영해 SHA/제목/상태·변경 범위를 확인한다. Task/Context Audit·리뷰에 값 없이 사건/한계와 예방 규칙을 남긴다. 제품 코드/실제 업무 API 영향은 없다.
- Prevention rule: Git/PR/CI 조회도 외부 원문과 같은 출력 경계다. default/full/fuller 메타데이터나 작성자·커미터 객체 전체를 출력하지 않고 필요한 필드만 명시한다.
- Related files: `docs/development/figma-v01/tasks/POL-11.md`, `docs/development/figma-v01/reviews/POL-11-context.md`, `docs/development/figma-v01/reviews/POL-11.md`. 하네스 설정·실행 script 변경 없음.

<a id="dev-16-unconfirmed-success"></a>

## 2026-11-13 · DEV-16의 확인하지 못한2xx 결과

- Task: 회사 신청/등록의 설정 복귀·완료 판정.
- Expected behavior: 실제 성공 결과의 최소 식별자를 확인한 뒤 완료하고, 응답 유실/손상은 미확정과 최신 상태 확인으로 분리한다.
- Actual failure: 예비 독립 verifier가 Major2를 발견했다. 신청 UI의 미확정 조건은0/409/5xx만 포함해 HTTP200/201의 JSON/wrapper/data 오류를 놓쳤고, 기존 HTTP 신청/번호·문서 등록은 non-empty 불완전 data도 typed 성공으로 수용했다.
- Root cause: HTTP status와 TypeScript 반환 타입을 업무 성공의 증거로 가정하고2xx의 불완전 응답을 테스트하지 않았다. 최초505 tests PASS가 이 공백을 잡지 못했다.
- Fix:2xx/408도 신청 미확정으로 처리하고 자동 재제출 없이 최신 상태 확인으로 연결한다. 명령별 최소 결과 ID/상태·기존 string 필드를 HTTP 경계에서 확인하며, 잘못된 등록 결과에는 후속 refresh를 하지 않는다. 기존 멱등 key/명시 재시도는 유지한다. 순수/HTTP 대역 회귀와 실제 Next·loopback 대역의201 null/잘못된 data·거짓 완료0을 검증한다.
- Prevention rule: mutation 완료 기준은2xx만으로 판단하지 않는다. 빈/손상 wrapper·data·잘못된 식별자/대상, 명령 성공 뒤 refresh 실패를 각각 검증한다. 대역 증거를 실제 서버 통합 PASS로 올리지 않는다.
- Related files: `src/features/company/membership-submission.ts`, `src/data/company/http-repository.ts`, `tests/company-flow.test.ts`, DEV-16 QA/리뷰. 새 라이브러리·하네스 변경 없음.


### DEV-16 전달 단계의 공개 계정 메타데이터 출력

- PR 생성 응답에서 필요한 URL/번호/refs만 투영하지 않고 structuredContent 전체를 표시해 불필요한 공개 계정 식별/프로필 필드가 포함됐다. 실제 이메일 값은 null이고 인증정보는 포함되지 않았다. 해당 값을 문서/PR에 복사하거나 재인용하지 않는다. 사용자에게 즉시 알렸으며 기존 출력이 삭제됐다고 주장하지 않는다.
- 원인/예방: wrapper의 structuredContent도 외부 원문이다. create/get/update의 결과는 먼저 보관하고 URL/번호·head/base SHA/상태·체크에 필요한 필드만 새 객체로 투영한다. 앞선 Git 출력 예방 규칙을 PR 생성 결과에도 일관되게 적용한다. 제품/정책·실제 QA 판정은 그대로다.

## 2026-11-13 · POL-12 Figma metadata 출력 경계 재발

- Task / type: POL-12 정책 조사·Figma 설명.
- Expected behavior: frame/상태·필요한 비식별 정책 문구만 새 객체로 투영하고 디자인 예시 신원·연락처/주소 값은 출력·보관하지 않는다.
- Actual failure: 첫 비교 frame metadata를 선별 없이 도구 출력에 전달해 작업에 불필요한 디자인 예시 필드가 포함됐다. 해당 값은 재인용하거나 Task/QA/PR에 복사하지 않았다. 실제 계정/업무 응답·환경파일·credential을 읽은 사건과 구분한다.
- Root cause / detection: 기존 DEV-15 예방 규칙을 첫 Figma 조회에 적용하기 전에 결과 문자열 전체를 출력했다. primary가 관련 ai-failures를 확인하고 사용자에게 수행 오류를 알렸다.
- Fix: 이후 metadata는 지정 frame/instance ID와 정책 문구만 선별했고 사용자 설명에는 신원 필드 없는 비교 popup2상태·안내 배너 하위 screenshot을 사용했다. 로컬 Figma 증거에도 비식별 상태/문구만 저장했다. 기존 도구 출력이 삭제·무효화됐다고 주장하지 않는다.
- Prevention rule: Figma/GitHub 도구 호출 전에 결과를 보관하고 반환할 필드 allowlist를 정한다. metadata 원문·structuredContent·임시 screenshot URL을 그대로 text/print하지 않는다. source/path 또는 노드 ID가 확인되면 필요한 하위 노드만 조회한다.
- Related files: POL-12 조사/검토, 로컬 figma-policy-evidence.json. 제품/하네스 설정 변경 없음. 최종 verifier에서 이 수행 한계와 문서/PR의 재노출 여부를 확인한다.

## 2026-11-16 · POL-12 전달 중 PR 커밋 작성자 메타데이터 출력

- Task: MAT-287 연결 문서 후속의 PR #77/최종 CI 확인.
- Actual failure / detection: `gh pr view --json commits`를 선택한 결과에 필요한 SHA/제목 외 작성자 신원 필드까지 포함됐다. primary가 즉시 확인해 사용자에게 알렸다. 값은 재인용하거나 문서/PR/QA에 복사하지 않았으며 기존 출력이 삭제됐다고 주장하지 않는다. 환경파일·credential 조회와 구분한다.
- Root cause: 앞선 Git/PR 출력 예방 규칙을 중첩 `commits` 객체에 적용하지 않았다. 상위 필드 지정만으로 하위 객체까지 최소화된다고 가정했다.
- Fix / prevention: 이후 조회는 SHA·검사 이름/상태·결과 등 필요한 값만 `--jq` 또는 새 객체로 투영한다. 커밋 정보가 필요하면 GraphQL에서 `oid`/`messageHeadline`만 요청하고 author/committer 객체를 포함하지 않는다. 사용자 식별 정보가 붙는 중첩 필드는 호출 전 schema와 출력 allowlist를 함께 확인한다.
- Related files / review: POL-12 후속 작업·검토 기록에 수행 한계와 추가 문서 범위를 남기고, 변경 뒤 문서 검사/ai-review·독립 verifier 및 실제 최종 PR head의 CI를 다시 확인한다. 제품/하네스 설정 변경 없음.

## 2026-11-16 · DEV-24 조사 출력과 native dialog 종료

- Task: DEV-24 재업로드 Gate 조사/로컬 검증.
- Actual failure: 첫 GitHub branch 응답에서 불필요한 공개 작성자/서명 메타데이터를 선별 없이 도구 출력에 전달했다. 원문 값은 재인용하거나 Task/QA/PR에 저장하지 않았고 사용자에게 공개했다. 환경파일/credential/실제 업무 API를 조회한 사건과 구분하며 기존 출력 삭제를 주장하지 않는다.
- Root cause / prevention: 중첩 structuredContent도 원문이라는 기존 규칙을 첫 조회에 적용하지 못했다. 이후 모든 원격 응답은 내부 파싱 뒤 ref/SHA·경로·필요한 source 본문/비식별 계약·PR/CI 상태만 새 객체로 출력했다. 설명용 업로드 enum도 실제 owning source와 대조해 BUSINESS_REGISTRATION으로 즉시 정정했다. 예시를 실행 계약으로 제시하기 전 enum/필드를 확인한다.
- Browser failure / fix: conditional dialog를 먼저 unmount하니 native 초점 복귀가 사라졌다. 연결된 dialog에서 controller dispose→close→React 종료 순서를 사용하고 Escape 뒤 trigger 초점 복귀를 실제 브라우저에서 재확인했다. 숨겨진 파일 입력의 초기 초점도 실제 닫기 버튼으로 바로잡았다.
- Verification corrections: optional AbortSignal과 충돌하던 기존 테스트의 불필요한 문자열 인자를 제거했고, 새 응답 유실 테스트는 spy 전에 원본 함수를 보관하도록 고쳤다. 최종653 tests/lint·3구성/Storybook build와 로컬 QA를 재확인했다. 제품/하네스 설정을 넓히거나 실제 QA 차단을 해제한 것은 아니다.

## 2026-11-16 · DEV-25 문맥 분리·취소 초점과 출력 경계

- Actual failure: 새 삭제 UI가 auth의 nullable 회사 문맥을 company mock의 연결 회사로 취급해 정상 mock 확인을403으로 막았다. 취소 때 일괄 상세 reload도 native trigger 초점을 제목으로 옮겼다. 초기 테스트는 auth/company 문맥 차이와 실제 초점 조합을 놓쳤다.
- Fix/prevention: 초기 회사는 공개 company 포트에서 확보하고 제출/명시 조회 때 같은 회사인지 확인한다. 미귀속 owner도 회사 목록을 추측하지 않는다. 제출 전 취소는 화면/초점을 유지·원본 controller 재활성화, 제출 뒤 닫기만 상태를 조회한다. 기존 DEV-15 예방 규칙에 따라 dialog의 최종401을 상세에도 전달해 보호 자료를 숨기고 확인된 성공은 별도로 유지한다. 최종699 tests/실제 Next mock·loopback QA를 구분해 확인한다.
- Verification corrections: 병렬 생성한 rejection을 순차로 await해 unhandled3건이 난 테스트는 Promise.all로 즉시 matcher를 부착했다. render 초기 controller 콜백의 ref 접근은 완료 state→effect의 native close/탐색으로 옮겼다. 자동 수정3/3 뒤 전수 재검증을 수행했다.
- Output limitation: 첫 Figma 응답에서 임시 asset 주소를 선별 없이 출력했고 Aside 대화형 CLI 시작도 불필요한 계정 식별 metadata를 자동 출력했다. 사용자에게 공개했으며 실제 값을 Task/QA/PR에 재인용하지 않는다. 환경파일/credential·실제 계정/업무 응답 조회와 구분하며 기존 출력 삭제를 주장하지 않는다. 외부/CLI 응답은 실행 전 출력 필드와 자동 startup metadata를 확인·필터링하고, 후속 출력은 node/비식별 상태·method/path/status만 사용한다.
- Evidence boundary: Aside 일회 REPL/탭 수명·스크린샷 session 경로·1px 이미지 AX 가시성/미지원 request 이벤트는 도구 한계로 기록한다. mock 외부 resource 관찰0을 packet 전수 계측으로 올리지 않는다.408의 wire3회/401의 공통 인증 재요청2회를 앱의 자동 재삭제와 구분하고 실제 통합 차단을 유지한다. Toast는 알림 region 안에서 세어 같은 성공 제목과의 전역 text2개를 오판하지 않는다.
- Related files: DEV-25 Task/검토·DBOX-DEL QA, document-deletion controller/dialog·상세, 두 삭제 회귀 파일. 새 library/하네스·전역 config/storage 정책 변경 없음.


## 2026-11-17 · DEV-27 수정 클릭을 현재 페이지 이탈로 처리

- Task/기대: 팀원 링크의 일반 이동은 이전 조회를 취소하고, Cmd/Ctrl+클릭으로 다른 탭을 열 때는 원래 목록/상세를 유지한다.
- 실제 실패: 독립 verifier가 Major1로 발견했다. `onClick={conceal}`이 수정 클릭에도 자료를 숨기고 새로고침을 disabled loading으로 남길 수 있었다. 초기 primary ai-review에서 놓쳤으며 첫 독립 검토 FAIL을 보존한다.
- 원인: Next16 Link가 사용자 onClick을 실행한 뒤 modifier/target을 확인한다는 순서를 놓쳤다. 실제 SPA 이동 의도와 모든 클릭을 동일하게 취급했다.
- 최소 수정/검증: Link/ButtonLink4곳의 수명 해제를 `onNavigate`로 옮겼다. 원본758 test/lint와 격리 build PASS, 별도 Chromium의 네이티브 Meta 클릭 목록/상세 새 탭·Control 클릭·일반 복귀4관찰 PASS를 확인했다. Aside의 modifier 옵션/비신뢰 DOM 이벤트 시도는 새 탭 검증 PASS로 사용하지 않았다.
- 예방: Next Link의 수명 해제는 실제 onNavigate에 묶는다. 일반 이동뿐 아니라 수정 클릭/새 탭에서 원래 화면/버튼이 유지되는지 실제 브라우저로 확인한다.
- 관련: [Task](../development/figma-v01/tasks/DEV-27.md#dev-27-verification)·[검토](../development/figma-v01/reviews/DEV-27.md)·[QA 회귀](../qa/team-members.md#dev-27-link-regression). 하네스/패키지 변경 없음.

<a id="dev-28-review-failures"></a>

## 2026-11-17 · DEV-28 요청 권한·대상 식별과 mock 경쟁

- 실제 실패: 첫 독립 verifier가 Major3/Minor1을 발견했다. 요청 조회의 companyId 전후 비교만으로는 같은 회사의 leaf/소속 교체를 놓쳤고 취소도 이미 읽은 최신 leaf를 사용하지 않았다. 회사 요청에는 대상을 구분할 표시가 없었으며 병렬 mock 명령은 같은 version의 복사본을 각각 써 앞선 성공을 잃었다. terminal REUSED도 동의 대기로 안내했다. 초기829 자동 PASS가 이를 검출하지 못했음을 보존한다.
- 수정/검증: 현재 membership/전체 leaf 전후 확인·취소 kind별 현재 leaf, 같은 회사 exact target 최대4조회/과거·종료 소속 fallback, account/store의 명령 lane, terminal 상태 안내를 추가했다. 서로 다른 factory의 병렬 version 경쟁·관리자 경쟁과 권한 회수/타인 상세·cancel POST0/본인 이력/target404/terminal 재생 회귀를 포함해838 tests와 lint·세 구성/Storybook·로컬 브라우저를 재검증한다.
- 예방: 회사 ID와 조회 권한의 수명은 다르다. 새 민감 조회는 기존 팀원/문서의 pre/post scope 패턴을 재사용하고, 이미 확보한 현재 leaf를 모든 명령에 적용한다. 동의 관리는 대상 식별과 전후 상태를 함께 보여준다. mock도 async 읽기/쓰기 사이의 경쟁을 주입해 저장소 계약을 검증한다. outcome과 현재 lifecycle 상태는 별개다.
- 부수 교정: 첫 테스트가 같은 Response를 재사용했고 Next build는 never helper/intent union narrowing 오류를 드러냈다. 요청마다 새 Response/명시 함수·개별 discriminant로 정리했다. 합성 HTTP fixture의 mutation companyId 누락과 GET route matcher를 고친 뒤 재검증했으며 제품 오류로 집계하지 않는다. Aside focus/불안정 ref와 fullPage 상단 반복은 도구 한계이며 viewport/새 snapshot을 사용한다.
- 출력 경계 재발: 첫 PR structuredContent 전체에 불필요한 공개 계정 metadata가 출력됐다. 사용자에게 알렸고 실제 값은 Task/QA/PR에 재인용하지 않는다. 이후 원격 응답은 ref/SHA·소유 source/계약·필요 상태만 새 객체로 추출했다. 환경파일/credential·실제 업무 응답을 읽은 사건과 구분하고 기존 출력이 삭제됐다고 주장하지 않는다.
- 소유/경계: [DEV-28 Brief](../development/figma-v01/tasks/DEV-28.md#dev-28-brief)·[첫 FAIL과 재검토](../development/figma-v01/reviews/DEV-28.md)·[TEAM QA](../qa/team-members.md#dev-28-local-qa). 실제 API QA는 이번 D1대로 차단을 유지하며 새 library/하네스/다른 Task 변경으로 해결하지 않는다.
- 병합 직전 추가 FAIL: PR 자동 리뷰2건을 pre-merge guard가 발견해 병합을 멈췄다. 같은 목록 목적지 onNavigate=conceal이 결과를 지우고 Effect를 재실행하지 않는 로딩 고착을 실제 Next mock/독립 harness로 확인했다. mock은 POSITION 판정을 REMOVE/PERMISSIONS capability에도 재사용해 행동 leaf만 있는 actor의 UI와 명령이 달랐다. 기존838 tests/두 리뷰 PASS가 놓친 반례이며 최신 독립 판정은 Major2 FAIL이다.
- 추가 예방/재개: 탐색 해제는 의미상 목적지가 바뀔 때 적용하거나 명시 reload를 보장한다. capabilities는 각 실제 행동 kind·leaf와 비교하고, 기본 preset뿐 아니라 PROFILE_EDIT 없는 합법적인 추가 leaf 조합도 명령과 대조한다. 자동 수정3/3 이후라 사용자 추가1회 결정 전 코드 수정은 하지 않았으며 승인/수정·회귀·재리뷰가 필요하다. Chromatic 게시 EEXIST는 동일 head job1회 재실행 성공, UI Tests/Review pending은 로그상 billed limit의 이번 예외로 구분한다.
- 사용자 추가1회 확정 뒤: 두 최소 source수정·leaf4회귀와842 tests/lint0·세 구성/Storybook·실제 Next mock을 확인했다. 독립 컴포넌트 harness17과 mock4조합도 PASS다. 추가 브라우저23PASS와 초기FAIL관찰2는 raw/notes로 보존한다. call 경계의 첫 이동은 원인 미확정 관찰이며 source변경 없이 fresh3회 복귀 성공과 구분한다. focus 재조회 중 editor disabled를 성급히 판정한 읽음은 실제 클릭 대기 뒤 활성/확인·명령 성공과 구별한다. 문서/최종 리뷰·새 head CI는 별도 Gate이며 이전 실패를 삭제하지 않는다.

## 2026-11-17 · DEV-29 초대와 관리 명령의 공유 상태·입력 label

- 독립 verifier가 대표자 공석 조회→직급 조회 지연→외부 본인 대표자 취임→초대 쓰기를 끼워 넣어 대표자가 있는데 대표자 초대를 생성하는 mock 경쟁을 재현했다. 마지막 membershipId/leaf 비교만으로 직급/공석의 동시 변경을 검출하지 못했다. 초기935 tests PASS와 이 Major FAIL을 구분해 보존한다.
- 수정/예방: 같은 회사 상태를 읽고 쓰는 초대 생성과 팀원 관리 명령은 store/account 단위 공유 serializer를 사용한다. 외부 배리어의 양방향 명령 순서·중복/다른 이메일·실패 후 release를 회귀로 검증한다. 표시용 빈 목록을 공석 근거로 사용하지 않으며 오류 코드도 고정 backend enum(CM004/CI009·대표자 충돌CI008)에 대조한다.
- 실제 브라우저는 TextInput을 감싼 label 안의 clear 버튼 문구가 값 입력 후 textbox 이름에 섞이는 문제를 확인했다. 고유 ID와 별도 htmlFor label로 분리하고 입력 전후 같은 접근성 이름·모바일/키보드를 재검증했다. 원시 컴포넌트 전체를 이 Task에서 바꾸지 않는다.
- 출력 경계 재발: 첫 GitHub branch 응답 구조의 일부를 그대로 출력해 불필요한 공개 작성자 metadata가 포함됐다. 사용자에게 알렸고 실제 값은 Task/QA/PR에 재인용하지 않았다. 이후 structuredContent도 내부 파싱 뒤 SHA·계약/필요 상태만 새 객체로 출력한다. 환경파일/credential·실제 업무 응답 조회와 구분하며 기존 출력 삭제를 주장하지 않는다.
- 문서 작성: heredoc append에 patch용 `+`가 남은 bullet을 문서 검토에서 발견해 제거했고, 변경 Markdown의 stray patch bullet·닫힌 fence 검사로 예방한다. 이 draft 문서 수정은 제품 자동 수정 회차와 구분한다.
- 도구 한계: Aside의 session 밖 파일 저장 거절·호출 사이 focus 재조회/오래된 ref, 초기 HMR 전 geometry 관찰은 제품 실패와 구분한다. 세션 artifacts에 저장 후 필요한 합성 화면만 복사하고 fresh snapshot/같은 호출 내 조작·하드 리로드로 확인한다. TCP 유실의 앱 fetch1회와 HTTP wire2회는 별도 계측하며 wire 1회를 앱 guard만으로 보장했다고 쓰지 않는다.
- 근거: [Task](../development/figma-v01/tasks/DEV-29.md#dev-29-brief)·[검토](../development/figma-v01/reviews/DEV-29.md)·[QA](../qa/team-members.md#dev-29-local-qa). 실제7부분 차단과 기존 Task/QA 예외는 유지한다.


## 2026-11-17 · DEV-30 이벤트 전달과 도구 출력 경계

- 실제 관찰: 새 관리 버튼의 중첩 렌더 콜백에서 React ref lint가 발생했다. helper 분리만으로는 해결되지 않았고, 별도 버튼 컴포넌트에 handler 함수를 직접 전달해 실제 이벤트 안에서 호출하도록 경계를 바꾼 뒤 lint를 통과했다. 최초 테스트의 mock 저장소에 없는 value wrapper 가정도 교정했다. 초기997 뒤 독립 FAIL/최종1001 tests·lint와 실제 Next browser를 구분해 확인한다.
- 예방: 이벤트에서만 사용할 ref 접근을 렌더 콜백과 함께 추론하도록 만들지 않는다. 진단 시 lintText의 비수정 대조로 실패 경계를 먼저 좁히고 lint disable을 추가하지 않는다. 저장소 검증은 실제 MockStore 직렬화 형식부터 확인한다.
- 독립 리뷰: feature에서 repository 호출 직전만 만료를 확인하면 토큰 대기/401 refresh 동안 만료돼 실제 요청이 나갈 수 있다. 명령 scope의 선택적 guard를 HTTP fetch 직전에도 적용하고 두 지연을 실제 feature/API/HTTP+합성 시계로 재현한다. 편집 진입은 현재 기본 권한, 최종 부여는 새 입력으로 판단해 허용된 권한 축소를 막지 않는다. 마지막 자동 수정3/3과 회귀/실제 mock browser 결과는 Task/QA에 보존한다.
- 도구 출력: 이미지가 포함된 MCP 결과 전체를 text()로 출력해 합성 화면의 base64가 과다 출력된1회를 확인했다. 이후 ImageContent는 image()로 별도 전달하고 메타데이터/원격 JSON은 필요한 필드만 추출한다. 실제 env/credential·업무 자료를 조회한 사건과 구분하며 원문 bytes를 Task/QA/PR에 복사하지 않는다.
- Aside 호출 사이 focus 재조회/오래된 ref, 중복 REPL 변수와 SVG 준비/격리 symlink 실패는 제품 실패와 구분해 [DEV-30 QA](../qa/team-members.md#dev-30-local-qa)에 남겼다. 실제6소유 부분 차단과 D1/D2/기존 다른 Task 예외는 유지한다.
- 커밋 직전 새 SVG의 EOF 빈 줄1개를 staged diff-check에서 확인했다. 일반 git diff는 untracked 파일을 포함하지 않으므로 새 파일까지 stage한 diff-check로 확인한다. 개행만 정리하고 XML 도형/속성 동일을 검증했으며 제품 로직 추가 수정이나 재빌드 PASS로 세지 않는다.

## 2026-11-18 · DEV-31 과거 승인 receipt와 현재 팀원 상태

- 첫 독립 verifier는 승인 receipt를 모든 focus/명시 조회에 계속 전달해 현재 소속의 직급/권한과 같아야 한다고 검사하던 문제를 재현했다. 승인 후 정상 직급 변경/내보내기에서 남은 신청 목록 전체가 반복 오류로 고착됐고 초기1080 tests PASS는 이를 검출하지 못했다.
- 수정/예방: 명령의 terminal receipt는 승인 당시 결과다. 후속 현재 팀원 정보는 확인/변경됨/확인 불가로 나누어 목록을 계속 사용할 수 있게 하고,401/403은 보호 자료 숨김을 유지한다. 실제 mock Repository의 승인→직급 변경→반복 재조회→내보내기와404/503·401/403 회귀5개·실제 browser를 추가했다. 최종1085 tests와 새 source의 나머지 검증/두 리뷰를 다시 확인한다.
- 근거: [DEV-31 QA](../qa/team-members.md#dev-31-local-qa)·[첫 FAIL/최종 리뷰](../development/figma-v01/reviews/DEV-31.md). 승인 당시 expectedVersion/actual applied 상태와 현재 membership version/직급 변경은 별개의 수명이며, 후속 정상 변경을 명령 실패로 올리거나 자동 재결정하지 않는다. 실제 신청자 상태/다른 pending 정리·실제5QA 차단은 보존한다.

## 2026-11-18 · DEV-32 직급 이름의 쓰기와 읽기 공백 기준

- 최초 테스트 1,123건 통과 뒤 독립 verifier가 Kotlin과 JavaScript의 공백 차이를 발견했다. 이름 U+FEFF를 서버에 저장한 뒤 입력과 다르게 `trim()`을 사용한 응답 검증이 목록 전체를 거부하고, 같은 mapper를 거치는 로컬 mock의 관리 상태도 무효화할 수 있었다.
- 사용자 승인 1회로 입력과 관련 DTO 읽기가 같은 Kotlin 공백 기준을 사용하도록 수정했다. 직급 자체와 팀원·초대·합류 승인에서 같은 원문 및 ID를 유지한다. API 대역의 명령→조회와 공유 mock의 기존 상태를 검증한 회귀를 함께 추가했다.
- 여러 DTO에 공유하는 문자열을 새로 쓸 수 있게 만들면, ASCII·일반 한글·길이 경계와 함께 서버의 문자 정규화 차이도 쓰기→읽기 왕복으로 확인한다. [DEV-32 검토](../development/figma-v01/reviews/DEV-32.md)

## 2026-11-20 · DEV-33 수락 응답 단절과 처리된 확인 문맥

- 응답 헤더 전 연결 단절을 주입한 로컬 Chromium은 앱의 수락 fetch 1회로 HTTP 요청 2회를 보냈다. 두 번째 요청의 소모된 확인 문맥 오류를 정규 거부로 취급하면 완료 여부를 알 수 없는 상태에 오래된 수락 버튼을 표시할 수 있었다.
- 명시 수락에 401 자동 재전송을 적용하지 않고, 이미 처리됐을 수 있는 `CI005/CI012`를 결과 미확정으로 분류한다. 실패한 수신 응답 뒤에는 이전 행동을 폐기한다. 연결 단절 검증에서 앱 발신 횟수, 서버 도착 횟수, 재확인의 쓰기 횟수를 따로 확인한다. [DEV-33 근거](../qa/team-members.md#dev-33-local-qa)

## 2026-11-20 · DEV-34 팝업 닫기와 Figma 출력

- native dialog를 먼저 화면에서 제거하면 Escape 뒤 초점이 호출 버튼으로 돌아오지 않았다. 사용자 닫기 이벤트에서 `close()`를 먼저 호출한 뒤 React 상태를 바꾸고, 실제 브라우저에서 입력 보존과 원래 버튼 초점을 확인했다.
- 초기 Figma 조사 도구 출력에는 만료형 자산 참조 일부가 섞였다. 이후 레이어 이름·치수는 필요한 항목만 남겼고 주소를 작업 문서나 소스에 복사하지 않았다. 이전 Figma 사례와 같은 출력 경계로 기록한다.

## 2026-11-20 · DEV-38 Figma 응답 출력

S02의 구조를 읽을 때 예시 주소를 가렸으나 도구 텍스트에 임시 Figma 자산 URL이 포함됐다. Figma 응답은 구조·노드·스타일 위주로 선별하고 임시 URL을 제외한 뒤 출력한다. 이 작업의 Git·QA 증거는 합성 브라우저 캡처와 비식별 관측만 사용한다.

## 2026-11-20 · POL-20 로컬 Git 출력의 작성자 필드

과거 변경 파일을 확인할 때 `git show --stat --format=short`가 불필요한 작성자 연락처 필드를 표시했다. 사용자에게 알렸으며 해당 값은 작업 기록에 옮기지 않았다. 파일 목록은 `git show --format= --name-only <ref>`로, SHA와 제목은 `git log -1 --format='%H %s' <ref>`로 출력한다. [POL-20 검토 기록](../development/figma-v01/reviews/POL-20.md)

## 2026-11-20 · DEV-43 연속 삭제에서 이전 Toast 노출

첫 로컬 HTTP 브라우저 검증에서 선택 삭제 성공 직후 다시 편집해 다음 삭제가 거부되면 앞선 성공 Toast가 거부 안내와 함께 남았다. 새 편집에 들어갈 때 해당 화면의 이전 Toast를 닫는다. 같은 명령의 확인된 성공과 후속 조회 실패는 각각 표시한다. 연속 편집, 503 거부와 성공 후 목록·건수 조회 실패를 다시 검증했다. [QA](../qa/alarms.md#dev-43-local-qa)

## 2026-11-23 · DEV-66 인증창의 초기 초점과 Figma 출력

- 닫힌 native dialog에 미리 렌더한 입력은 React `autoFocus` 시점에 활성화되지 않았다. 기준 `main`과 교정 전 브라우저에서 팝업을 열면 닫기 버튼에 초점이 놓였다. `showModal()` 직후 입력에 초점을 두고, 열린 상태의 단계 전환과 Escape 뒤 호출 요소 복귀를 함께 검사한다. [DEV-66 체크포인트](../development/figma-v01/tasks/DEV-66.md#dev-66-checkpoints)
- Figma 컨텍스트의 최초 도구 출력에 시안 예시 주소와 만료형 자산 참조가 포함됐다. 후속 조회는 레이어와 치수만 선별했고 검증 화면은 합성 계정을 사용했다. 디자인 컨텍스트와 스크린샷을 처리할 때 예시 식별 필드와 임시 URL을 출력 전에 가린다.

<a id="dev-02-figma-asset-output"></a>

## 2026-11-26 · DEV-02 Figma 자산 출력 재발

디자인 컨텍스트와 스크린샷 도구의 원문 텍스트를 전달하면서 만료형 자산 주소가 도구 출력에 포함됐다. 사용자에게 이 사실을 알렸고 저장소와 PR에 영구 Figma 프레임 링크와 로컬 자산·캡처만 사용한다. 구조와 레이어 좌표를 뽑기 전에 출력 허용 필드를 정하고, 자산 URL은 다운로드에만 쓰는 기존 규칙을 적용한다. [DEV-02 작업 기록](../development/figma-v01/tasks/DEV-02.md#dev-02-brief)

## 2026-11-27 · DEV-08 Figma 전체 프레임과 연결 오류 출력

도구가 반환한 전체 Figma 프레임 이미지에 예시 회사 기본정보가 표시됐다. Aside 연결 오류에도 마스킹된 프로필 식별 정보가 표시됐다. 이후 카드를 하위 노드와 상태명으로 대조하고, 브라우저 증거에는 합성 데이터와 로컬 HTTP 결과만 사용했다. 출력 전에 이미지 범위를 필요한 영역으로 제한하고 CLI 오류에서는 접속 결과만 선별한다. 구체 값은 기록에 옮기지 않는다. [DEV-08 확인 범위](../development/figma-v01/tasks/DEV-08.md#dev-08-brief)

## 2026-12-11 · DEV-13 뒤로 가기 본문 검증

- HTTP 대역의 브라우저에서 Next 클라이언트 이동 후 대상 상세를 새로고침하고 뒤로 갔을 때 주소만 복구됐다. 화면에는 대상 상세의 분류가 남았고 원래 상세 GET은 없었다.
- 같은 탭으로 대상 문서를 여는 방식으로 수정했다. 브라우저 캐시로 복원한 경우에도 출발 주소의 상세를 다시 읽는다. 재검증에서 원래 URL·분류와 새 GET을 확인했다.
- URL이 복구되는 작업은 본문 식별자·분류·선택 제어와 서버의 재조회까지 확인한다. 실제 직접 조회·대상 새로고침·뒤로 가기의 순서를 포함한다. [DEV-13 체크포인트](../development/figma-v01/tasks/DEV-13.md#dev-13-verification)

## 2026-12-11 · DEV-21 사진 시안의 출력 최소화

- 파일·이미지 좌표를 확인하는 초기에 회사 정보 전체 프레임의 스크린샷이 도구 출력에 포함됐다. 편집과 성공 판단에 필요한 것은 사진 조작과 토스트 레이어뿐이었다. 디자인 예시 값은 QA·PR·산출물에 복사하거나 재인용하지 않는다.
- 전체 디자인 결과는 사용자에게 전달하지 않고 부분 텍스트의 레이어 ID와 토큰만 추린다. 가능한 경우 사진 버튼 또는 성공 토스트 node만 열어, 회사 정보가 섞인 상위 프레임의 원본 출력이 반복되지 않게 한다.

## 2026-12-11 · DEV-44 Figma 응답의 자산 주소

컨텍스트 확인 중 응답의 앞부분을 그대로 출력해 수명이 제한된 자산 주소가 도구 응답에 포함됐다. 후속 조회부터는 성공 여부와 프레임 상태만 출력했다. 작업 기록과 PR에는 영구 프레임 링크를 사용한다. [확인 범위](../development/figma-v01/tasks/DEV-44.md#dev-44-contract-20261211)
