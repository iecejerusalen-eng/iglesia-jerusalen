import { Fragment, type ReactNode } from 'react';

interface TipTapMark {
  type: string;
  attrs?: {
    href?: string;
  };
}

interface TipTapNode {
  type?: string;
  text?: string;
  attrs?: {
    level?: number;
  };
  marks?: TipTapMark[];
  content?: TipTapNode[];
}

interface RichTextRendererProps {
  content: Record<string, unknown> | null;
  fallbackText: string | null;
}

function renderMarks(text: string, marks: TipTapMark[] | undefined, key: string): ReactNode {
  if (!marks || marks.length === 0) return text;
  return marks.reduce<ReactNode>((acc, mark, index) => {
    const markKey = `${key}-m-${index}`;
    switch (mark.type) {
      case 'bold':
        return <strong key={markKey} className="font-bold text-slate-900 dark:text-white">{acc}</strong>;
      case 'italic':
        return <em key={markKey} className="italic">{acc}</em>;
      case 'underline':
        return <span key={markKey} className="underline">{acc}</span>;
      case 'strike':
        return <span key={markKey} className="line-through opacity-75">{acc}</span>;
      case 'highlight':
        return <mark key={markKey} className="rounded bg-amber-200/70 px-1 text-slate-900 dark:bg-amber-400/25 dark:text-amber-100">{acc}</mark>;
      case 'code':
        return <code key={markKey} className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-xs dark:bg-white/10">{acc}</code>;
      case 'link': {
        const href = mark.attrs?.href ?? '';
        const safeHref = /^https?:\/\//i.test(href) ? href : '#';
        return (
          <a key={markKey} href={safeHref} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue-600 underline decoration-blue-400/50 underline-offset-2 hover:text-blue-700 dark:text-blue-400">
            {acc}
          </a>
        );
      }
      default:
        return acc;
    }
  }, text);
}

function renderNode(node: TipTapNode, key: string): ReactNode {
  const children = node.content?.map((child, idx) => renderNode(child, `${key}-${idx}`));

  switch (node.type) {
    case 'doc':
      return <Fragment key={key}>{children}</Fragment>;
    case 'text':
      return <Fragment key={key}>{renderMarks(node.text ?? '', node.marks, key)}</Fragment>;
    case 'hardBreak':
      return <br key={key} />;
    case 'paragraph':
      return <p key={key} className="leading-7 text-slate-700 dark:text-slate-200">{children}</p>;
    case 'heading': {
      const level = node.attrs?.level ?? 2;
      if (level === 1) return <h2 key={key} className="mt-5 text-xl font-black text-slate-950 dark:text-white">{children}</h2>;
      return <h3 key={key} className="mt-4 text-lg font-bold text-slate-950 dark:text-white">{children}</h3>;
    }
    case 'bulletList':
      return <ul key={key} className="list-disc space-y-1.5 pl-6 text-slate-700 dark:text-slate-200">{children}</ul>;
    case 'orderedList':
      return <ol key={key} className="list-decimal space-y-1.5 pl-6 text-slate-700 dark:text-slate-200">{children}</ol>;
    case 'listItem':
      return <li key={key} className="leading-6">{children}</li>;
    case 'blockquote':
      return (
        <blockquote key={key} className="border-l-4 border-blue-500/40 bg-blue-500/5 py-2 pl-4 italic text-slate-600 dark:text-slate-300">
          {children}
        </blockquote>
      );
    case 'codeBlock':
      return (
        <pre key={key} className="overflow-x-auto rounded-2xl bg-slate-900 p-4 font-mono text-xs text-slate-100">
          <code>{children}</code>
        </pre>
      );
    default:
      return children ? <Fragment key={key}>{children}</Fragment> : null;
  }
}

export function RichTextRenderer({ content, fallbackText }: RichTextRendererProps) {
  const root = content as TipTapNode | null;
  const hasNodes = Boolean(root && Array.isArray(root.content) && root.content.length > 0);

  if (hasNodes && root) {
    return <div className="space-y-3 text-base">{renderNode(root, 'doc')}</div>;
  }

  return (
    <p className="whitespace-pre-wrap text-base leading-8 text-slate-700 dark:text-slate-200">
      {fallbackText || 'Sin descripción adicional.'}
    </p>
  );
}
