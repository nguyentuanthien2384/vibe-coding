"use client";

import React, { useRef, useState } from "react";
import { Upload, X, Loader2, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import api from "@/lib/axios";
import { toast } from "sonner";
import { cn, getFullImageUrl } from "@/lib/utils";

interface GalleryManagerProps {
  value: string[];
  onChange: (urls: string[]) => void;
}

export function GalleryManager({ value = [], onChange }: GalleryManagerProps) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const uploadedUrls: string[] = [];
    setIsUploading(true);

    for (const file of files) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`File ${file.name} quá lớn (tối đa 5MB)`);
        continue;
      }

      const formData = new FormData();
      formData.append("file", file);

      try {
        const { data } = await api.post("/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        uploadedUrls.push(data.url);
      } catch (error: any) {
        toast.error(`Lỗi khi upload file ${file.name}`);
      }
    }

    if (uploadedUrls.length > 0) {
      onChange([...value, ...uploadedUrls]);
      toast.success(`Đã tải lên ${uploadedUrls.length} ảnh`);
    }

    setIsUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeImage = (index: number) => {
    const newValue = [...value];
    newValue.splice(index, 1);
    onChange(newValue);
  };

  const moveImage = (index: number, direction: "left" | "right") => {
    const newValue = [...value];
    const newIndex = direction === "left" ? index - 1 : index + 1;
    
    if (newIndex < 0 || newIndex >= value.length) return;
    
    [newValue[index], newValue[newIndex]] = [newValue[newIndex], newValue[index]];
    onChange(newValue);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {value.map((url, index) => (
          <div 
            key={index} 
            className="group relative aspect-square rounded-[24px] border border-[#E0E0E0] bg-white overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
          >
            <img 
              src={getFullImageUrl(url)} 
              alt={`Gallery ${index}`} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            
            {/* Delete Button - Nhỏ gọn ở góc, hiện rõ hơn khi hover */}
            <button
              type="button"
              onClick={() => removeImage(index)}
              className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-[#F93C65] text-white rounded-lg backdrop-blur-sm transition-all z-10 opacity-0 group-hover:opacity-100"
              title="Xóa ảnh"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            {/* Reorder Controls - Hiện lên khi hover hoặc luôn hiện một phần */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-4 flex items-center justify-center gap-3 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
              <button
                type="button"
                onClick={() => moveImage(index, "left")}
                disabled={index === 0}
                className="p-2.5 bg-white rounded-xl text-gray-700 hover:text-[#4880FF] shadow-lg disabled:opacity-30 transition-colors"
                title="Chuyển sang trái"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              
              <div className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-lg text-white text-xs font-bold">
                #{index + 1}
              </div>

              <button
                type="button"
                onClick={() => moveImage(index, "right")}
                disabled={index === value.length - 1}
                className="p-2.5 bg-white rounded-xl text-gray-700 hover:text-[#4880FF] shadow-lg disabled:opacity-30 transition-colors"
                title="Chuyển sang phải"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            
            {/* Index badge */}
            <div className="absolute bottom-2 left-2 px-1.5 py-0.5 bg-white/90 rounded text-[10px] font-bold text-gray-600 shadow-sm">
              #{index + 1}
            </div>
          </div>
        ))}
        
      </div>

      {/* Upload Button - Di chuyển xuống hàng dưới và làm full width */}
      <div 
        onClick={() => !isUploading && fileInputRef.current?.click()}
        className={cn(
          "w-full rounded-2xl border-2 border-dashed border-[#D5D5D5] flex flex-col items-center justify-center py-8 bg-[#F9F9FB] hover:border-[#4880FF] hover:bg-white hover:shadow-sm transition-all cursor-pointer group",
          isUploading && "cursor-not-allowed opacity-70"
        )}
      >
        {isUploading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 text-[#4880FF] animate-spin" />
            <p className="text-sm font-bold text-gray-500">Đang tải ảnh lên...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="p-3 bg-white rounded-full shadow-sm border border-[#E0E0E0] group-hover:scale-110 transition-transform">
              <Plus className="w-6 h-6 text-[#4880FF]" />
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-[#202224]">Thêm ảnh vào bộ sưu tập</p>
              <p className="text-xs text-gray-400 font-semibold mt-1">Dung lượng tối đa 5MB mỗi file. Hỗ trợ chọn nhiều ảnh.</p>
            </div>
          </div>
        )}
      </div>

      <input
        type="file"
        multiple
        className="hidden"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
      />
      
      {value.length === 0 && !isUploading && (
        <p className="text-xs text-gray-400 font-semibold italic">Chưa có ảnh nào trong bộ sưu tập.</p>
      )}
    </div>
  );
}
