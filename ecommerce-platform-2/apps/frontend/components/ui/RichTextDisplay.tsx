import React from 'react';
import { getImageUrl } from '@/lib/utils';

interface TiptapMark {
  type: string;
  attrs?: Record<string, unknown>;
}

interface TiptapNode {
  type: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: TiptapMark[];
  content?: TiptapNode[];
}

interface RichTextDisplayProps {
  content: string | Record<string, unknown> | null | undefined;
  className?: string;
}

function isSafeHref(href: unknown): href is string {
  if (typeof href !== 'string') return false;
  const trimmed = href.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('mailto:')
  );
}

function renderMarks(
  text: string,
  marks: TiptapMark[] | undefined,
  key: string,
): React.ReactNode {
  if (!marks || marks.length === 0) return text;

  return marks.reduce<React.ReactNode>((acc, mark, idx) => {
    const markKey = `${key}-m-${idx}`;
    switch (mark.type) {
      case 'bold':
        return <strong key={markKey}>{acc}</strong>;
      case 'italic':
        return <em key={markKey}>{acc}</em>;
      case 'strike':
        return <s key={markKey}>{acc}</s>;
      case 'underline':
        return <u key={markKey}>{acc}</u>;
      case 'code':
        return (
          <code
            key={markKey}
            className="bg-slate-100 px-1.5 py-0.5 rounded text-sm font-mono"
          >
            {acc}
          </code>
        );
      case 'link': {
        const href = mark.attrs?.href;
        if (!isSafeHref(href)) return acc;
        return (
          <a
            key={markKey}
            href={href}
            target={href.startsWith('/') ? undefined : '_blank'}
            rel={href.startsWith('/') ? undefined : 'noopener noreferrer'}
            className="text-secondary underline font-bold"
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

function getAlignClass(align: unknown): string {
  if (align === 'center') return 'text-center';
  if (align === 'right') return 'text-right';
  if (align === 'justify') return 'text-justify';
  return '';
}

function renderNode(node: TiptapNode, key: string): React.ReactNode {
  const children = node.content?.map((child, idx) =>
    renderNode(child, `${key}-${idx}`),
  );

  switch (node.type) {
    case 'doc':
      return <React.Fragment key={key}>{children}</React.Fragment>;
    case 'text':
      return (
        <React.Fragment key={key}>
          {renderMarks(node.text || '', node.marks, key)}
        </React.Fragment>
      );
    case 'paragraph': {
      const alignClass = getAlignClass(node.attrs?.textAlign);
      return (
        <p key={key} className={alignClass || undefined}>
          {children && children.length > 0 ? children : <br />}
        </p>
      );
    }
    case 'heading': {
      const rawLevel = Number(node.attrs?.level) || 2;
      const level = Math.min(6, Math.max(1, rawLevel));
      const alignClass = getAlignClass(node.attrs?.textAlign);
      const Tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
      return (
        <Tag key={key} className={alignClass || undefined}>
          {children}
        </Tag>
      );
    }
    case 'bulletList':
      return <ul key={key}>{children}</ul>;
    case 'orderedList':
      return <ol key={key}>{children}</ol>;
    case 'listItem':
      return <li key={key}>{children}</li>;
    case 'blockquote':
      return <blockquote key={key}>{children}</blockquote>;
    case 'codeBlock':
      return (
        <pre
          key={key}
          className="bg-slate-900 text-slate-100 rounded-xl p-4 overflow-x-auto text-sm my-4"
        >
          <code>{children}</code>
        </pre>
      );
    case 'hardBreak':
      return <br key={key} />;
    case 'horizontalRule':
      return <hr key={key} className="my-6 border-slate-200" />;
    case 'image': {
      const rawSrc = typeof node.attrs?.src === 'string' ? node.attrs.src : '';
      if (!rawSrc) return null;
      const src = getImageUrl(rawSrc);
      const alt = typeof node.attrs?.alt === 'string' ? node.attrs.alt : '';
      const widthAttr = node.attrs?.width;
      const heightAttr = node.attrs?.height;
      const alignment = node.attrs?.alignment || 'center';
      const link = node.attrs?.link;

      const style: React.CSSProperties = {
        display: 'block',
        marginLeft: alignment === 'left' ? 0 : 'auto',
        marginRight: alignment === 'right' ? 0 : 'auto',
      };
      if (widthAttr && !Number.isNaN(Number(widthAttr))) {
        style.width = `${Number(widthAttr)}px`;
      }
      if (heightAttr && !Number.isNaN(Number(heightAttr))) {
        style.height = `${Number(heightAttr)}px`;
      }

      const imgEl = (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} style={style} className="rounded-xl max-w-full" />
      );

      if (isSafeHref(link)) {
        return (
          <a
            key={key}
            href={link}
            target={link.startsWith('/') ? undefined : '_blank'}
            rel={link.startsWith('/') ? undefined : 'noopener noreferrer'}
          >
            {imgEl}
          </a>
        );
      }

      return <React.Fragment key={key}>{imgEl}</React.Fragment>;
    }
    default:
      return children ? <React.Fragment key={key}>{children}</React.Fragment> : null;
  }
}

function parseTiptapDoc(
  content: string | Record<string, unknown> | null | undefined,
): TiptapNode | null {
  if (!content) return null;
  if (typeof content === 'object') {
    if ('type' in content && content.type === 'doc') {
      return content as unknown as TiptapNode;
    }
    return null;
  }
  const trimmed = content.trim();
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed) as TiptapNode;
      if (parsed && parsed.type === 'doc') {
        return parsed;
      }
    } catch {
      return null;
    }
  }
  return null;
}

function hasRenderableTiptapContent(node: TiptapNode): boolean {
  if (node.type === 'image' || node.type === 'horizontalRule') return true;
  if (typeof node.text === 'string' && node.text.trim().length > 0) return true;
  return Boolean(node.content?.some(hasRenderableTiptapContent));
}

export function RichTextDisplay({
  content,
  className = '',
}: RichTextDisplayProps) {
  if (!content) return null;

  const doc = parseTiptapDoc(content);
  if (doc) {
    if (!hasRenderableTiptapContent(doc)) return null;
    return (
      <div className={`editor-content ${className}`}>
        {renderNode(doc, 'doc')}
      </div>
    );
  }

  if (typeof content !== 'string') return null;

  const lines = content
    .split('\n')
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0);

  if (lines.length === 0) return null;

  return (
    <div className={`editor-content ${className}`}>
      {lines.map((line, index) => (
        <p key={index}>{line}</p>
      ))}
    </div>
  );
}
