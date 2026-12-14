"use client";

import React, { useState, useEffect, useRef } from "react";
import { Loader2, Upload, Search, CheckCircle2, Image as ImageIcon, Trash2 } from "lucide-react";
import { Modal } from "./modal";
import { Button } from "./button";
import { Input } from "./input";
import api from "@/lib/axios";
import { toast } from "sonner";
import { cn, getFullImageUrl } from "@/lib/utils";

interface MediaFile {
  filename: string;
  url: string;
  createdAt: string;
}

interface MediaManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
}

export function MediaManagerModal({ isOpen, onClose, onSelect }: MediaManagerModalProps) {
  const [media, setMedia] = useState<MediaFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [search, setSearch] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchMedia = async () => {
    try {
      setIsLoading(true);
      const { data } = await api.get("/upload");
      setMedia(data);
    } catch (error) {
      toast.error("Không thể tải danh sách media");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchMedia();
    }
  }, [isOpen]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File quá lớn (tối đa 5MB)");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setIsUploading(true);
      const { data } = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Tải lên thành công");
      // Fetch media again to see the new file
      fetchMedia();
    } catch (error) {
      toast.error("Lỗi khi tải ảnh lên");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };
  const handleDelete = async (e: React.MouseEvent, filename: string) => {
    e.stopPropagation();
    if (!confirm("Bạn có chắc chắn muốn xóa hình ảnh này không? Thao tác này không thể hoàn tác.")) return;

    try {
      await api.delete(`/upload/${encodeURIComponent(filename)}`);
      toast.success("Đã xóa media thành công");
      fetchMedia();
    } catch (error) {
      toast.error("Lỗi khi xóa file media");
    }
  };
  const filteredMedia = media.filter(m => 
    m.filename.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Quản lý Media"
      size="lg"
      className="max-h-[85vh]"
    >
      <div className="flex flex-col h-full space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input 
              placeholder="Tìm kiếm media..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-[#F9F9FB] border-transparent"
            />
          </div>
          <input
            type="file"
            className="hidden"
            ref={fileInputRef}
            onChange={handleUpload}
            accept="image/*"
          />
          <Button 
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="bg-[#4880FF] hover:bg-[#3b6fe0] gap-2 whitespace-nowrap rounded-xl"
          >
            {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            Tải ảnh lên
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto min-h-[400px] border border-[#F1F4F9] rounded-2xl p-4 bg-[#F9F9FB]">
          {isLoading ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
              <Loader2 className="w-8 h-8 animate-spin mb-2 text-[#4880FF]" />
              <p>Đang tải media...</p>
            </div>
          ) : filteredMedia.length === 0 ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
              <ImageIcon className="w-12 h-12 mb-3 text-gray-300" />
              <p>Không có media nào</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
              {filteredMedia.map((item, index) => (
                <div 
                  key={index}
                  className="group relative aspect-square rounded-xl border border-gray-200 bg-white overflow-hidden cursor-pointer hover:border-[#4880FF] transition-all hover:shadow-md"
                  onClick={() => {
                    onSelect(item.url);
                    onClose();
                  }}
                >
                  <img 
                    src={getFullImageUrl(item.url)} 
                    alt={item.filename}
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Nút Xóa */}
                  <button
                    type="button"
                    onClick={(e) => handleDelete(e, item.filename)}
                    className="absolute top-2 right-2 p-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg shadow-sm opacity-0 group-hover:opacity-100 transition-opacity z-10"
                    title="Xóa ảnh"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Button type="button" size="sm" className="bg-white text-black hover:bg-gray-100 rounded-lg">
                      Chọn ảnh
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
