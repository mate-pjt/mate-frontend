import { newsPageSize, type NewsItem, type NewsRepository } from "./contracts";

const fixtures = Array.from({ length: 24 }, (_, index): NewsItem => {
  const id = String(24 - index);
  const category = index % 2 === 0 ? "UPDATE" : "NOTICE";
  return {
    id,
    category,
    // Pages split at shared timestamps so the fixture also exercises the ID tie-breaker.
    publishedAt: new Date(Date.UTC(2026, 4, 25 - Math.floor(index / 3), 15)).toISOString(),
    title: (category === "UPDATE" ? "테스트 업데이트 " : "테스트 공지 ") + id,
    summary: "메이트 소식 목록을 확인하기 위한 테스트 글입니다.",
  };
});

const fixtureBody = [
  "> **테스트 소식 핵심 정리**",
  ">",
  "> - 공개 상세에서 공지사항과 업데이트를 읽을 수 있어요.",
  "> - 원래 보던 목록으로 돌아갈 수 있어요.",
  "",
  "## 공개 소식 읽기",
  "",
  "이 글은 메이트 소식의 상세 화면을 확인하는 테스트 자료입니다.",
  "",
  "1. 목록에서 소식을 선택하세요.",
  "2. 읽기를 마치면 상단의 복귀 링크로 돌아가세요.",
  "",
  "[자주 묻는 질문](/qna)",
  "",
  "![목록 복귀 화면 예시](https://example.test/news-preview.png)",
].join("\n");

export function createMockNewsRepository(scenario: string): NewsRepository {
  return {
    async getNewsList({ category, after }) {
      if (scenario === "error") throw new Error("테스트 소식 조회에 실패했습니다.");
      if (scenario === "empty") return { items: [], nextCursor: null };

      const eligible = fixtures.filter((item) => {
        if (category && category !== item.category) return false;
        if (!after) return true;

        const itemTime = Date.parse(item.publishedAt);
        const afterTime = Date.parse(after.publishedAt);
        // Fixture instants have whole-second precision. A sub-millisecond cursor may still be newer.
        const hasFraction = /\.\d{3}\d*[1-9]\d*(?:Z|[+-])/.test(after.publishedAt);
        return itemTime < afterTime || (itemTime === afterTime && (hasFraction || BigInt(item.id) < BigInt(after.id)));
      });

      const items = eligible.slice(0, newsPageSize);
      const last = items.at(-1);
      const nextCursor = eligible.length > newsPageSize && last
        ? { id: last.id, publishedAt: last.publishedAt }
        : null;
      return { items, nextCursor };
    },
    async getNewsDetail(id) {
      if (scenario === "error") throw new Error("테스트 소식 조회에 실패했습니다.");
      if (scenario === "empty") return null;

      const item = fixtures.find((candidate) => candidate.id === id);
      return item ? { ...item, body: fixtureBody } : null;
    },
  };
}
