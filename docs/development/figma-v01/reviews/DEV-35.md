# DEV-35 · 받은 통합 요청 검토

<a id="dev-35-review"></a>

## 1. 리뷰 요약

기준은 `0584faa`의 DEV-35/G02, POL-16 D2, 현재 서버 소스와 게시 명세, 변경 diff 및 실제 검증 결과다. 받아본 변경은 기존 회사 접근 포트에 팀원·자료 결정과 현재 대표자 승인을 연결한다. 합성 테스트와 두 브라우저 폭에서 단계 진입, 저장 후 선택 유지와 오류의 읽기 복구를 확인했다.

## 2. 발견된 문제

- Blocker·Major 없음.
- Minor · 기존 직급 ID를 저장한 행의 표는 `선택한 직급`으로 표시한다. 직급명은 검토 팝업의 현재 회사 직급 선택에서 확인할 수 있다.
- Minor · 추가로 실행한 저장소 전체 TypeScript 검사에서 기존 `tests/bid-related.test.ts`와 `tests/company-team-invitation-edit.test.ts`의 오류 5개를 시작 main과 동일하게 재현했다. 공식 Next 빌드·Vitest의 해당 Task 검증은 통과했다.

## 3. 누락된 검증

- 공유 개발 서버 MERGE-05~08은 0통과·4차단이다. Figma 시안의 공통 셸 전수 픽셀 비교와 프로덕션 배포 확인은 이번 G02 검증 범위 밖이다. [실제 재개 조건](../../../qa/company-merge.md#dev-35-local-qa)

## 4. 문서 갱신 필요 여부

- WBS·작업·QA·컨텍스트의 G02 연결과 mock 실행 가이드를 갱신했다. 작업 원본 G02와 기존 QA 기록 및 7개 공급원 구성을 보존했다. package/scripts·하네스 변경은 없다.

## 5. 개발자 확인 필요

- 로컬 인수와 정상 Git 전달에 필요한 추가 결정은 없다. 실제 공동 QA 시 실행 버전, 승인된 합성 사건과 역할, 결정 기록의 사용·복구 범위를 확보한다.

## 6. 추천 수정 방향

- 이번 범위에 필수 추가 수정은 없다. 실제 QA 재개 시 게시 명세가 실행 인스턴스의 실제 역할별 응답과 일치하는지 확인한다.

## Context Audit

**WARN** · DEV-35의 WBS·설계·데이터 접근·공식 검증 명령과 코드가 일치한다. 보조 TypeScript 명령의 기존 테스트 오류를 공식 검증과 구분했다.

| 문서 | 대조 결과 |
| --- | --- |
| base.md | Node 22.20.0, pnpm 11.3.0, Next 16.2.9 및 공식 scripts를 확인했다. 독립 타입 검사 script는 없다. |
| architecture.md | 기존 My 경로·구성요소와 회사 Repository를 사용한다. G02 범위 설명을 반영했다. |
| data-access.md | 7개 공급원, 빌드 snapshot 및 회사 변경의 같은 공급원 규칙을 유지한다. G02 최소 응답 모델, 네 명령과 merge-review 시나리오를 기록했다. |
| plan.md | WBS의 현재 상태와 task 기록의 검증·인계 책임을 대조했다. 기준선과 과거 결정은 보존했다. |
| harness.md | 세 로컬 스킬, 읽기 전용 verifier 및 placeholder 설정을 확인했다. |
| ai-failures.md | 이번 Task에서 반복된 실패로 추가할 항목을 확인하지 못했다. |

## 읽기 전용 verifier

- Result · PASS. POL-16 D2의 단계와 단건·묶음 결정, 대표자 별도 승인, 동일 사건 조회를 확인했다. Blocker·Major는 없다. 기존 직급 ID의 표기와 기준선의 보조 TypeScript 오류는 위 Minor에 기록했다.
- Verification · `pnpm test tests/company-merge-review.test.ts tests/company-merge-lifecycle.test.ts tests/company-merge.test.ts` 79건 독립 재실행 통과. 전체 테스트·lint·Preview 빌드·Storybook과 로컬 브라우저 증거를 대조했다.
- Documentation Update Check · 원본 79개와 coverage, 공유 개발 MERGE-05~08의 0통과·4차단 및 후속 Task의 착수 조건을 보존했다.
- Review freshness · 최초 staged diff SHA-256은 `2427e1212a8a6bd00ac1bb7d521f04e96142ea2e8cbbdbdcc863e6b42524f77f`이다. 이후 종료 변경은 위 검토 결과, WBS와 작업 기록의 체크리스트·인계다. 변경된 문서는 커밋 전 두 Gate에서 확인한다.
- Developer follow-up · 공동 QA에서 실행 버전, 승인된 합성 사건·역할별 계정과 변경·복구 범위를 확보한다.
