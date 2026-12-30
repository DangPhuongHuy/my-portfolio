import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  bundledLanguages,
  codeToHtml,
  type BundledLanguage,
  type SpecialLanguage,
} from 'shiki';
import { CodeCopyButton } from '@/components/public/code-copy-button';
import { ZoomableImage } from '@/components/public/zoomable-image';

async function ShikiCodeBlock({
  code,
  language,
}: {
  code: string;
  language: string;
}) {
  const normalized = language.toLowerCase();
  const safeLang: BundledLanguage | SpecialLanguage =
    normalized && normalized in bundledLanguages
      ? (normalized as BundledLanguage)
      : 'text';

  const html = await codeToHtml(code, {
    lang: safeLang,
    themes: {
      light: 'github-light',
      dark: 'github-dark',
    },
    defaultColor: false,
  });

  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border border-border bg-muted/40">
      <div className="flex items-center justify-between border-b border-border bg-muted/70 px-4 py-2 text-xs font-mono text-muted-foreground">
        <span>{normalized || 'text'}</span>
        <CodeCopyButton code={code} />
      </div>
      <div
        className="shiki-wrapper overflow-x-auto p-4 text-sm leading-relaxed"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}

export function MarkdownRenderer({ content }: { content: string }) {
  return (
    <div className="prose prose-slate max-w-none dark:prose-invert prose-headings:scroll-mt-20 prose-headings:font-bold prose-a:text-primary prose-code:before:content-none prose-code:after:content-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          pre({ children }) {
            return <>{children}</>;
          },
          code({ className, children, ...props }) {
            const match = /language-([\w-]+)/.exec(className || '');
            const rawText = String(children).replace(/\n$/, '');
            const isBlock = Boolean(match) || rawText.includes('\n');

            if (isBlock) {
              return (
                <ShikiCodeBlock
                  code={rawText}
                  language={match ? match[1] : 'text'}
                />
              );
            }

            return (
              <code
                className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.875em] font-medium text-foreground"
                {...props}
              >
                {children}
              </code>
            );
          },
          img({ src, alt }) {
            const safeSrc = typeof src === 'string' ? src : undefined;
            return <ZoomableImage src={safeSrc} alt={alt} />;
          },
          a({ href, children, ...props }) {
            const isExternal = href?.startsWith('http');
            return (
              <a
                href={href}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
                {...props}
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
