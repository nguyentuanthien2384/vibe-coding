import { useMemo } from 'react';
import { generateHTML } from '@tiptap/html';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import TextAlign from '@tiptap/extension-text-align';
import Link from '@tiptap/extension-link';

const CustomImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        renderHTML: attributes => {
          if (!attributes.width) return {};
          return { width: attributes.width };
        },
      },
      height: {
        default: null,
        renderHTML: attributes => {
          if (!attributes.height) return {};
          return { height: attributes.height };
        },
      },
      link: {
        default: null,
        renderHTML: attributes => {
          if (!attributes.link) return {};
          return { link: attributes.link };
        },
      },
      alignment: {
        default: 'center',
        renderHTML: attributes => {
          if (!attributes.alignment) return {};
          return { alignment: attributes.alignment };
        },
      },
    }
  },
  renderHTML({ HTMLAttributes }) {
    const { link, alignment, ...imgAttrs } = HTMLAttributes;
    
    let styleStr = '';
    if (imgAttrs.width) styleStr += `width: ${imgAttrs.width}${isNaN(Number(imgAttrs.width)) ? '' : 'px'};`;
    if (imgAttrs.height) styleStr += `height: ${imgAttrs.height}${isNaN(Number(imgAttrs.height)) ? '' : 'px'};`;
    
    if (alignment === 'left') {
      styleStr += 'display: block; margin-right: auto; margin-left: 0;';
    } else if (alignment === 'right') {
      styleStr += 'display: block; margin-left: auto; margin-right: 0;';
    } else if (alignment === 'center') {
      styleStr += 'display: block; margin-left: auto; margin-right: auto;';
    }

    if (styleStr) imgAttrs.style = styleStr;

    if (link) {
      return ['a', { href: link, target: '_blank', rel: 'noopener noreferrer' }, ['img', imgAttrs]];
    }
    
    return ['img', imgAttrs];
  },
});

interface RichTextDisplayProps {
  content: string | null | undefined;
  className?: string;
}

export function RichTextDisplay({ content, className = '' }: RichTextDisplayProps) {
  const html = useMemo(() => {
    if (!content) return '';
    try {
      // Check if it's a JSON string
      if (content.startsWith('{') && content.endsWith('}')) {
        const json = JSON.parse(content);
        return generateHTML(json, [
          StarterKit, 
          CustomImage,
          TextAlign.configure({
            types: ['heading', 'paragraph'],
          }),
          Link.configure({
            openOnClick: false,
            HTMLAttributes: {
              class: 'text-[#4880FF] underline font-bold',
            },
          }),
        ]);
      }
      // If it's already HTML or plain text, return as is (but better wrapped in p tag if plain text)
      if (content.includes('<') && content.includes('>')) {
        return content;
      }
      // plain text with newlines
      return content.split('\n').map(line => `<p>${line}</p>`).join('');
    } catch (e) {
      console.error('Error parsing rich text content:', e);
      return `<p>${content}</p>`; // fallback
    }
  }, [content]);

  if (!html) return null;

  return (
    <div 
      className={`editor-content ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
