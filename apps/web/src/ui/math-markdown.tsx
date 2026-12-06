import { cn } from '@/lib/utils';
import { renderMathMarkdown } from './math-markdown-render';

// Lesson notes, question stems and solutions: Markdown with LaTeX between `$...$`
// (docs/DESIGN.md, "Type": lines under 70 characters, maths at the size of the text around it).
// Works in server and client components. The source is untrusted: see math-markdown-render.ts.

interface MathMarkdownProps {
  source: string;
  /** One line, no paragraphs: for a title, an option or a table cell. */
  inline?: boolean;
  className?: string;
}

const blockClass = cn(
  'max-w-[68ch] text-ink type-body-lg',
  '[&>*+*]:mt-4',
  '[&_h1]:type-heading [&_h2]:type-heading [&_h3]:font-display [&_h3]:text-lg [&_h3]:font-medium',
  '[&_h4]:font-semibold [&_h5]:font-semibold [&_h6]:font-semibold',
  '[&_h1]:mt-8 [&_h2]:mt-8 [&_h3]:mt-6',
  '[&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_li+li]:mt-1',
  '[&_a]:text-sky-deep [&_a]:underline [&_a]:underline-offset-4',
  '[&_strong]:font-semibold',
  '[&_blockquote]:border-l-2 [&_blockquote]:border-line [&_blockquote]:pl-4 [&_blockquote]:text-text-muted',
  '[&_hr]:border-line',
  '[&_code]:rounded-[6px] [&_code]:bg-fill [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[0.9em]',
  '[&_pre]:overflow-x-auto [&_pre]:rounded-control [&_pre]:bg-fill [&_pre]:p-4 [&_pre_code]:bg-transparent [&_pre_code]:p-0',
  '[&_table]:w-full [&_table]:border-collapse [&_table]:type-table',
  '[&_th]:border-b [&_th]:border-line [&_th]:py-2 [&_th]:pr-4 [&_th]:text-left [&_th]:font-medium',
  '[&_td]:border-b [&_td]:border-line [&_td]:py-2 [&_td]:pr-4',
  '[&_.math-display]:overflow-x-auto [&_.math-display]:py-1',
);

const mathClass = cn(
  "[&_math]:[font-family:'STIX_Two_Math','Cambria_Math',math] [&_math]:text-[1.05em]",
  '[&_.math-error]:rounded-[6px] [&_.math-error]:bg-danger-soft [&_.math-error]:px-1.5 [&_.math-error]:text-danger',
);

function MathMarkdown({ source, inline = false, className }: MathMarkdownProps) {
  const html = renderMathMarkdown(source, inline);
  if (inline) {
    return (
      <span
        data-slot="math-markdown"
        className={cn(mathClass, className)}
        // Safe: built by renderMathMarkdown, which escapes HTML and runs KaTeX with trust off.
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }
  return (
    <div
      data-slot="math-markdown"
      className={cn(blockClass, mathClass, className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export { MathMarkdown };
export type { MathMarkdownProps };
