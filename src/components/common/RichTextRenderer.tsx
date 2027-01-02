import React, { Fragment, type ReactNode } from 'react';
import DOMPurify from 'dompurify';
import parse, { attributesToProps, domToReact, Element, type DOMNode, type HTMLReactParserOptions } from 'html-react-parser';
import BibleVerseLink from '../ui/BibleVerseLink';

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
    reference?: string;
  };
  marks?: TipTapMark[];
  content?: TipTapNode[];
}

export interface RichTextRendererProps {
  /** HTML sanitizado (compatibilidad total con páginas y lecciones existentes). */
  html?: string;
  /** JSON estructurado de TipTap (renderizado sin dangerouslySetInnerHTML). */
  json?: Record<string, unknown> | null;
  /** Texto alternativo cuando `json` está vacío. */
  fallbackText?: string | null;
  className?: string;
  headingLevel?: 2 | 3 | 4;
}

function textContent(node: DOMNode): string {
  if ('data' in node && typeof node.data === 'string') return node.data;
  if ('children' in node) return (node.children as DOMNode[]).map(textContent).join(' ');
  return '';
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
        const href = (mark.attrs?.href ?? '').trim();
        const isSafeHref = /^(https?:|mailto:|tel:|\/|#)/i.test(href);
        const safeHref = isSafeHref ? href : '#';
        const isExternal = /^https?:/i.test(safeHref);
        return (
          <a
            key={markKey}
            href={safeHref}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            className="font-semibold text-blue-600 underline decoration-blue-400/50 underline-offset-2 hover:text-blue-700 dark:text-blue-400"
          >
            {acc}
          </a>
        );
      }
      default:
        return acc;
    }
  }, text);
}

function renderTipTapNode(node: TipTapNode, key: string): ReactNode {
  const children = node.content?.map((child, idx) => renderTipTapNode(child, `${key}-${idx}`));

  switch (node.type) {
    case 'doc':
      return <Fragment key={key}>{children}</Fragment>;
    case 'text':
      return <Fragment key={key}>{renderMarks(node.text ?? '', node.marks, key)}</Fragment>;
    case 'bibleVerse':
      return node.attrs?.reference ? <BibleVerseLink key={key} reference={node.attrs.reference} /> : null;
    case 'hardBreak':
      return <br key={key} />;
    case 'horizontalRule':
      return <hr key={key} className="my-4 border-slate-200 dark:border-white/10" />;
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

function parseHtmlContent(rawHtml: string, headingLevel?: 2 | 3 | 4) {
  const safeHtml = DOMPurify.sanitize(rawHtml, {
    ADD_TAGS: ['iframe', 'input', 'label', 'span'],
    ADD_ATTR: [
      'allowfullscreen', 'frameborder', 'src', 'width', 'height', 'style', 'class', 'alt', 'title',
      'type', 'checked', 'disabled', 'data-type', 'data-checked', 'data-reference', 'target', 'rel',
    ],
  });
  const headings = headingLevel ? [...safeHtml.matchAll(/<h([1-6])\b/gi)].map((match) => Number(match[1])) : [];
  const firstLevel = headings.length ? Math.min(...headings) : 1;
  let previousLevel = headingLevel ? headingLevel - 1 : 0;

  const options: HTMLReactParserOptions = {
    replace: (domNode: DOMNode) => {
      if (domNode instanceof Element && domNode.attribs) {
        if (
          domNode.name === 'input' &&
          domNode.attribs.type === 'checkbox' &&
          !domNode.attribs['aria-label'] &&
          !domNode.attribs['aria-labelledby']
        ) {
          const label = domNode.parent;
          const item = label instanceof Element && label.name === 'label' ? label.parent : label;
          if (item instanceof Element && item.name === 'li') {
            const description = textContent(item).trim().replace(/\s+/g, ' ');
            return React.createElement('input', {
              ...attributesToProps(domNode.attribs),
              'aria-label': description || 'Tarea de la lista',
            });
          }
        }
        if (headingLevel && /^h[1-6]$/.test(domNode.name)) {
          const requestedLevel = Number(domNode.name[1]) - firstLevel + headingLevel;
          const level = Math.min(6, requestedLevel, previousLevel + 1);
          previousLevel = level;
          return React.createElement(
            `h${level}`,
            attributesToProps(domNode.attribs),
            domToReact(domNode.children as DOMNode[], options),
          );
        }
        if (domNode.name === 'span' && domNode.attribs['data-type'] === 'bible-verse') {
          const reference = domNode.attribs['data-reference'];
          if (reference) {
            return <BibleVerseLink reference={reference} />;
          }
        }
      }
    },
  };

  return parse(safeHtml, options);
}

/**
 * Renderer unificado de texto enriquecido: soporta HTML sanitizado (`html`)
 * y JSON estructurado de TipTap (`json`, sin `dangerouslySetInnerHTML`).
 */
const RichTextRenderer: React.FC<RichTextRendererProps> = ({
  html,
  json,
  fallbackText,
  className = '',
  headingLevel,
}) => {
  const useJsonMode = (json !== undefined && json !== null) || (html === undefined && fallbackText !== undefined);
  if (useJsonMode) {
    const root = json as TipTapNode | null | undefined;
    const hasNodes = Boolean(root && Array.isArray(root.content) && root.content.length > 0);
    if (hasNodes && root) {
      return <div className={`space-y-3 text-base ${className}`}>{renderTipTapNode(root, 'doc')}</div>;
    }
    return (
      <p className={`whitespace-pre-wrap text-base leading-8 text-slate-700 dark:text-slate-200 ${className}`}>
        {fallbackText || 'Sin descripción adicional.'}
      </p>
    );
  }

  return (
    <div className={`rich-text-content ${className}`}>
      {parseHtmlContent(html ?? '', headingLevel)}
    </div>
  );
};

export default RichTextRenderer;
