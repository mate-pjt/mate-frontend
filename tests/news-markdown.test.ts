import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { NewsMarkdown } from "@/components/news/news-markdown";

function render(body: string) {
  return renderToStaticMarkup(createElement(NewsMarkdown, { body }));
}

describe("공개 소식 Markdown", () => {
  it("본문의 제목·문단·인용·목록·강조와 CommonMark 참조 링크를 HTML 요소로 렌더링한다", () => {
    const html = render("# 제목\n\n> 인용\n\n글 **굵게**\n\n- 항목\n\n[문서][doc]\n\n[doc]: /qna");

    expect(html).toContain("<h2>제목</h2>");
    expect(html).toContain("<blockquote>");
    expect(html).toContain("<p>글 <strong>굵게</strong></p>");
    expect(html).toContain("<li>항목</li>");
    expect(html).toContain('href="/qna"');
  });

  it("원본 HTML 태그를 건너뛰고 이미지의 대체 텍스트만 사용한다", () => {
    const html = render('앞 <span title="raw-marker">텍스트</span> 뒤\n\n![예시 이미지](https://example.test/image.png)\n\n아래 본문');

    expect(html).toContain("앞 텍스트 뒤");
    expect(html).toContain("예시 이미지");
    expect(html).toContain("아래 본문");
    expect(html).not.toMatch(/raw-marker|<img|https:\/\/example\.test|rel="preload"/);
  });

  it("웹 링크와 앵커를 허용하고 허용 범위를 벗어난 목적지는 링크 없이 읽을 수 있게 한다", () => {
    const html = render([
      "[공개](https://example.test/help)",
      "[맨 위](#top)",
      "[프로토콜 제한](javascript:noop)",
      "[호스트 생략](//example.test/test)",
      "[자격 증명 포함](https://user@example.test/)",
      "[데이터](data:text/plain,fixture)",
    ].join("\n\n"));

    expect(html).toContain('href="https://example.test/help" rel="noreferrer"');
    expect(html).toContain('href="#top"');
    expect(html).toContain("<p>자격 증명 포함</p>");
    expect(html).not.toMatch(/href="(?:javascript:|\/\/|data:)|user@/);
    expect(html.match(/<a /g)).toHaveLength(2);
  });
});
