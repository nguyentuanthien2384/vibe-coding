import { getImageUrl } from './image-url';

type TipTapNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TipTapNode[];
  text?: string;
  marks?: Array<{ type: string; attrs?: Record<string, unknown> }>;
};

type TipTapDoc = {
  type: 'doc';
  content?: TipTapNode[];
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function sanitizeUrl(raw: string | undefined): string {
  if (!raw) return '#';
  const trimmed = raw.trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) {
    return trimmed.startsWith('//') ? '#' : trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    const allowed = ['http:', 'https:', 'mailto:', 'tel:'];
    return allowed.includes(parsed.protocol.toLowerCase()) ? trimmed : '#';
  } catch {
    return '#';
  }
}

function renderText(node: TipTapNode): string {
  if (node.type !== 'text' || !node.text) return '';

  let html = escapeHtml(node.text);

  if (node.marks && node.marks.length > 0) {
    for (const mark of node.marks) {
      switch (mark.type) {
        case 'bold':
          html = `<strong>${html}</strong>`;
          break;
        case 'italic':
          html = `<em>${html}</em>`;
          break;
        case 'underline':
          html = `<u>${html}</u>`;
          break;
        case 'strike':
          html = `<s>${html}</s>`;
          break;
        case 'code':
          html = `<code>${html}</code>`;
          break;
        case 'link': {
          const href = sanitizeUrl(mark.attrs?.href as string | undefined);
          html = `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${html}</a>`;
          break;
        }
      }
    }
  }

  return html;
}

function renderInlineContent(nodes: TipTapNode[] | undefined): string {
  if (!nodes || !Array.isArray(nodes)) return '';
  return nodes.map(renderText).join('');
}

function renderNode(node: TipTapNode): string {
  switch (node.type) {
    case 'paragraph': {
      const inner = renderInlineContent(node.content);
      // Bỏ qua paragraph rỗng hoàn toàn
      if (!inner.trim()) return '<br>';
      const align = (node.attrs?.textAlign as string) || (node.attrs?.align as string) || '';
      let alignClass = '';
      if (align === 'center') alignClass = ' class="text-center"';
      else if (align === 'right') alignClass = ' class="text-right"';
      else if (align === 'justify') alignClass = ' class="text-justify"';
      else if (align === 'left') alignClass = ' class="text-left"';
      return `<p${alignClass}>${inner}</p>`;
    }

    case 'heading': {
      const rawLevel = Number(node.attrs?.level) || 2;
      const level = Math.min(6, Math.max(1, Math.floor(rawLevel)));
      const inner = renderInlineContent(node.content);
      const align = (node.attrs?.textAlign as string) || (node.attrs?.align as string) || '';
      let alignClass = '';
      if (align === 'center') alignClass = ' class="text-center"';
      else if (align === 'right') alignClass = ' class="text-right"';
      else if (align === 'left') alignClass = ' class="text-left"';
      return `<h${level}${alignClass}>${inner}</h${level}>`;
    }

    case 'bulletList': {
      const items = (node.content || []).map(renderNode).join('');
      return `<ul>${items}</ul>`;
    }

    case 'orderedList': {
      const items = (node.content || []).map(renderNode).join('');
      return `<ol>${items}</ol>`;
    }

    case 'listItem': {
      // listItem chứa paragraph bên trong, lấy inline content trực tiếp
      const innerParagraphs = (node.content || []).map((child) => {
        if (child.type === 'paragraph') {
          return renderInlineContent(child.content);
        }
        return renderNode(child);
      });
      return `<li>${innerParagraphs.join('')}</li>`;
    }

    case 'blockquote': {
      const inner = (node.content || []).map(renderNode).join('');
      return `<blockquote>${inner}</blockquote>`;
    }

    case 'codeBlock': {
      const code = (node.content || [])
        .filter((n) => n.type === 'text')
        .map((n) => escapeHtml(n.text || ''))
        .join('\n');
      return `<pre><code>${code}</code></pre>`;
    }

    case 'image': {
      const rawSrc = (node.attrs?.src as string) || '';
      if (!rawSrc) return '';
      const resolvedSrc = sanitizeUrl(getImageUrl(rawSrc));
      if (resolvedSrc === '#') return '';
      const src = escapeHtml(resolvedSrc);
      const alt = escapeHtml((node.attrs?.alt as string) || '');
      const title = escapeHtml((node.attrs?.title as string) || '');
      const rawWidth = String(node.attrs?.width || '100%').trim();
      const width = /^\d{1,3}(%|px)$/.test(rawWidth) ? rawWidth : '100%';
      const align = (node.attrs?.align as string) || 'center';
      const rawHref = (node.attrs?.href as string) || '';
      const safeHref = rawHref ? sanitizeUrl(rawHref) : '';

      let alignContainerClass = 'text-center';
      let imgAlignClass = 'mx-auto';
      if (align === 'left') {
        alignContainerClass = 'text-left';
        imgAlignClass = 'mr-auto';
      } else if (align === 'right') {
        alignContainerClass = 'text-right';
        imgAlignClass = 'ml-auto';
      }

      let imgTag = `<img src="${src}" alt="${alt}" title="${title}" style="max-width: ${width};" class="rounded-2xl shadow-md border border-slate-100 object-cover inline-block ${imgAlignClass}" loading="lazy" />`;

      if (safeHref && safeHref !== '#') {
        imgTag = `<a href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer" class="inline-block transition-transform hover:scale-[1.01]" title="${title || alt || 'Xem liên kết'}">${imgTag}</a>`;
      }

      return `<figure class="my-6 ${alignContainerClass}">${imgTag}${title || alt ? `<figcaption class="text-xs text-slate-500 mt-2 font-medium">${title || alt}</figcaption>` : ''}</figure>`;
    }

    case 'horizontalRule':
      return '<hr>';

    case 'hardBreak':
      return '<br>';

    case 'text':
      return renderText(node);

    default:
      return '';
  }
}

/**
 * Chuyển đổi TipTap JSON Document sang HTML string
 * @param json - TipTap JSON document (shortDescription / longDescription từ backend)
 * @returns HTML string hoặc chuỗi rỗng nếu không có dữ liệu
 */
export function tiptapToHtml(json: TipTapDoc | Record<string, unknown> | null | undefined): string {
  if (!json) return '';

  const doc = json as TipTapDoc;
  if (doc.type !== 'doc' || !Array.isArray(doc.content) || doc.content.length === 0) return '';

  return doc.content.map(renderNode).join('');
}

/**
 * Trích xuất plain text từ TipTap JSON (dùng cho SEO description, meta, truncate, v.v.)
 */
export function tiptapToPlainText(json: TipTapDoc | Record<string, unknown> | null | undefined): string {
  if (!json) return '';

  const doc = json as TipTapDoc;
  if (doc.type !== 'doc' || !Array.isArray(doc.content)) return '';

  const extractText = (nodes: TipTapNode[]): string => {
    return nodes
      .map((node) => {
        if (node.type === 'text') return node.text || '';
        if (node.content) return extractText(node.content);
        return '';
      })
      .join(' ')
      .trim();
  };

  return extractText(doc.content);
}
