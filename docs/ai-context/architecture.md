# Mate Architecture Notes

Last updated: 2026-12-17

This document summarizes the project shape observed from files. It is not a full architecture spec.

## Confirmed Structure

```text
src/
  app/                 # 기존 App Router routes: 홈·입찰·인증·회사·알림·마이·Q&A·소식
  assets/fonts/        # 로컬 Pretendard
  components/
    auth/ alarms/ bids/ home/ my/ qna/ news/ icons/ ui/
    dev/mock-status.tsx
    feedback-banner.tsx # 설정과 공개 FAQ가 공유하는 의견 링크
    site-header.tsx
  data/
    config.ts
    shared/            # HTTP requester, AuthAccess, ApiError
    mock/              # 탭 저장소, Clock·시나리오, 상태 검증
    auth/              # contracts, HTTP/mock Repository, client, session-controller
    bids/              # 목록·상세 contracts, HTTP/DTO/mapper, mock, server
    company/           # 조회·가입·문서 contracts, HTTP/mock, client
    notifications/     # 받은 알림·건수·읽음·삭제·native WS/STOMP 전송
    bid-alerts/        # 공고별 구독, 본인의 등록 공고 목록, 선택·전체 해제
    personal-filters/  # 계정 필터
    notification-settings/ # 수신처·인증·ON/OFF
    qna/               # contracts, content, static-repository, server
    news/              # 공개 목록·상세 contracts, HTTP/mock, server
  features/
    auth/session.tsx   # 세션 Provider와 사용자 행동 조합
    bids/recent-searches.ts # 공개 입찰 최근 검색어의 탭 메모리와 만료
    bid-notice-filters/model.ts # URL 왕복과 필터 UI 조합
    notifications/     # 읽음·이동, 탭의 변경 신호와 REST 재조회 수명
  lib/                 # 복귀 경로·상세 URL·사이트·metadata
  types/               # 프론트 표시 모델
  instrumentation.ts   # 운영 mock 실행 차단
public/
  images/ icon/        # 기존 화면 이미지·정적 아이콘
  mock/bid-attachment.txt # mock 첨부, 외부 요청 없음
.storybook/            # Vite와 동일 데이터 설정 snapshot
vitest.config.ts
tests/                 # Node 기반 계약·경계·회귀 테스트
.github/workflows/
  chromatic.yml        # 기존 유지
  data-access.yml      # 테스트·lint·구성별 빌드
```

## Confirmed App Patterns

- Next.js App Router is used under `src/app`.
- Root layout imports `SiteHeader`, local Pretendard font, site config, and `globals.css`.
- RootLayout은 하위 페이지의 본문 `<main>`을 제공한다. 입찰 상세와 목록·상세 공용 오류는 그 안에서 레이아웃 래퍼와 페이지 제목을 렌더링한다. [DEV-54 접근성 QA](../qa/bid-detail.md#dev-54-local-qa)
- `/news`는 공통 헤더와 연결된 공개 서버 페이지다. 분류·커서 URL로 같은 목록 위치를 다시 열고, 현행 페이지의 서버 응답으로 다음 페이지를 표시한다. [DEV-51 설계](../development/figma-v01/tasks/DEV-51.md#dev-51-brief)
- `/news/[newsId]`는 공개 단건을 읽고 W02의 목록 복귀·분류·날짜·제목·요약과 CommonMark 본문을 그린다. 목록의 분류·커서만 상세 URL에 연결하며 직접 진입은 `/news`로 돌아간다. `NEWS002`는 404, 조회 장애는 같은 상세를 다시 읽는 상태다. 원본 HTML과 이미지 요청을 막고 이미지 설명을 본문에 남긴다. [DEV-52 설계](../development/figma-v01/tasks/DEV-52.md#dev-52-brief)
- [DEV-13](../development/figma-v01/tasks/DEV-13.md#dev-13-brief)의 `/bids/[bidId]`는 상세 본문과 별도 Suspense 경계에서 공개 정정 차수를 읽는다. 같은 읽기를 재시도하는 Server Function을 제공한다. 공용 `CorrectionPopup`의 기본 콘텐츠는 호출자가 공급한다. 상세에서 확인하면 같은 탭에서 대상 공고 전체 문서를 열고, 뒤로 가기로 복원된 문서는 원래 URL로 갱신한다. [상세 브라우저 QA](../qa/bid-detail.md#dev-13-history-qa)
- [DEV-56](../development/figma-v01/tasks/DEV-56.md#dev-56-brief)의 공통 헤더는 인증 nickname+‘님’과 기존 Figma 아이콘에서 `/my`로 이동한다. 이름 null/공백은 아이콘만·접근성 이름 ‘설정 및 관리’, 세션 loading/error/retry는 별도 표시다. 회사명/이메일 유추나 회사 조회는 없으며 로그아웃은 기존 `/my` 메뉴에 둔다. 실제 일반 QA와 준비되지 않은 특수 사례는 [헤더 QA](../qa/my-settings-home.md#dev-56-header-qa)에서 구분한다.
- `/my`의 계정 관리 카드는 [DEV-38](../development/figma-v01/tasks/DEV-38.md#dev-38-brief)의 `/my/settings/account`로 연결한다. 인접 알림 설정의 상세 레이아웃을 따르고, 현재 세션의 연락용 이메일을 회사 소속과 관계없이 클라이언트에서 읽는다. 쓰기·별도 인증·탈퇴는 각각 소유 정책의 후속 범위다. [POL-17 D1](../development/figma-v01/tasks/POL-17.md#pol-17-contract)
- `/my/bid-alerts`는 기존 사이드메뉴·입찰공고 카드·페이지 컴포넌트를 사용한다. 본인 세션의 목록과 탭 건수는 `bidAlerts`에서 읽고, 카드의 공개 보조 정보는 `bids` 서버 Repository에서 읽는다. URL은 1부터 페이지를 표시하며 상세에서 돌아오면 목록을 새로 읽는다. [DEV-04 설계](../development/figma-v01/tasks/DEV-04.md#dev-04-brief)
- 등록 공고 편집은 현재 페이지의 카드와 원형 체크박스를 사용한다. 선택 해제와 전체 해제는 각각 범위를 확인하는 팝업을 열고, 확인된 해제 결과는 공용 토스트로 전달한다. 분류·페이지·계정이 바뀌면 편집 범위를 폐기한다. [DEV-05 설계](../development/figma-v01/tasks/DEV-05.md#dev-05-brief)
- 인증된 `/my`와 공개 `/qna`는 [DEV-50](../development/figma-v01/tasks/DEV-50.md#dev-50-brief)의 `FeedbackBanner`를 공유한다. 브라우저 링크는 [POL-26 고정 의견 폼](../development/figma-v01/tasks/POL-26.md#pol-26-contract)을 새 탭에 열며 계정 문맥을 전달하지 않는다. 입력과 제출은 외부 폼에서 맡는다. [S08 브라우저 QA](../qa/qna.md#dev-50-local-qa)
- `DESIGN.md` codifies the existing visual tokens, shared component patterns, layout rules, and accepted design debt.
- HTML language is set to `ko`.
- 공개 입찰공고의 최근 검색어는 앱 루트의 `AuthSessionProvider`가 현재 문서의 메모리로 관리하고 공통 목록 검색 입력에서 구독한다. 세션 controller의 계정·epoch·확정 상태와 Google 로그인 진입, `pagehide`에서 이전 기록을 폐기한다. 일반 토큰 갱신은 같은 문맥을 유지한다. 항목 선택은 기존 `query` 제출을 사용하며 기록은 저장소나 Repository에 기록하지 않는다. [DEV-47 설계](../development/figma-v01/tasks/DEV-47.md#dev-47-brief)
- Global body classes use Tailwind utilities and CSS custom properties: `bg-background`, `text-foreground`, `antialiased`.
- `src/lib/site.ts` centralizes site name, URL fallback, and Korean description.
- `src/app/globals.css` is the canonical source for design tokens. It defines CSS variables, Tailwind `@theme inline`, base styles, and type utility classes.
- Reusable source icons are React TSX components under `src/components/icons`; raw UI SVG source files are not retained in `src/assets/icons`.
- Storybook uses `@storybook/nextjs-vite` and imports `src/app/globals.css` plus `.storybook/preview.css` for the Pretendard CSS variable.

## Source Area Notes

- [DEV-31](../development/figma-v01/tasks/DEV-31.md#dev-31-brief)의 `/my/team/membership-requests`는 같은 company 공급원의 신청 목록/상세·승인/사유 거절 포트를 사용한다. 기존 팀원 화면에서 신청 탭으로 진입하고 보낸 초대는 기존 panel을 재사용한다. `features/company/team-membership-requests.ts`는 현재 REVIEW/소속·catalog의 전후 확인과 exact 신청/version·선택 직급·grant를 조합하고 명시 명령의 인증 대기/401 재인증 직전에도 scope를 검사한다.640px native 검토 dialog는 원 신청과 부여값·대표자/원제안 직급·역할/leaf·사유를 구분한다. PENDING 전용 상세 GET의404를 처리 성공으로 만들지 않으며 검증된 terminal receipt를 먼저 보존한다. 승인 당시 결과와 현재 팀원 정보의 후속 변경/종료·부분 조회 실패를 구분하여 남은 신청 목록을 계속 사용할 수 있다. mock은 기존 관리 상태/공유 명령 lane에 신청 영역과 승인 팀원을 함께 보존하고 신청 영역 손상이 기존 팀원 수정을 초기화하지 않는다. [로컬 QA/실제5소유 부분 차단](../qa/team-members.md#dev-31-local-qa)은 별개다.

- [DEV-27](../development/figma-v01/tasks/DEV-27.md#dev-27-brief)의 `/my/team`·`/my/team/[membershipId]`는 같은 company Team 조회 포트로 현재 회사·소속/leaf·catalog·ACTIVE 목록/상세를 읽는다. `team-api.ts`가 page/count·joinedAt ASC/id ASC(나노초 포함)·nullable·3page/9row flags와 exact ID를 검증하고 계정ID/미지원 개인정보는 내부 모델에서 제외한다. `features/company/team.ts`는 계정/epoch·Abort·회사/소속/leaf 재확인, UI는 URL page 복귀·401/403/404·결측과 focus/visibility 복귀를 조합한다. 당시 조회 전용 선행 위에 DEV-28의 관리 명령을 연결하며 초대/신청/직급 정의 관리는 DEV-29~32다. 생년월일/전화번호는 D2 미제공이며 [조회 QA](../qa/team-members.md#dev-27-local-qa)는 실제 API 통합 차단과 구분한다.

- [DEV-28](../development/figma-v01/tasks/DEV-28.md#dev-28-brief)은 같은 company factory의 Team management 계약/HTTP·가변 mock과 `features/company/team-management.ts`의 명시 명령 scope를 사용한다. `TeamMemberEditor`는 기존 직급/역할 카드·Select/Checkbox/Button/native BasicPopup을 조합하고 direct/대상 동의/본인 축소·대표자 취임·소속 종료를 구분한다. `/my/team/change-requests`·`/[changeRequestId]`는 내/회사 목록·대상/전후 snapshot·본인 결정/회사 취소를 표시한다. 회사 요청의 전후 current membership/leaf, exact target 표시(동시4조회)/종료·과거 소속 fallback, 제출 직전 current leaf/version을 확인한다. 명령 유실/409는 명시 GET만 하고 자동 재명령하지 않는다. 검증된 성공을 외부 banner에 보존한 뒤 회사 포트의 context/세션·최신 정보를 재조회하며 성공 뒤 조회/최종401 실패를 구분한다. 짧은 Toast1회·native close 후 refresh·onNavigate/계정·회사/화면 수명을 유지한다. 알림은 이번 D2로 정확한 `/my/team/change-requests/{양수 안전정수}`만 추가 허용하며 읽음은 동의가 아니다. [로컬 QA와 실제9부분 차단](../qa/team-members.md#dev-28-local-qa)은 별도다.

- [DEV-29](../development/figma-v01/tasks/DEV-29.md#dev-29-brief)는 같은 company factory의 `CompanyTeamInvitationRepository`로 초대 생성·보낸 목록/상세만 연결한다. `/my/team`의 `TeamInvitationsPanel`과 640px native `TeamInvitationDialog`는 기존 Button/TextInput/Select/Checkbox·토큰을 조합한다. `features/company/team-invitations.ts`가 전후 company/소속/leaf·catalog, 제출 직전 직급 정의/capabilities·부여 부분집합과 계정/epoch·Abort/화면 수명을 확인한다. HTTP 경계는 필요한 초대 상태·실제 시각·delivery만 복사하며 비밀 링크를 공개하지 않는다. 생성 성공은 외부 banner/Toast 뒤 최신 GET으로 확인하고, 유실/손상/충돌은 새 명령을 자동 만들지 않는다. mock 초대는 별도 계정/domain 영역에 보존하며 `team-mock-command.ts`의 같은 store/account 직렬화를 기존 팀원 관리 명령과 공유해 대표자 공석 검사/쓰기 사이 경쟁을 막는다. 재발송/취소/PATCH·수락 목적지는 후속 소유이며 [로컬 QA와 실제7부분 차단](../qa/team-members.md#dev-29-local-qa)은 별개다.

- [DEV-30 D1/D2](../development/figma-v01/tasks/DEV-30.md#dev-30-brief)는 같은 초대 포트에 PATCH·resend·cancel을 확장한다. 기존640px form은 이메일/등록 이름을 잠근 편집·재발송에 재사용하고,420px `TeamInvitationCommandDialog`는 취소 확인만 담당한다. 미만료 PENDING·현재 권한/grant·version/선택 직급을 재검사하며 변경이 있을 때 PATCH→저장 receipt→최신 재조회→새 version resend를 수행한다. 편집 진입은 기본 관리 권한, 제출은 새 grant를 검사해 허용된 권한 축소를 막지 않는다. 명령 전용 `AuthAccess.assertRequestScope`는 인증 대기/401 refresh 뒤 실제 fetch 직전에도 만료·계정/epoch/Abort를 확인한다. 이미 전송한 서버 처리의 rollback은 보장하지 않는다. 저장/재발송/메일 결과는 독립이며 실패 뒤 자동 재명령은 없다. `useTeamInvitationClock`은 만료 timer·focus/pageshow/visibility 복귀만 계산하고 API polling을 하지 않는다. mock의 선택적 delivery 이력은 이전 PENDING만 SUPERSEDED로 바꾸고 실제 링크/메일을 만들지 않는다. [로컬 근거/실제6부분 차단](../qa/team-members.md#dev-30-local-qa)을 구분하며 수락 목적지는 계속 POL-15/DEV-33 소유다.

- `src/app`은 route와 shell, `src/components`는 UI와 사용자 행동 조합을 담당한다. endpoint·DTO·HTTP/mock 구현은 직접 import하지 않는다.
- `/my/documents`는 기존 my 메뉴에서 진입하는 가입 후 회사 서류함이다. `features/company/document-box.ts`가 공개 company client의 현재 page/버전 조회를 동시4건으로 조합하고 KST 기간을 계산한다. 목록용 내부 모델은 상세/원본 이력 모델과 구분하며 미리보기는 DEV-23 상세로 연결한다. 기존 문서 재업로드는 아래 DEV-24 범위를 따르고 신규 추가는 준비 중이다. [DEV-22 로컬 검증](../qa/company-documents.md#dev-22-local-qa)은 실제 업무 API 통합과 별개다.
- [DEV-23](../development/figma-v01/tasks/DEV-23.md#dev-23-brief)의 `/my/documents/[documentId]`는 버전 URL을 단일 선택 기준으로 metadata를 다시 확인하고 목록 page를 보존한다. 별도 상세 이력 모델은 파일형식/크기·nullable 페이지수/업로더 표시명만 추가하고 업로더 ID·추출값을 복사하지 않는다. `features/company/document-original.ts`는 중복/계정·회사·선택·탐색/화면 수명과 만료의 Abort/Blob URL 해제를 담당한다. HTTP 내부의 티켓/원본 GET 뒤 메모리 Blob만 공개하며 새 원본 요청은 명시 클릭이다. PDF 기본 뷰어·이미지 확대/축소와 최근활동 준비 중은 사용자 D2의 범위별 선택이며 삭제/업로드/OCR는 후속 Gate다. [로컬 QA](../qa/company-documents.md#dev-23-local-qa)는 실제 원본/권한·storage GET/CORS 통합 PASS가 아니다.
- `src/data/<domain>/contracts.ts`는 화면용 입력·출력과 Repository 인터페이스다. 함수·객체 factory에 HTTP 클라이언트·세션 접근·mock runtime을 주입하며 BaseRepository·상속·IoC는 없다.
- `client.ts` 또는 `server.ts`만 구현을 선택한다. 8개 공급원 그룹과 혼합 제약은 `config.ts`가 검사한다. 실제 API 실패는 오류로 전파하고 fallback하지 않는다.
- `src/data/bids/server.ts`, `src/data/news/server.ts`, `src/data/qna/server.ts`는 `server-only`다. 입찰 홈·목록·상세는 bids, 공개 소식 목록·상세는 news, Q&A는 static 공급원을 사용한다. 서버 공개 mock은 불변 합성 fixture다.
- 백엔드 DTO와 enum은 HTTP Repository·mapper 안으로 제한한다. 목록 `BidListItem`과 상세 `BidDetail`, 가입 회사와 나의 회사 모델은 구분한다. 날짜·금액·nullable·페이지는 경계에서 변환한다.
- `src/features/auth/session.tsx`의 Provider는 순수 session-controller를 조합한다. API 인증은 메모리 token/refresh cookie, mock 인증은 탭의 합성 세션만 사용한다. `AuthAccess`에는 token·refresh·현재 계정 식별 함수가 있다. 동시 refresh와 계정 전환·로그아웃 중 늦은 응답을 방어한다.
- 기본정보 `CompanyBasicProfile`은 `primaryIndustries` 목록을 보존한다. HTTP `company/api-mapper.ts`에서 신형 배열(빈 배열 포함)을 우선하고 필드가 없는 구형 응답만 nullable 단일값으로 호환한다. 잘못된/null 목록과 같은 코드의 이름 충돌은 조회 오류이며 자동 fallback하지 않는다. 회사 mock의 `basicProfileVersion: 1`은 구형 기본정보만 변환하고 가입 근거/문서/멱등 replay·계정 namespace를 유지한다. [DEV-60 검증](../development/figma-v01/tasks/DEV-60.md#dev-60-verification)과 실제 QA-05 차단은 별개다.
- `/my/company`는 회사 Repository의 현재 overview를 조회한다. UI가 인증 응답의 회사 상태로 화면을 판단하지 않는다. API 회사 변경 뒤 세션 갱신은 HTTP 구현, mock 회사 상태 갱신은 mock 구현 책임이다. 변경 성공 뒤 세션 실패는 완료 화면과 경고를 유지한다.
- [DEV-15](../development/figma-v01/tasks/DEV-15.md#dev-15-brief)의 신청 취소는 공개 company client/Onboarding 포트의 명시 명령이다. HTTP mapper가 양수 requestId/version·상태/시각을 검증하고 body 없는 DELETE의 같은 신청 CANCELED/증가 version 뒤에만 완료한다. `features/company/membership-cancellation.ts`가 중복/계정·화면 수명·충돌 재확인/미확정을 조합한다. `components/my/membership-cancellation-dialog.tsx`는 기존 native dialog/BasicPopup을 사용한다. CANCELED 이력을 지우지 않고 `/my/company`만 빈 화면으로 표시하며 당해 검증된 성공에서 기존 showToast를1회 사용한다. 로컬 mock/HTTP 대역 증거와 실제 통합 차단은 구분한다.
- 등록 페이지의 `AccountScope`는 인증 계정 교체 시 화면 임시 상태를 초기화한다. 완료 결과는 AuthGate 밖에 두어 등록 성공 후 세션 만료에도 유지한다. 전체 mock 보호 요청은 가상 세션 만료를 검사하며, auth API와 업무 mock의 혼합에서는 실제 token/refresh를 추가로 요청하지 않는다.
- [DEV-16](../development/figma-v01/tasks/DEV-16.md#dev-16-brief)의 기존 회사 등록/찾기는 `lib/company-flow.ts`의 `from=settings`·검증된 query/page만 전달한다. 설정 최상위 Back은 `/my/company/start`, 완료 CTA는 고정 `/my/company`; 가입 완료 `/bids`와 건너뛰기 next는 유지한다. 검색/신청도 AccountScope를 사용하고 공개 session epoch로 명시 로그인/로그아웃 뒤 임시 상태를 초기화한다. refresh 만료는 확인된 완료/경고를 보존한다. `features/company/flow-scope.ts`는 중복·계정/화면 수명, `membership-submission.ts`는 응답 미확정을 조합하며 직접 HTTP/DTO를 다루지 않는다. 최종401은 검증된 단계의 로그인 next로 연결한다. [로컬 QA](../qa/my-company.md#dev-16-local-qa)와 실제 QA 차단을 구분한다.
- 가입용 `SignupCompanyProfile`은 면허/인증의 YES/NO/UNKNOWN·정확한 인증3종·nullable 평가연도와 출처/자료 기준일을 보존한다. wire와 내부 모델이 같아 별도 mapper는 없다. 회사 mock의 `signupEvidenceVersion: 1`은 알려진 구형 프로필만 회사 영역 안에서 변환하며 전체 MockStore schema/계정 namespace를 바꾸지 않는다. [DEV-59](../development/figma-v01/tasks/DEV-59.md#dev-59-verification)의 로컬 근거와 실제 QA-06/07 차단은 별개다.
- 문서 업로드는 화면에 문서/버전 ID와 opaque handle만 전달한다. 서명 URL·header·checksum·직접 PUT은 HTTP 내부에 있고, mock은 외부 전송·파일 원본 저장 없이 처리 상태를 변경한다. 복원 키는 공급원별로 격리한다.
- [DEV-24 사용자 D1](../development/figma-v01/tasks/DEV-24.md#dev-24-brief)의 재업로드는 목록/상세의 `DocumentReuploadButton`→native dialog/기존 `UploadPopup`→`features/company/document-reupload.ts`→공개 company 포트를 사용한다. 별도 `DocumentReuploadStatus`에는 문서/버전·상태/current·재시도 기한만 있고 OCR 추출값/파일명/업로더 ID는 복사하지 않는다. 현재 회사·계정/epoch와 화면 수명·단일 제출, 같은 파일/키의 명시 재시도, 만료/미확정·409 재조회와 서버 current 확인을 조합한다. 처리 조회는3초 간격 최대60회 뒤 명시 조회로 전환하고 조회 오류는 자동 명령 생성 사유가 아니다. 완료 뒤 목록 또는 새 버전 상세 URL/이력을 다시 조회하며 자신의 교체 확인에만 Sonner를1회 표시한다. 가입 등록/신규 추가·회사 프로필 변경/MAT-162·삭제·실제 파일 처리를활성화한 것은 아니다. [로컬/실제 차단 근거](../qa/company-documents.md#dev-24-local-qa)를 구분한다.
- `src/data/mock/store.ts`는 schema·설정·API 환경·auth 공급원·계정별 sessionStorage 공간을 관리한다. 손상 공간만 초기화하고 사용 불가/용량 초과 시 메모리와 개발 표시로 전환한다. API 응답·실제 token·cookie·서명 URL을 복사하지 않는다.
- `src/components/dev/mock-status.tsx`는 mock이 있을 때 활성 그룹·현재 공간 초기화와 저장소 제한을 표시한다. 화면별 공급원 선택은 제공하지 않는다.
- `src/features/bid-notice-filters/date-filter.ts`는 날짜3종·실제 달력/윤년·열린/동일/역전 범위 검증, KST 월말 clamp preset·절대 날짜 URL을 공유한다. 일반/personal ALL과 RESULT를 조회 계약에 연결하고 closing에서는 날짜를 전송하지 않는다. 잘못된 날짜 URL은 목록 호출을 막고 수정 UI를 유지한다. 공용 날짜 popover는 controlled 직접 입력·오류/취소·모바일 여백을 담당한다. [DEV-10](../development/figma-v01/tasks/DEV-10.md#dev-10-brief)의 실제 API 연결 구현과 실서버 QA 미실행은 구분한다.
- `src/features/bid-notice-filters/amount-filter.ts`는 정수 원의 안전 상한, 0/null, 열린 범위와 동일 금액, URL 원문·오류를 처리한다. ALL/closing은 기초금액·추정가격을, RESULT는 최종 낙찰금액을 조회한다. 잘못된 금액 URL은 목록 조회를 막고 타 조건 편집 중에도 원문을 보존한다. 공용 팝오버는 controlled 입력·오류·초점 복귀·360px 이하 두 행 배치를 공유한다. RESULT에서는 금액 종류 선택을 생략한다. [DEV-11 범위](../development/figma-v01/tasks/DEV-11.md#dev-11-brief) · [DEV-12 범위](../development/figma-v01/tasks/DEV-12.md#dev-12-brief)
- `src/features/bid-notice-filters/region-filter.ts`는 공개 지역 URL의 반복 코드·종속 옵션을 읽고 검사한다. `BidFilterToolbar`는 `BidRegionOption`의 `parentCode`·`depth`로 시·도와 시·군·구를 표시하고 `PlaceCategoryPopover`의 다중 태그와 공동도급 값을 제어한다. 태그 제거는 저장 전 초안에 적용한다. 저장·초기화는 목록 URL과 페이지를 갱신하고, Escape는 내부 Select부터 닫고 초점을 복귀시킨다. 목록의 URL query가 바뀌면 열린 지역 팝오버의 초안을 폐기한다. 잘못된 지역 URL은 요청 전에 안내한다. [DEV-09 설계](../development/figma-v01/tasks/DEV-09.md#dev-09-l07-brief)
- `src/features/bid-notice-filters/model.ts`는 URL 상태·순수 필터 조합을 담당한다. 내부 enum은 personal-filters 계약이다. `apply-controller.ts`는 ALL의 클릭마다 최신 GET·중복/취소 수명만 조합한다. 현재 전체 필터의 동등성으로 버튼을 숨기며 URL의 personal 표시는 비교 조건이 아니다. 탐색 의도 시점에 controller를 해제해 URL commit 전의 늦은 응답도 무효화한다. 목록은 계정 저장/초기화 UI·전용 handler와 통상 저장/성공/빈 응답 안내를 제공하지 않고, 빈 응답은 목록 유지·실패는 오류/명시 재시도로 처리한다. Repository의 저장/reset·expectedVersion/409 계약과 기존 데이터는 유지하며 이 UI 제거를 회사 전용 GET으로 해석하지 않는다. [DEV-09 후속 교정](../development/figma-v01/tasks/DEV-09.md#dev-09-ui-cleanup-brief)을 따른다.
- `src/components/alarms`는 20건 페이지·읽음 성공 후 상태와 미확인 점을 조합한다. `features/notifications/activation-controller.ts`가 같은 항목 중복/최신 클릭·계정/화면 수명을 검사하고, 미읽음 성공 뒤 또는 이미 읽은 항목에서 허용 목적지로 이동한다. HTTP/mock 경계와 이동 직전에 `lib/notification-path.ts`의 POL-04 allowlist를 적용한다. null/위험/미지원은 목록/본문 유지·안내, 읽음 실패는 명시적 재시도다. 회색/흰색 표면은 순번을 따르며 읽음과 독립적이다. 편집의 선택·전체 삭제는 같은 `notifications` Repository의 공개 `deleteNotifications`로 연결한다. 확인된 삭제 뒤 목록과 미확인 수를 다시 조회한다. [DEV-43 로컬 검증과 실제 통합 조건](../qa/alarms.md#dev-43-local-qa)
- `src/components/my`는 기존 메뉴·회사·수신 설정 UI를 유지한다. 수신처와 맞춤 이메일 ON/OFF는 하나의 공급원이고 각 요청의 성공/실패 처리는 독립적이다. 알림 설정의 상세·야간 행은 공개 client의 비활성 사유, 중립 `Toggle`과 접이식 설명을 사용한다. 미구현 메뉴는 준비 중이다. [DEV-66](../development/figma-v01/tasks/DEV-66.md#dev-66-brief)
- `/my/company-merge`는 `MySideMenu`의 G01·G02 진입점이다. `features/company/company-merge.ts`가 공개 company client의 현재 소속·leaf와 현재/정확 사건을 조합한다. 화면은 현재 회사 쌍·명시적 신청/제안/응답과 서버의 기한·개시 상태를 표시한다. 계정과 회사 진입 문맥이 바뀌거나 화면을 떠나면 이전 표시와 늦은 결과를 폐기한다. [DEV-34 Brief](../development/figma-v01/tasks/DEV-34.md#dev-34-brief)
- DEV-35에서는 현재 검토 권한이 확인된 열린 사건의 팀원 결정과 수동 자료 요약을 같은 화면에 연결한다. 회사 정보 단계는 팀원 결정을 모두 저장한 뒤 표시한다. 단계 이름만 URL에 사용하며, 다음 진입에서는 서버의 저장 결정을 다시 읽는다. 최신 사건·소속·leaf 및 요청 결과를 대조해 대표자 승인과 자료 결정을 표시한다. [DEV-35 QA](../qa/company-merge.md#dev-35-local-qa)
- DEV-36은 같은 경로의 `step=finalization`에서 존속 회사, 승인한 팀원과 수동 자료 선택을 확인한다. 검토 capability와 필수 결정이 확인돼야 열리고, 마지막 버튼에서만 적용을 요청한다. 동일 사건 상세의 실제 반영 인원을 완료 화면에 표시한다. 세션 확인, 원본 자료의 별도 정리, 재조회와 회사·팀원 화면으로의 이동은 현재 권한을 따른다. [DEV-36 QA](../qa/company-merge.md#dev-36-local-qa)
- DEV-37은 같은 경로에서 열린 회사 간 통합 사건의 거절 확인창과 원본 회사의 거절 상태를 연결한다. 확인창에서 사유를 입력하고 명시 제출한다. 동일 사건을 다시 조회해 거절을 확인한 뒤 일회성 알림을 띄운다. 원본 회사 화면은 서버가 허용한 사유·이의제기 기한을 표시하고 기한에 같은 사건을 다시 읽는다. [DEV-37 QA](../qa/company-merge.md#dev-37-local-qa)
- `src/components/bids`는 공개 보기의 검색·필터·페이지를 URL에서 읽고 서버 Repository 결과를 props로 받는다. 맞춤 보기는 현재 세션 필터를 읽어 `/bids`의 조회용 Server Function으로 서버 공개 목록을 요청한다. 검색·페이지·크기만 맞춤 보기 URL에 반영한다. 알림 카드는 계정별 bidAlerts 공급원을 사용한다. 기관 단독 조회는 준비 중이다. [DEV-03 설계](../development/figma-v01/tasks/DEV-03.md#dev-03-brief)
- `src/components/qna`는 native details/summary로 구조화된 static 답변을 렌더링한다. API endpoint·관리자 CRUD는 추측하지 않는다.
- `src/components/icons`는 TSX 아이콘, `src/components/ui`는 폴더별 index 공개 primitive다. Sonner ToastViewport는 하나이며 화면은 showToast만 사용한다.
- `src/components/ui/calendar`는 controlled `Calendar`/`DatePicker`와 순수 ISO 날짜 연산·Storybook 예제를 제공한다. Figma 2081:64659의 일요일 시작/선택 원·월 이동을 따르며 연/월 빠른 선택·roving focus·방향키/Home/End/PageUp/PageDown·선택 해제·modal Escape/외부 클릭/초점 복귀를 제공한다. 생년월일은 1900-01-01~브라우저 현지 오늘로 제한하며 서버 검증을 대신하지 않는다. 입찰 날짜 필터는 교체하지 않는다.
- `.storybook`은 Next와 같은 config resolver로 snapshot을 Vite define에 주입한다. `tests/architecture.test.ts`가 UI의 구현/DTO import 및 클라이언트에서 server-only로 이어지는 경로를 검사한다.


### 회사 프로필 사진

- `/my/company`의 사진은 기존 기본정보 헤더에 둔다. 해당 소속의 `COMPANY_INFORMATION_VIEW`와 `COMPANY_INFORMATION_EDIT`를 각각 확인하며 사진 오류는 기본정보·시공능력·인증과 분리한다. `사진 바꾸기`는 파일 선택 뒤 사진만 교체한다. 기존 직접 편집과 가입·문서·개인 계정 사진은 건드리지 않는다.
- 회사 Repository는 보기와 저장소 전송·교체의 결과를 분리한다. 화면에는 다운로드된 Blob과 서명정보가 없는 재확정 표식만 넘긴다. Blob 주소는 표시 수명에 맞춰 해제한다. 지금 화면의 권한·오류 복구와 실서버 QA 경계는 [DEV-21 검증](../development/figma-v01/tasks/DEV-21.md#dev-21-verification)을 따른다.
### 보관 서류 삭제

[DEV-25 D1](../development/figma-v01/tasks/DEV-25.md#dev-25-brief)의 상세 ‘지우기’는 `DocumentDeletionDialog`/기존 BasicPopup→`features/company/document-deletion.ts`→공개 company 포트의 전체 series DELETE다. 초기 회사는 company 공급원에서 확보하고 제출/명시 재조회 때 같은 문맥을 확인한다. auth의 nullable 회사로 company mock을 대체하지 않는다. 응답의 두 시각을 검증한 뒤만 상세/Blob 해제·Sonner1회·목록 GET/유효 page 복귀를 수행한다.404/409/미확정은 자동 재삭제하지 않고, 성공 뒤 조회 실패/최종401은 확인된 성공과 구분한다. 제출 전 취소는 초점을 보존하고 제출 뒤 닫기만 상태를 재조회한다. mock optional tombstone은 계정 공간/기존 이력을 유지하며 목록·모든 version/원본/업로드/처리 재생을 차단한다. 실제 삭제/30일 파기·인증 영향 QA는 [별도 차단](../qa/company-documents.md#dev-25-local-qa)이며 서버 worker를 구현한 것은 아니다.

## Asset Placement Notes

Confirmed:

- Static assets that can be referenced by URL should live under `public`.
- Page-specific illustration assets exported from Figma live under `public/images/<page>`; the home page uses SVG where the export is truly vector-based and keeps PNG only for raster artwork.
- `/alarms`의 빈 상태 PNG는 Figma 원본 export를 `public/images/alarms/no-result.png`에 보관한다.
- Reusable UI icons that need source imports or `className`/`currentColor` styling should live as TSX components under `src/components/icons`.
- Raw UI SVG files exported from design tools are not retained in the repo when a TSX icon component exists; the design source is expected to remain in Figma.
- `src/components/icons/README.md` documents the reusable icon placement policy.
- `SiteHeader` and fixed-color input icons reference static icons from `public/icon/24dp`.
- Static 24dp SVG filenames should not use a trailing underscore; obvious filename typos should be normalized before use.

## Styling Notes

Confirmed:

- Tailwind CSS v4 is configured through `@tailwindcss/postcss`.
- `globals.css` owns core CSS variables, Tailwind theme token mappings, and type utility classes.
- Color tokens use grayscale plus primary blue scales, semantic status colors, and danger action emphasis/surface tokens.
- Letter spacing token is `0`.

Inference:

- Prefer existing CSS variables, Tailwind utility classes, and token names from `src/app/globals.css` before adding new styling patterns.
- Do not recreate a separate TypeScript token mirror unless a concrete runtime or build-time consumer needs it. If TypeScript token access becomes necessary, prefer generating CSS and TS tokens from one source instead of hand-maintaining duplicate values.

## Verification Constraints

현재 scripts는 `dev`, `build`, `start`, `lint`, `test`, `test:watch`, `storybook`, `build-storybook`다. 기본 검증은 Node 22.20.0의 `pnpm test`, `pnpm lint`, `pnpm build`, `git diff --check`다. Storybook/공용 모델 영향 시 build-storybook도 실행한다.

Vitest의 HTTP fetch 대역은 실제 API 통합 증거가 아니다. async Server Component는 Next 실행과 실제 브라우저에서도 검증한다. 실제 서버 mutation은 승인된 계정과 변경·복구 범위가 필요하며 기존 QA 대기는 mock PASS로 바꾸지 않는다. 독립 type-check/format script는 없다.

## Auth And Home Route Contract

Confirmed:

- `src/lib/auth-redirect.ts`는 OAuth `returnTo`와 로그인 `next` 값을 같은 출처의 절대 경로로 제한하고, 이중 슬래시·역슬래시·제어 문자가 포함된 값을 기본 맞춤 공고 경로로 대체한다.
- The home CTA sends unauthenticated users to `/auth?mode=login&next=%2Fbids%3Fview%3Drecommended`.
- Google 로그인은 현재 브라우저의 `window.location.origin`을 `returnOrigin`으로, 내부 복귀 경로를 `returnTo`로 전달하며 백엔드 `/api/v1/auth/oauth/google/authorizations`로 전체 페이지 이동한다. 백엔드가 귀환 URL에 넣은 `flowId`를 기존 계정의 `/auth/callback` session completion, 신규 계정의 `/auth/signup` 현재 거래 조회·가입 완료 요청에 전달한다. `flowId`가 없는 귀환 화면은 인증 요청을 보내지 않고 재로그인을 안내한다.
- `AuthSessionProvider`는 access token을 메모리에만 보관하고, 백엔드 refresh cookie로 새로고침 후 세션을 복원한다. 브라우저 요청은 `credentials: include`를 사용하며 보호 API는 Bearer token을 보낸다.
- API 기본 주소는 테스트 서버이고 `NEXT_PUBLIC_MATE_API_BASE_URL`로 변경할 수 있다. 실제 credentialed 브라우저 호출에는 API가 해당 프론트 Origin과 cookie/CORS를 허용해야 한다.
- 프런트는 테스트 서버의 공통 응답 성공 플래그를 `isSuccess`로 판정한다. 2026-11-25 개발 OpenAPI의 공통 응답 스키마도 `isSuccess`를 게시한다. 이전 Swagger 표기는 데이터 접근 규칙에 이력으로 남겼다. [데이터 접근 규칙](data-access.md)
- Authenticated home CTA users go to `/bids?view=recommended`.
- `/bids?view=recommended`의 익명 접근은 허용된 조회 URL을 `next`로 보존한다. 인증 뒤 현재 계정의 저장 조건 또는 회사 기본 조건을 읽고, 유효한 조건에서 공개 `ALL`을 자동 조회한다. 조건 없음·매칭 없음·현재 페이지 조회 범위 초과·실패를 분리한다. 계정/epoch·화면·URL 수명이 지난 응답을 반영하지 않는다. 맞춤 검색어는 URL 상태로 쓰며 공개 보기의 최근 검색어에 기록하지 않는다. [DEV-03 QA](../qa/bid-list.md#dev-03-local-qa)
- `/bids`의 보기 query는 `all`(생략), `closing`, `result`, `recommended`를 지원한다. 검색·필터·페이지 상태도 URL query로 보존한다.
- 공개 목록 `all`·`closing`·`result`는 서버에서 `GET /api/v1/bid-notices`를 `view=ALL|CLOSING_SOON|RESULT`로 호출하고, 지역·업종 선택지는 공개 metadata API에서 받는다. 목록의 공고번호·공고명은 실제 ID와 선택적 분류번호를 보존해 `/bids/[bidId]`로 이동한다. RESULT 금액 범위의 [서버 계약](../development/figma-v01/tasks/DEV-12.md#dev-12-gate)과 [연결 범위](../development/figma-v01/tasks/DEV-12.md#dev-12-brief)를 참고한다.
- 공개 입찰 상세는 `GET /api/v1/bid-notices/{id}`를 서버에서 조회하고 첨부·관련 공고·개찰 결과·물품 등록정보를 독립 section API로 조회한다. 본문 404/오류와 section별 오류를 구분하며 mock fallback을 사용하지 않는다. 계정별 공고 알림 설정은 로그인 상태에서 별도 브라우저 API를 사용한다.
- 가입 화면의 서비스 이용약관과 개인정보 처리방침은 `/auth/legal/terms`와 `/auth/legal/privacy`에서 사용자 승인 Google 문서 주소로 이동한다. 신규 가입은 서버가 반환한 두 필수 동의의 `code`·`version`을 제출한다. 기존 테스트 계정의 이관·재동의는 제외한다. [POL-01 정책](../development/figma-v01/tasks/POL-01.md#pol-01-approved-policy) · [DEV-01 URL 승인 범위](../development/figma-v01/tasks/DEV-01.md#dev-01-20261126-link-release)
- 홈 전용 `HomeFooter`는 가입 화면과 같은 두 공개 약관 경로를 새 탭으로 열고, FAQ는 기존 정적 `/qna`로 이동한다. 승인된 고객문의 이메일·운영시간은 텍스트로 표시한다. 768px 미만에서 홈 상단 이동 링크는 푸터 콘텐츠 뒤에 배치한다. [DEV-02 설계](../development/figma-v01/tasks/DEV-02.md#dev-02-brief) · [홈 QA](../qa/home.md#dev-02-home-footer-qa)
- [DEV-57 결정/검증](../development/figma-v01/tasks/DEV-57.md#dev-57-brief)에 따라 auth 폭은 로그인420/가입·검색·초대640/시작692px를 구분한다. 시작 인사는 인증 응답의 nullable nickname만 사용하고 null/누락/공백은 일반 인사, loading/error는 별도 상태로 표시한다. 가입 날짜는 별도 DatePicker를 사용한다. 공통 헤더 이름(DEV-56), 소속 용어·약관 정책과 실제 QA 차단은 별개다.
- 회사 등록 화면의 시공능력평가액·대표면허·기업 인증 3종 직접 수정은 비활성이다. 개발 OpenAPI의 두 등록 요청은 공개 실적 조회 실패용 `manualProfile`을 제공한다. 기존 조회값 보정과 대표면허 단독 저장에 필요한 계약 차이는 [DEV-44 대조 기록](../development/figma-v01/tasks/DEV-44.md#dev-44-contract-20261211)에 있다.
- 모든 실제 브라우저 API 통합 검증은 `docs/qa/README.md`와 기능별 펀치리스트에 기록하고 환경 준비 후 수행한다.

- 초대 수락 완료의 CTA는 POL-15에 따라 최신 회사·활성 소속과 조회 leaf를 최초 표시 및 클릭 때 확인한다. `/my/team`, `/my/company`, `/bids`와 읽기 재시도를 표시한다. 계정·페이지 전환은 이전 완료 문맥을 폐기하며 목적지 route의 보호 검사는 계속 적용된다. [DEV-33](../development/figma-v01/tasks/DEV-33.md#dev-33-brief)

## Data Access Contract

도메인별 Repository·명시적 공급원 선택·HTTP DTO 경계·혼합 제약·mock 상태·업로드 규칙은 `docs/ai-context/data-access.md`를 따른다. UI는 공개 client/server 진입점과 프론트 contracts만 사용한다. 기존 feature api.ts, Reader, 미사용 src/mocks fixture는 전환 후 제거했다.

루트의 `NotificationSyncProvider`는 인증 세션 수명과 문서 가시성·네트워크 상태를 구독한다. `connection-controller.ts`는 탭의 WebSocket 연결을, `refresh-controller.ts`는 공유 미확인 수와 열린 받은 소식의 조회 예약을 관리한다. `/alarms`는 화면을 떠날 때 목록 소비를 정리하고, 명시적 읽음·삭제·더 보기와 자동 재조회가 겹칠 때 이전 REST 결과의 적용을 막는다. [DEV-07 설계](../development/figma-v01/tasks/DEV-07.md#dev-07-brief)

`/my/company`는 연결된 회사의 기본정보 아래에 시공능력평가액과 인증 3종을 표시한다. `features/company/company-profile.ts`가 회사·소속·조회 권한과 두 독립 읽기의 수명을 확인한다. 화면은 기존 아이콘과 카드 토큰을 사용하고 해당 섹션의 실패와 명시 재시도를 표시한다. [DEV-08 설계](../development/figma-v01/tasks/DEV-08.md#dev-08-brief) · [로컬 QA](../qa/my-company.md#dev-08-local-qa)

새 기능은 내부 계약 → mock으로 화면·오류 개발 → 확인된 DTO/HTTP → 계약 테스트 및 실제 통합 → 기능 그룹 api 전환 순서로 개발한다. 개발 실행 안내는 `docs/development/repositories.md`를 확인한다.

## TODO

- TODO: 실제 API 회사·메일·계정별 통합 검증의 승인·데이터 준비 항목은 기존 docs/qa 펀치리스트를 유지한다.
- TODO: 제품·배포 책임자의 정식 운영 origin을 확인한다. C03 공유 이미지와 공개 메타데이터의 승인 범위 및 미결 주소는 [POL-28](../development/figma-v01/tasks/POL-28.md#pol-28-contract)을, 적용·검증 조건은 [DEV-53](../development/figma-v01/tasks/DEV-53.md#dev-53-pol-28-handoff)을 따른다. 환경변수는 `NEXT_PUBLIC_SITE_URL` 이름만 기록하고 공개 주소는 소유자의 승인 원문으로 확인한다.

## 회사 직급 관리

[DEV-32](../development/figma-v01/tasks/DEV-32.md#dev-32-brief)의 `/my/team/positions`는 팀원 목록과 받은 신청에서 열린다. 기존 팀원 페이지 번호를 전달해 목록 복귀에 쓴다. `features/company/team-positions.ts`가 같은 회사의 조회 권한·내 소속과 서버 `canManagePositions`를 확인한다. 대표자 직급은 기본 설정 표시와 비활성 동작을 사용한다. 입력은 기존 TextInput, 목록은 Button/NormalTag, 삭제는 native 확인, 성공은 기존 Toast를 사용한다. 현재 권한·버전이 바뀌거나 쓰기 결과를 확인할 수 없으면 최신 목록을 조회하도록 안내한다. 확인된 쓰기와 후속 조회 오류는 별도로 표시한다. 실제 검증 상태는 [팀원 QA](../qa/team-members.md#dev-32-local-qa)에서 확인한다.
