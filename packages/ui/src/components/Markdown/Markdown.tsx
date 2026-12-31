import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";

// 사용자가 쓴 HTML 중 허용한 태그·속성만 남긴다 (iframe·script·form·이벤트 속성 등은 제거).
// 기본(GitHub 기준) 목록에 밑줄 문법용 <u>만 추가한다.
const sanitizeSchema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), "u"],
};

interface MarkdownProps {
  content: string;
  className?: string;
}

export default function Markdown({ content, className = "" }: MarkdownProps) {
  return (
    <div
      className={`text-[13px] leading-relaxed text-gray-700 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 ${className}`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, sanitizeSchema]]}
        components={{
          p: ({ children }) => <p className="my-2">{children}</p>,
          u: ({ children }) => <u>{children}</u>,
          strong: ({ children }) => (
            <strong className="font-semibold text-gray-900">{children}</strong>
          ),
          em: ({ children }) => <em className="italic">{children}</em>,
          // 본문(13px) 대비 단계가 뚜렷하도록 크기·굵기를 벌린다 (21 / 17 / 15)
          h1: ({ children }) => (
            <h1 className="mt-6 mb-2.5 text-[21px] font-bold tracking-[-0.3px] text-gray-900">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mt-5 mb-2 text-[17px] font-semibold tracking-[-0.2px] text-gray-900">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-4 mb-1.5 text-[15px] font-semibold text-gray-900">
              {children}
            </h3>
          ),
          ul: ({ children }) => (
            <ul className="my-2 list-disc space-y-1 pl-5">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="my-2 list-decimal space-y-1 pl-5">{children}</ol>
          ),
          li: ({ children }) => <li>{children}</li>,
          a: ({ children, href }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-900 underline underline-offset-2 hover:text-gray-600 dark:hover:text-gray-300"
            >
              {children}
            </a>
          ),
          code: ({ children }) => (
            <code className="rounded bg-gray-100 px-1 py-0.5 text-[12px] text-gray-800">
              {children}
            </code>
          ),
          pre: ({ children }) => (
            <pre className="my-2 whitespace-pre-wrap break-words rounded-[8px] bg-gray-100 p-3 text-[12px] text-gray-800 [&_code]:bg-transparent [&_code]:p-0">
              {children}
            </pre>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-2 border-l-2 border-gray-200 pl-3 text-gray-500">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-3 border-gray-200" />,
          // HTML 로 크기를 지정한 이미지(<img width="80">)는 그 크기를 지킨다.
          // 높이만 지정했으면 h-auto 를 빼야 그 높이가 적용되고, 너비가 있으면
          // 화면이 좁아 max-w-full 로 줄어들 때 비율이 깨지지 않도록 h-auto 를 둔다.
          img: ({ src, alt, width, height, title }) =>
            typeof src === "string" && src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={src}
                alt={alt ?? ""}
                width={width}
                height={height}
                title={title}
                loading="lazy"
                className={`my-2 max-w-full rounded-[8px] border border-gray-200 ${
                  height !== undefined && width === undefined ? "" : "h-auto"
                }`}
              />
            ) : null,
          table: ({ children }) => (
            <div className="my-2 overflow-x-auto">
              <table className="w-full border-collapse text-left">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border border-gray-200 bg-gray-100 px-2 py-1 font-semibold text-gray-900">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border border-gray-200 px-2 py-1">{children}</td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
