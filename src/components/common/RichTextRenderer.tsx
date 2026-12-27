import React from 'react';
import parse, { attributesToProps, domToReact, Element, type DOMNode, type HTMLReactParserOptions } from 'html-react-parser';
import BibleVerseLink from '../ui/BibleVerseLink';

interface RichTextRendererProps {
  html: string;
  className?: string;
  headingLevel?: 2 | 3 | 4;
}

function textContent(node: DOMNode): string {
  if ('data' in node && typeof node.data === 'string') return node.data;
  if ('children' in node) return (node.children as DOMNode[]).map(textContent).join(' ');
  return '';
}

const RichTextRenderer: React.FC<RichTextRendererProps> = ({ html, className = '', headingLevel }) => {
  const headings = headingLevel ? [...html.matchAll(/<h([1-6])\b/gi)].map((match) => Number(match[1])) : [];
  const firstLevel = headings.length ? Math.min(...headings) : 1;
  let previousLevel = headingLevel ? headingLevel - 1 : 0;
  const options: HTMLReactParserOptions = {
    replace: (domNode: DOMNode) => {
      if (domNode instanceof Element && domNode.attribs) {
        if (domNode.name === 'input' && domNode.attribs.type === 'checkbox' &&
            !domNode.attribs['aria-label'] && !domNode.attribs['aria-labelledby']) {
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
            return (
              <BibleVerseLink reference={reference} />
            );
          }
        }
      }
    }
  };

  return (
    <div className={`rich-text-content ${className}`}>
      {parse(html, options)}
    </div>
  );
};

export default RichTextRenderer;
