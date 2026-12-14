"use client";

import React, { useState, useRef } from "react";
import { Upload, X, Loader2, Image as ImageIcon } from "lucide-react";
import { Button } from "./button";
import api from "@/lib/axios";
import { toast } from "sonner";
import { cn, getFullImageUrl, getErrorMessage } from "@/lib/utils";

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  className?: string;
  label?: string;
  endpoint?: string;
}

export function ImageUpload({
  value,
  onChange,
  className,
  label,
  endpoint = "/upload",
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File quá lớn (tối đa 5MB)");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setIsUploading(true);
      const { data } = await api.post(endpoint, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // Backend trả về /uploads/filename
      // Lưu vào DB chỉ phần path này theo yêu cầu của user
      const relativePath = data.url; 
      onChange(relativePath);
      toast.success("Upload ảnh thành công");
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Lỗi khi upload ảnh"));
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removeImage = () => {
    onChange("");
  };

  const displayUrl = getFullImageUrl(value);

  return (
    <div className={cn("space-y-2", className)}>
      {label && <label className="text-sm font-bold text-[#202224]">{label}</label>}
      
      <div 
        className={cn(
          "relative group border-2 border-dashed border-[#D5D5D5] rounded-2xl p-4 transition-all hover:border-[#4880FF] flex flex-col items-center justify-center min-h-[160px] bg-[#F9F9FB]",
          value && "border-solid border-[#4880FF] bg-white"
        )}
      >
        {value ? (
          <div className="relative w-full h-full flex items-center justify-center">
            <img 
              src={displayUrl} 
              alt="Uploaded" 
              className="max-h-[120px] object-contain rounded-xl shadow-sm"
            />
            <button
              type="button"
              onClick={removeImage}
              className="absolute -top-2 -right-2 bg-[#F93C65] text-white p-1 rounded-full shadow-lg hover:scale-110 transition-transform"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div 
            className="flex flex-col items-center gap-2 cursor-pointer w-full h-full justify-center"
            onClick={() => fileInputRef.current?.click()}
          >
            {isUploading ? (
              <Loader2 className="w-10 h-10 text-[#4880FF] animate-spin" />
            ) : (
              <div className="bg-[#4880FF0D] p-4 rounded-full group-hover:scale-110 transition-transform">
                <Upload className="w-8 h-8 text-[#4880FF]" />
              </div>
            )}
            <div className="text-center">
              <p className="text-sm font-bold text-[#202224]">
                {isUploading ? "Đang tải lên..." : "Tải ảnh lên hoặc kéo thả"}
              </p>
              <p className="text-xs text-gray-400 font-semibold mt-1">PNG, JPG, SVG tối đa 5MB</p>
            </div>
          </div>
        )}

        <input
          type="file"
          className="hidden"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
        />
      </div>
    </div>
  );
}
