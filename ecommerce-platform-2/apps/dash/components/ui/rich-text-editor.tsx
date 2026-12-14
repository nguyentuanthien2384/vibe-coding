"use client";

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import TextAlign from '@tiptap/extension-text-align';
import Link from '@tiptap/extension-link';
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Heading1,
  Heading2,
  Quote,
  Undo,
  Redo,
  Image as ImageIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Link as LinkIcon
} from 'lucide-react';
import { cn, getFullImageUrl } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { MediaManagerModal } from './media-manager-modal';
import { ImageSettingsModal } from './image-settings-modal';
import { toast } from 'sonner';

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
    
    // Xây dựng style cho kích thước và căn lề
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

    if (imgAttrs.src) {
      imgAttrs.src = getFullImageUrl(imgAttrs.src);
    }

    if (styleStr) imgAttrs.style = styleStr;
    
    return ['img', imgAttrs];
  },
});

interface RichTextEditorProps {
  value: any;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function RichTextEditor({ value, onChange, placeholder, className }: RichTextEditorProps) {
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [isImageSettingsOpen, setIsImageSettingsOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{ pos: number; attributes: any } | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      CustomImage.configure({
        HTMLAttributes: {
          class: 'rounded-xl max-h-[400px] w-auto object-contain my-4',
        },
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-[#4880FF] underline font-bold',
        },
      }),
    ],
    immediatelyRender: false,

    content: '',

    onUpdate: ({ editor }) => {
      if (editor.isEmpty) {
        onChange('');
        return;
      }
      const json = editor.getJSON();
      onChange(JSON.stringify(json));
    },
    editorProps: {
      attributes: {
        class: cn(
          "prose prose-sm focus:outline-none max-w-none min-h-[150px] px-4 py-3",
          className
        ),
      },
      handleClick: (view, pos, event) => {
        const target = event.target as HTMLElement;
        if (target.closest('a')) {
          event.preventDefault();
        }
        return false;
      },
      handleDoubleClickOn: (view, pos, node, nodePos, event, direct) => {
        if (node.type.name === 'image') {
          setSelectedImage({
            pos: nodePos,
            attributes: node.attrs
          });
          setIsImageSettingsOpen(true);
          return false; // Vẫn cho phép selection mặc định của ProseMirror
        }
        return false;
      },
    },
  });

  useEffect(() => {
    const handleNativeClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('.prose') && target.closest('a')) {
        e.preventDefault();
      }
    };

    window.addEventListener('click', handleNativeClick, true); // true for capture phase
    
    return () => {
      window.removeEventListener('click', handleNativeClick, true);
    };
  }, []);
  useEffect(() => {
    if (editor && value) {
      const currentContent = JSON.stringify(editor.getJSON());
      const newContent = typeof value === 'string' ? value : JSON.stringify(value);

      if (currentContent !== newContent) {
        try {
          const parsed = typeof value === 'string' ? JSON.parse(value) : value;
          editor.commands.setContent(parsed, { emitUpdate: false });
        } catch (e) {
          editor.commands.setContent(value, { emitUpdate: false });
        }
      }
    } else if (editor && !value) {
      editor.commands.setContent('', { emitUpdate: false });
    }
  }, [value, editor]);

  if (!editor) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-[#D5D5D5] overflow-hidden bg-white focus-within:ring-2 focus-within:ring-[#4880FF] focus-within:border-transparent transition-all">
      {/* Toolbar */}
      <div className="bg-[#F9F9FB] px-4 py-2 border-b border-[#D5D5D5] flex flex-wrap items-center gap-1">
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          active={editor.isActive('bold')}
          icon={Bold}
        />
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          active={editor.isActive('italic')}
          icon={Italic}
        />
        <div className="w-px h-4 bg-gray-300 mx-1" />
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          active={editor.isActive('heading', { level: 1 })}
          icon={Heading1}
        />
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          active={editor.isActive('heading', { level: 2 })}
          icon={Heading2}
        />
        <div className="w-px h-4 bg-gray-300 mx-1" />
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          active={editor.isActive('bulletList')}
          icon={List}
        />
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          active={editor.isActive('orderedList')}
          icon={ListOrdered}
        />
        <div className="w-px h-4 bg-gray-300 mx-1" />
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          active={editor.isActive('blockquote')}
          icon={Quote}
        />
        <div className="w-px h-4 bg-gray-300 mx-1" />
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          active={editor.isActive({ textAlign: 'left' })}
          icon={AlignLeft}
        />
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          active={editor.isActive({ textAlign: 'center' })}
          icon={AlignCenter}
        />
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          active={editor.isActive({ textAlign: 'right' })}
          icon={AlignRight}
        />
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('justify').run()}
          active={editor.isActive({ textAlign: 'justify' })}
          icon={AlignJustify}
        />
        <div className="w-px h-4 bg-gray-300 mx-1" />
        <ToolbarButton
          onClick={() => {
            const previousUrl = editor.getAttributes('link').href;
            const url = window.prompt('URL liên kết:', previousUrl);

            if (url === null) {
              return;
            }

            const trimmedUrl = url.trim();
            if (trimmedUrl === '') {
              editor.chain().focus().extendMarkRange('link').unsetLink().run();
              return;
            }

            if (!/^(https?:\/\/|\/|mailto:|tel:)/i.test(trimmedUrl)) {
              toast.error('URL không hợp lệ (chỉ hỗ trợ http://, https://, /, mailto:, tel:)');
              return;
            }

            editor.chain().focus().extendMarkRange('link').setLink({ href: trimmedUrl }).run();
          }}
          active={editor.isActive('link')}
          icon={LinkIcon}
        />
        <div className="w-px h-4 bg-gray-300 mx-1" />
        <ToolbarButton
          onClick={() => setIsMediaModalOpen(true)}
          icon={ImageIcon}
        />
        <div className="ml-auto flex items-center gap-1">
          <ToolbarButton
            onClick={() => editor.chain().focus().undo().run()}
            icon={Undo}
            disabled={!editor.can().undo()}
          />
          <ToolbarButton
            onClick={() => editor.chain().focus().redo().run()}
            icon={Redo}
            disabled={!editor.can().redo()}
          />
          <span className="text-[10px] font-bold text-gray-400 uppercase ml-2 select-none">JSON Mode</span>
        </div>
      </div>

      {/* Editor Area */}
      <style>{`
        .prose img.ProseMirror-selectednode {
          outline: 3px solid #4880FF !important;
          outline-offset: 2px;
          box-shadow: 0 0 0 4px rgba(72, 128, 255, 0.2) !important;
          transition: all 0.2s ease;
        }
      `}</style>
      <EditorContent editor={editor} />

      <MediaManagerModal
        isOpen={isMediaModalOpen}
        onClose={() => setIsMediaModalOpen(false)}
        onSelect={(url) => {
          editor.chain().focus().setImage({ src: url }).run();
        }}
      />

      <ImageSettingsModal
        isOpen={isImageSettingsOpen}
        onClose={() => {
          setIsImageSettingsOpen(false);
          setSelectedImage(null);
        }}
        initialData={selectedImage?.attributes || null}
        onSave={(newAttrs) => {
          if (selectedImage && editor) {
            // Sử dụng setNodeMarkup để cập nhật thuộc tính của node
            editor.view.dispatch(
              editor.view.state.tr.setNodeMarkup(
                selectedImage.pos,
                undefined,
                {
                  ...selectedImage.attributes,
                  ...newAttrs
                }
              )
            );
          }
        }}
      />
    </div>
  );
}

function ToolbarButton({ onClick, active, icon: Icon, disabled }: { onClick: () => void, active?: boolean, icon: any, disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "p-1.5 rounded-lg transition-colors hover:bg-white hover:shadow-sm border border-transparent",
        active ? "bg-white shadow-sm border-gray-200 text-[#4880FF]" : "text-gray-500",
        disabled && "opacity-30 cursor-not-allowed"
      )}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
}
