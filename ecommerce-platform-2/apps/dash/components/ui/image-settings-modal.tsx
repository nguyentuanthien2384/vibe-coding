"use client";

import React, { useState, useEffect } from "react";
import { Modal } from "./modal";
import { Button } from "./button";
import { Input } from "./input";

interface ImageAttributes {
  src: string;
  alt?: string;
  title?: string;
  width?: string;
  height?: string;
  link?: string;
  alignment?: 'left' | 'center' | 'right';
}

interface ImageSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (attrs: Partial<ImageAttributes>) => void;
  initialData: ImageAttributes | null;
}

export function ImageSettingsModal({
  isOpen,
  onClose,
  onSave,
  initialData
}: ImageSettingsModalProps) {
  const [alt, setAlt] = useState("");
  const [title, setTitle] = useState("");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [link, setLink] = useState("");
  const [alignment, setAlignment] = useState<'left' | 'center' | 'right'>('center');

  useEffect(() => {
    if (initialData) {
      setAlt(initialData.alt || "");
      setTitle(initialData.title || "");
      setWidth(initialData.width || "");
      setHeight(initialData.height || "");
      setLink(initialData.link || "");
      setAlignment(initialData.alignment || 'center');
    }
  }, [initialData, isOpen]);

  const handleSave = () => {
    onSave({
      alt: alt || undefined,
      title: title || undefined,
      width: width || undefined,
      height: height || undefined,
      link: link || undefined,
      alignment: alignment
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Cấu hình hình ảnh"
      size="md"
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-bold text-[#202224]">Căn lề hình ảnh</label>
          <select
            value={alignment}
            onChange={(e) => setAlignment(e.target.value as any)}
            className="flex h-11 w-full rounded-xl border border-[#D5D5D5] bg-white px-4 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#4880FF] appearance-none"
          >
            <option value="left">Căn trái</option>
            <option value="center">Căn giữa</option>
            <option value="right">Căn phải</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-[#202224]">Đường dẫn ảnh (Alt)</label>
          <Input
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            placeholder="Mô tả ngắn gọn về hình ảnh"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-[#202224]">Tiêu đề (Title)</label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tiêu đề hiển thị khi di chuột qua"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">Chiều rộng (Width)</label>
            <Input
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              placeholder="VD: 300px, 50%, 100%"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">Chiều cao (Height)</label>
            <Input
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              placeholder="VD: 200px, auto"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-[#202224]">Liên kết khi click (Link)</label>
          <Input
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="VD: https://example.com"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#F1F4F9]">
          <Button type="button" variant="outline" onClick={onClose} className="rounded-xl">
            Hủy bỏ
          </Button>
          <Button type="button" onClick={handleSave} className="bg-[#4880FF] hover:bg-[#3b6fe0] rounded-xl">
            Lưu thay đổi
          </Button>
        </div>
      </div>
    </Modal>
  );
}
