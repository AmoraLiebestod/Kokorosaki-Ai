import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";

/**
 * 安全 Markdown 渲染：
 * - 默认不解析原始 HTML（react-markdown 会丢弃）
 * - rehype-sanitize 二次过滤危险标签与属性
 * - 不拼接 dangerouslySetInnerHTML
 */
export function Markdown({ content, className = "" }: { content: string; className?: string }) {
  return (
    <div className={"prose-kokoro " + className}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={{
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer nofollow">
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
