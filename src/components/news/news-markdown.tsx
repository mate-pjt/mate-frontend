import Markdown, { type Components, type UrlTransform } from "react-markdown";

const allowedElements = [
  "a", "blockquote", "br", "code", "em", "h1", "h2", "h3", "h4", "h5", "h6", "hr",
  "img", "li", "ol", "p", "pre", "strong", "ul",
];

const readMarkdownUrl: UrlTransform = (url, key) => {
  if (key !== "href" || !url || /[\s\\\p{Cc}\p{Cf}]/u.test(url) || url.startsWith("//")) return;
  if (url.startsWith("/") || url.startsWith("#")) return url;
  if (!/^https?:\/\//i.test(url) || !URL.canParse(url)) return;

  const target = new URL(url);
  if (!target.username && !target.password) return target.href;
};

const components: Components = {
  a: ({ children, href }) => href ? <a href={href} rel="noreferrer">{children}</a> : <>{children}</>,
  h1: ({ children }) => <h2>{children}</h2>,
  // Published image sources are pending a storage contract. Keep the supplied description readable.
  img: ({ alt }) => alt ? <span className="text-grayscale-700">{alt}</span> : null,
};

const bodyClass = [
  "min-w-0 wrap-break-word type-body-3 text-grayscale-700 [&>*+*]:mt-8",
  "[&_:is(h2,h3,h4,h5,h6)]:text-[length:var(--font-size-heading-9)] [&_:is(h2,h3,h4,h5,h6)]:font-bold [&_:is(h2,h3,h4,h5,h6)+p]:mt-2",
  "[&_a]:rounded-sm [&_a]:text-primary-800 [&_a]:underline [&_a]:underline-offset-2",
  "[&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-primary-700",
  "[&_blockquote]:space-y-3 [&_blockquote]:rounded-2xl [&_blockquote]:bg-grayscale-50 [&_blockquote]:p-6 [&_blockquote]:text-[length:var(--font-size-body-sm)]",
  "[&_hr]:border-grayscale-200 [&_li+li]:mt-2 [&_ol]:list-decimal [&_ol]:pl-6",
  "[&_pre]:max-w-full [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-grayscale-50 [&_pre]:p-4",
  "[&_ul]:list-disc [&_ul]:pl-6 [&_ul>li::marker]:text-primary-500",
].join(" ");

export function NewsMarkdown({ body }: { body: string }) {
  return (
    <div className={bodyClass}>
      <Markdown allowedElements={allowedElements} components={components} skipHtml urlTransform={readMarkdownUrl}>
        {body}
      </Markdown>
    </div>
  );
}
