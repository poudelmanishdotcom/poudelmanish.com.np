import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeSlug from 'rehype-slug';

/** Renders Markdown with maths: $inline$ and $$display$$ (LaTeX). */
export default function Markdown({ children, className = 'prose-physics' }: { children: string; className?: string }) {
  return (
    <div className={className}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeSlug, [rehypeKatex, { throwOnError: false, strict: false }]]}
        components={{
          a: ({ href, children, ...rest }) => {
            const external = href?.startsWith('http');
            return (
              <a href={href} {...rest} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                {children}
              </a>
            );
          },
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table>{children}</table>
            </div>
          ),
          // eslint-disable-next-line @next/next/no-img-element
          img: ({ src, alt }) => <img src={typeof src === 'string' ? src : ''} alt={alt ?? ''} loading="lazy" className="rounded-xl border border-slate-200" />,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
