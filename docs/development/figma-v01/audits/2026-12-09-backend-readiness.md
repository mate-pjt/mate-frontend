# 2026-12-09 KST · 백엔드 반영 후 프론트 재개 점검

12월 9일 전달받은 백엔드 반영 내역을 테스트 OpenAPI, Plane, 백엔드 PR과 대조했다. 12월 9일에 WBS에서 다시 검토할 후보는 **POL-03 등록 공고 관리 계약**, **DEV-13 정정 이력**, **DEV-21 회사 프로필 사진**, **DEV-51 공개 소식 목록**이다. 각 작업이 재개될 때는 아래 남은 조건을 자체 요구사항 Gate에서 확인한다. [WBS](../README.md) · [재개 규칙](../workflow.md#backend-contract-recheck)

## 확인 근거

| 확인 대상 | 12월 9일 결과 |
| --- | --- |
| 소유 소스 | 전달받은 백엔드 PR 14개가 모두 `dev`에 병합됐다. 조회 시점의 백엔드 `dev`는 `e21542753978da94c7fb0bd3ebe3f44ef1d9daa8`, 프론트 `main`은 `0584faa`였다. [백엔드 dev 기준점](https://github.com/mate-pjt/mate-backend/tree/e21542753978da94c7fb0bd3ebe3f44ef1d9daa8) |
| 테스트 배포 기록 | 최신 `dev`의 CI에서 `verify`·`publish`는 성공했고 `Deploy immutable image to test`는 실패했다. 테스트 인스턴스에서 실행 중인 SHA·이미지 digest는 미확인이다. [최신 dev CI](https://github.com/mate-pjt/mate-backend/actions/runs/47756356160) · [앞선 성공 CI](https://github.com/mate-pjt/mate-backend/actions/runs/47518279741) |
| 게시 명세 | 앱 OpenAPI GET 200, 3.1.0/v1, 122개 경로. SHA-256은 `f44db44570da8bb02fd436017a2849f626b119f690f71333a9aa975a215d506e`다. [테스트 Swagger](https://api-test.mate-bid.com/swagger-ui/index.html) · [OpenAPI](https://api-test.mate-bid.com/v3/api-docs) |
| 공개 읽기 응답 | 정정 차수는 기존 공개 공고 2건에서 각각 GET 200과 현재 차수 1건을 확인했다. 공개 소식 목록은 GET 200·0건, 웹 버전은 GET 200·`latestVersion: null`·`minimumVersion: null`이었다. 복수 정정 차수, 발행 소식 상세·페이지, 인증된 업무 응답·저장 및 제품 프론트 화면은 이번 점검에서 미확인이다. |
| Plane·화면 증거 | 완료 통보 항목 가운데 MATEP-290은 `In Review`였고 나머지는 `Done`이었다. MATEP-288·291·203은 `Backlog`, MATEP-289는 `Done`이었다. 백엔드 PR의 화면 증거는 `mate-web-reference` 실험 환경과 PR별 조건을 따른다. [Plane 작업 목록](https://app.plane.so/mate-pjt/projects/35b602a8-3664-40f5-8c83-91ce49fe7c7b/issues/) |

<a id="backend-20261209-reopen"></a>

## 계약이 확보된 재개 후보

| 프론트 작업 | 확보된 계약 | 재개할 때 확인할 조건 |
| --- | --- | --- |
| [POL-03](../tasks/POL-03.md) → [DEV-04](../tasks/DEV-04.md) → [DEV-05](../tasks/DEV-05.md) · 등록 공고 목록·해제 | `GET /api/v1/me/bid-notice-alerts`는 `category`를 생략하면 네 분류를 서버에서 정렬해 페이지로 반환한다. 전체의 `totalElements`는 `counts.total`과 같다. `POST /api/v1/me/bid-notice-alert-releases`의 `SELECTED`는 1~1,000개 ID, `ALL`은 다른 페이지까지 처리하며 `releasedCount`와 해제 직후 `counts`를 돌려준다. 이력은 보존된다. | P1 재선정 1순위. POL-03에서 현재 계약과 A01·A02의 전체 선택 범위·확인·실패/재조회 기준을 확정한다. 이후 목록을 먼저 연결하고 선택·전체 해제로 이어간다. 인증 계정·페이지 경계와 실제 변경·복구는 공동 QA에서 확인한다. [MATEP-223](https://app.plane.so/mate-pjt/browse/MATEP-223/) · [MATEP-284](https://app.plane.so/mate-pjt/browse/MATEP-284/) · [PR #149](https://github.com/mate-pjt/mate-backend/pull/149) · [PR #173](https://github.com/mate-pjt/mate-backend/pull/173) |
| [DEV-13](../tasks/DEV-13.md) · 정정 이력 | 공개 `GET /api/v1/bid-notices/{bidNoticeId}/correction-rounds`에 동일 원본 공고번호의 공개 차수, 상세 이동용 내부 ID, 선행 0을 보존한 차수, nullable 시각, `current`가 있다. 현재 차수 포함·최신순이며 부재·미공개·삭제 기준 공고는 404다. | POL-08의 동일 번호·기존 상세 이동·뒤로 가기 기준과 맞는다. 복수 차수·간격·분류 변경·오류 자료와 팝업의 선택·복귀를 DEV-13에서 검증한다. [MATEP-285](https://app.plane.so/mate-pjt/browse/MATEP-285/) · [PR #165](https://github.com/mate-pjt/mate-backend/pull/165) |
| [DEV-21](../tasks/DEV-21.md) · 회사 프로필 사진 | `POST .../profile-photo/upload-sessions` → 저장소 PUT → `PUT .../profile-photo`로 업로드·교체한다. 소스는 회사 정보 편집 권한, JPG/PNG·최대 5MB·checksum을 요구하고 회사 조회에 만료되는 `profilePhotoUrl`을 제공한다. | POL-12·DEV-08이 선행이다. 기존 사진이 있는 상태의 실패·재시도, 서명 만료·저장소 CORS와 실제 업로드·교체는 별도 확인한다. PR의 화면은 저장소 대역을 사용했다. 삭제는 출시 범위를 확인할 항목이다. [MATEP-281](https://app.plane.so/mate-pjt/browse/MATEP-281/) · [PR #182](https://github.com/mate-pjt/mate-backend/pull/182) |
| [DEV-51](../tasks/DEV-51.md) → [DEV-52](../tasks/DEV-52.md) · 메이트 소식 | 비로그인 `GET /api/v1/news`와 `GET /api/v1/news/{id}`가 게시됐다. 목록은 발행 글을 전체·`UPDATE`·`NOTICE`로 조회하며, 페이지당 최대 10건을 최초 발행 시각과 ID 커서로 넘긴다. 상세는 CommonMark 본문을 제공하고 명세는 원본 HTML 렌더링을 금지한다. 관리 기능은 별도 API다. | DEV-51에서 목록·필터·GNB의 요구사항 Gate를 열 수 있다. 실제 발행 글·10건 초과 데이터는 공동 QA 조건이다. DEV-52는 DEV-51과 목록 상태 전달, 허용 Markdown 요소·저장소 이미지 표시 근거가 선행한다. [MATEP-287](https://app.plane.so/mate-pjt/browse/MATEP-287/) · [MATEP-293](https://app.plane.so/mate-pjt/browse/MATEP-293/) · [PR #144](https://github.com/mate-pjt/mate-backend/pull/144) · [PR #164](https://github.com/mate-pjt/mate-backend/pull/164) |

<a id="backend-20261209-remaining"></a>

## 계약 보완 후에도 남은 착수 조건

| 프론트 작업 | 반영된 범위 | 남은 조건 |
| --- | --- | --- |
| [DEV-37](../tasks/DEV-37.md) · 통합 요청 거절 | 통합 사건 조회에 `rejectionReason`이 추가됐다. 인증 회사가 검토에서 거절한 사건의 사유를 조회 권한이 있는 원본 회사에 제공하며, 과거 사유 미저장 등에는 `null`을 사용한다. | 직접 선행인 DEV-35를 완료하고 해당 사건의 양측 권한, `proposalResponse.reason`과 구분되는 의미, 사유 결측·권한 회수·기한을 검증한다. [MATEP-286](https://app.plane.so/mate-pjt/browse/MATEP-286/) · [PR #161](https://github.com/mate-pjt/mate-backend/pull/161) |
| [DEV-44](../tasks/DEV-44.md) · 가입 수기 실적·인증 | 증명서·사업자번호 등록 POST 양쪽이 선택 `manualProfile`을 받는다. 해당 신규 등록에서 회사·소속과 시공능력평가 1건·인증 3종을 한 트랜잭션으로 저장한다. | 두 경로의 조회 실패/자료 부재에 대한 수기 입력 범위는 재개를 검토할 수 있다. 공개 조회로 동일 평가 항목이 있으면 409이며, 편집 권한이 없는 기존 회사 인증 전환에서 수기 입력은 등록을 거절한다. 기존 승인 범위에 맞는 충돌·전환 처리와 O09 실제 사례를 확정한다. [MATEP-226](https://app.plane.so/mate-pjt/browse/MATEP-226/) · [PR #168](https://github.com/mate-pjt/mate-backend/pull/168) |
| [DEV-45](../tasks/DEV-45.md) · 회사 조건 가져오기 | `confirmedCompanyId`를 보낸 경우 확인한 회사가 바뀌면 409다. 가져올 조건이 모두 비면 값과 버전을 보존하며 새 저장 행을 만들지 않는다. DEV-08의 조회 구현은 완료됐다. | PR의 본 범위에 역할별 권한과 통합 중 제한의 변경은 포함되지 않았다. `canImportCompany`와 실제 쓰기 허용 조건, 통합 상태·권한에 따른 희망금액 노출 범위, 확인 뒤 저장과 `내 맞춤` 별도 적용을 POL-22와 대조한다. Plane은 `In Review`다. [MATEP-290](https://app.plane.so/mate-pjt/browse/MATEP-290/) · [PR #147](https://github.com/mate-pjt/mate-backend/pull/147) · [ADR-0014](https://github.com/mate-pjt/mate-docs/blob/4d140eff82b690b0c7ab08d53cbb5418e7782da0/docs/decisions/ADR-0014-separate-personal-bid-filter-from-company-profile.md#결정) |
| [DEV-49](../tasks/DEV-49.md) · 서비스 이용안내 | 공개 `GET /api/v1/app-versions/web`로 관리자 DB의 공식 최신·최소 지원 버전을 읽는다. 테스트 응답 두 값은 `null`이었다. | 실제 사용 중인 프론트 빌드 버전의 출처, 환경별 값 갱신 책임과 롤백, 미설정·불일치·실패 표시를 배포 담당과 확정한다. [MATEP-295](https://app.plane.so/mate-pjt/browse/MATEP-295/) · [PR #171](https://github.com/mate-pjt/mate-backend/pull/171) |
| [DEV-17](../tasks/DEV-17.md) → [DEV-18](../tasks/DEV-18.md) → [DEV-19](../tasks/DEV-19.md) · 최신 회사 자료 | `GET .../profile-data-statuses`는 평가액·인증·공사실적별 배지를 지원한다. `NO_DATA_THIS_YEAR`는 올해 자료의 저장 여부에 관한 상태다. | 연도 전환 배너에 필요한 원천 발표 여부·최신 자료 식별과 저장본 비교가 남았다. MATEP-288은 `Backlog`다. 배지만 적용하려면 별도 범위를 결정한다. [MATEP-292](https://app.plane.so/mate-pjt/browse/MATEP-292/) · [MATEP-288](https://app.plane.so/mate-pjt/browse/MATEP-288/) · [PR #169](https://github.com/mate-pjt/mate-backend/pull/169) |
| [DEV-20](../tasks/DEV-20.md) · 기존 회사 정보 편집 | `PUT .../basic-information`은 업종·대표 업종·주소·개업일을 저장한다. 기존 회사의 평가액·인증 쓰기는 여전히 단건 계약이다. | 사용자가 선택한 기존 회사 평가액·인증 일괄 저장을 기다린다. 기본정보만 먼저 편집하는 단위가 필요하면 별도 범위를 결정한다. 가입 수기 저장은 O09에서 사용한다. [MATEP-281](https://app.plane.so/mate-pjt/browse/MATEP-281/) · [PR #180](https://github.com/mate-pjt/mate-backend/pull/180) · [사용자 결정](../tasks/DEV-20.md#dev-20-readiness-20261204) |

<a id="backend-20261209-policy"></a>

## 제품 정책과 실제 QA가 필요한 항목

| 프론트 작업 | 남은 결정 또는 검증 |
| --- | --- |
| [POL-19](../tasks/POL-19.md) · [DEV-66](../tasks/DEV-66.md)의 야간 알림 활성화 후속 | 설정의 `nightAlertsEnabled`에 실제 전달 정책이 생겼다. 미동의 계정의 KST 21:00~익일 09:00 전 실시간 알림은 보류하며, 마감 알림은 즉시 공개하고 보류 중 동의하면 즉시 공개한다. PR에 따르면 테스트 서버의 스케줄러는 꺼져 있다. 09:00 자동 공개를 검증할 환경과 기존 비활성 UI를 켤 제품 범위·문구를 결정한 뒤 후속 Gate를 연다. [MATEP-283](https://app.plane.so/mate-pjt/browse/MATEP-283/) · [PR #174](https://github.com/mate-pjt/mate-backend/pull/174) |
| [POL-24](../tasks/POL-24.md) · [DEV-48](../tasks/DEV-48.md) 네이버 OAuth | 시작·콜백·세션 완료 경로가 명세에 있다. 백엔드 담당은 테스트 서버 설정을 반영했다고 전달했다. 현재 프론트 MVP 기준은 Google 단독이다. 네이버 노출을 승인할 경우 Google 계정과 자동 연결하지 않는 동작 및 회사 소속 신청·초대의 Google 확인 이메일 조건과 함께 실제 가입·로그인·복귀를 확인한다. [MATEP-296](https://app.plane.so/mate-pjt/browse/MATEP-296/) · [PR #175](https://github.com/mate-pjt/mate-backend/pull/175) · [ADR-0009](https://github.com/mate-pjt/mate-docs/blob/4d140eff82b690b0c7ab08d53cbb5418e7782da0/docs/decisions/ADR-0009-google-oauth-only-browser-session.md) |
| [POL-18](../tasks/POL-18.md) → [DEV-39](../tasks/DEV-39.md) → [DEV-40](../tasks/DEV-40.md) 회원 탈퇴 | 자격·본인 확인·회사/데이터 처리 정책 결정과 그에 따른 계약을 기다린다. [MATEP-291](https://app.plane.so/mate-pjt/browse/MATEP-291/) |
| [DEV-24](../tasks/DEV-24.md) 인증 회사 서류 | 백엔드 담당은 기존 사업자등록증 교체로 충분하다고 판단했고 Plane은 `Done`이다. WBS의 F03에는 신규 문서 추가·귀속과 실제 교체 QA가 남아 있어, 이 판단을 프론트 제품 범위에도 적용할지 확인한다. [MATEP-289](https://app.plane.so/mate-pjt/browse/MATEP-289/) |
| [DEV-26](../tasks/DEV-26.md) 증명서 기반 회사 변경 제안 | 기획 보류다. 기존 회사에 제안된 정보를 반영하는 제품 결정·계약과 DEV-19/24를 기다린다. [MATEP-203](https://app.plane.so/mate-pjt/browse/MATEP-203/) |

## WBS 재선정 제안

1. 새 계약으로 막힘이 풀린 범위부터 진행한다면 P1 **POL-03**을 먼저 재검토한다. 알림 목록·건수·선택/전체 해제와 실패 처리를 묶어 확정하면 **DEV-04 → DEV-05**를 순서대로 진행할 수 있다.
2. P2의 독립 후보는 **DEV-13**과 **DEV-21**이다. **DEV-35**를 먼저 진행하는 기존 회사 통합 흐름에서는 그 완료 후 **DEV-37**을 후보로 검토한다. **DEV-44**는 조회 실패 수기 입력과 충돌·인증 전환의 범위를 확인한 뒤 선정한다.
3. P3에서는 공개 목록 계약이 확인된 **DEV-51**을 검토할 수 있다. **DEV-49**는 실제 빌드 버전·미설정 처리 결정 뒤, **DEV-52**는 목록과 이미지 조건 확보 뒤 진행한다.

12월 9일 당시 WBS의 공식 다음 작업은 [DEV-35](../tasks/DEV-35.md)다. 재선정 시 기존 우선순위와 작업별 선행 조건을 적용한다. 실제 인증·변경·복구 QA는 [공동 일정](../README.md#frontend-first-20261126)과 기존 사례를 따른다.

## 문서 검증과 리뷰

| AI 리뷰 항목 | 확인 결과 |
| --- | --- |
| 리뷰 요약 | WBS·관련 작업 기록·계획의 Markdown 변경을 소유 소스, 게시 명세, Plane 상태와 사용자 결정에 대조했다. |
| 발견된 문제 | 재개 후보와 미결 조건을 기록했다. 검토 범위의 미해결 Blocker·Major는 없다. |
| 누락된 검증 | 실제 계정 업무·저장소 업로드·09:00 자동 공개·OAuth 검증은 각 후속 작업의 조건에 남겼다. 앱 테스트·빌드는 제품 코드 변경 시 적용한다. |
| 문서 갱신 필요 여부 | WBS와 작업 체크포인트를 반영했다. `git diff --check`, Markdown 상대 링크·앵커, 원본 79개·작업 114개·의존성 156개 및 상태 집계를 확인했다. 패키지·구조·하네스의 적용 기준은 기존 문서에서 확인한다. |
| 개발자 확인 필요 | 다음 작업 재선정, 미결 화면·정책, 실제 QA 실행 환경·자료는 해당 작업의 요구사항 Gate에서 확인한다. |
| 추천 수정 방향 | P1 POL-03에서 조회·해제 계약과 화면의 전체 선택 범위를 먼저 확정한다. [재선정 제안](#wbs-재선정-제안) |

## 2026-12-11 KST · main의 후속 기록과 연결

위 내용은 12월 9일의 소스·게시 명세·공개 응답과 후보 제안이다. 12월 10일 [POL-03](../tasks/POL-03.md#pol-03-contract)에는 등록 공고 계약 확정과 새 테스트 배포 성공 기록이 있으며 [DEV-04](../tasks/DEV-04.md#dev-04-verification)·[DEV-05](../tasks/DEV-05.md#dev-05-verification)가 목록과 해제를 연결했다. [DEV-35](../tasks/DEV-35.md#dev-35-verification)도 받은 통합 요청 검토를 연결했다. 당시 배포 실패와 실행 식별자 미확인은 위 표의 시점으로 남긴다.

현재 WBS는 기존에 선정된 [DEV-13 인계](../tasks/DEV-05.md#dev-05-handoff)와 각 작업 상태를 유지한다. 이 대화의 사용자 승인 범위는 조사 문서의 Git 전달과 main 동기화 뒤 완료된 워크트리 정리다. 실제 업무 요청과 QA 상태는 각 작업 기록에서 이어간다. [현재 WBS](../README.md)
