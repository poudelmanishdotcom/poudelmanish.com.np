import katex from 'katex';

/** Renders a single LaTeX formula. Safe for server and client. */
export default function Tex({ children, block = false, className = '' }: { children: string; block?: boolean; className?: string }) {
  const html = katex.renderToString(children, { displayMode: block, throwOnError: false, strict: false });
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
