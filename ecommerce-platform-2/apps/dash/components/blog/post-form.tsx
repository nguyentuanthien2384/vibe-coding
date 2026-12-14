"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { ArrowLeft, Save, Upload, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCreateTag } from "@/hooks/use-tags";

interface Category {
  id: number;
  name: string;
}

interface Tag {
  id: number;
  name: string;
}

interface PostFormData {
  title: string;
  slug: string;
  content: string;
  thumbnail?: string;
  categoryId?: number;
  tagIds: number[];
  isPublished: boolean;
}

interface PostFormProps {
  initialData?: PostFormData;
  categories: Category[];
  tags: Tag[];
  onSubmit: (data: PostFormData) => void;
  isSubmitting?: boolean;
}

export function PostForm({
  initialData,
  categories,
  tags,
  onSubmit,
  isSubmitting = false,
}: PostFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [content, setContent] = useState(initialData?.content || "");
  const [thumbnail, setThumbnail] = useState(initialData?.thumbnail || "");
  const [categoryId, setCategoryId] = useState<number | undefined>(
    initialData?.categoryId
  );
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>(
    initialData?.tagIds || []
  );
  const [isPublished, setIsPublished] = useState(
    initialData?.isPublished || false
  );
  const [localTags, setLocalTags] = useState<Tag[]>(tags);
  const [newTagName, setNewTagName] = useState("");
  const createTagMutation = useCreateTag();

  const handleAddTag = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!newTagName.trim()) return;

    const existingTag = localTags.find(
      (t) => t.name.toLowerCase() === newTagName.trim().toLowerCase()
    );

    if (existingTag) {
      if (!selectedTagIds.includes(existingTag.id)) {
        setSelectedTagIds((prev) => [...prev, existingTag.id]);
      }
    } else {
      try {
        const slug = newTagName.trim()
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[đĐ]/g, "d")
          .replace(/([^0-9a-z-\s])/g, "")
          .replace(/(\s+)/g, "-")
          .replace(/-+/g, "-")
          .replace(/^-+|-+$/g, "");

        const newTagObj = await createTagMutation.mutateAsync({
          name: newTagName.trim(),
          slug,
        });

        setLocalTags((prev) => [...prev, newTagObj]);
        setSelectedTagIds((prev) => [...prev, newTagObj.id]);
      } catch (error) {
        console.error("Failed to create tag:", error);
      }
    }
    setNewTagName("");
  };

  // Auto-generate slug from title
  useEffect(() => {
    if (!initialData?.slug && title) {
      const generatedSlug = title
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[đĐ]/g, "d")
        .replace(/([^0-9a-z-\s])/g, "")
        .replace(/(\s+)/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-+|-+$/g, "");
      setSlug(generatedSlug);
    }
  }, [title, initialData]);

  const handleTagToggle = (tagId: number) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId]
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnail(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      title,
      slug,
      content,
      thumbnail,
      categoryId,
      tagIds: selectedTagIds,
      isPublished,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[#D5D5D5] pb-6">
        <div className="flex items-center gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            className="p-2 h-10 w-10 rounded-full"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-[#202224]">
              {initialData ? "Chỉnh sửa bài viết" : "Tạo bài viết mới"}
            </h1>
          </div>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            className="flex-1 md:flex-none"
          >
            Hủy
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 md:flex-none gap-2"
          >
            <Save className="w-5 h-5" />
            {isSubmitting ? "Đang lưu..." : "Lưu bài viết"}
          </Button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main Content */}
        <div className="flex-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-[#D5D5D5] space-y-4">
            <div>
              <label className="block text-sm font-bold text-[#202224] mb-2">
                Tiêu đề bài viết
              </label>
              <Input
                placeholder="Nhập tiêu đề..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-[#202224] mb-2">
                Slug (Đường dẫn)
              </label>
              <Input
                placeholder="auto-generated-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-[#202224] mb-2">
                Nội dung
              </label>
              <RichTextEditor
                value={content}
                onChange={setContent}
                placeholder="Bắt đầu viết nội dung ở đây..."
              />
            </div>
          </div>
        </div>

        {/* Sidebar Settings */}
        <div className="w-full lg:w-80 space-y-6">
          {/* Publish Status */}
          <div className="bg-white p-6 rounded-2xl border border-[#D5D5D5]">
            <h3 className="text-base font-bold text-[#202224] mb-4">
              Cài đặt xuất bản
            </h3>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#202224]">
                Trạng thái:{" "}
                {isPublished ? (
                  <span className="text-[#00B69B]">Công khai</span>
                ) : (
                  <span className="text-[#FEC53D]">Bản nháp</span>
                )}
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4880FF]"></div>
              </label>
            </div>
          </div>

          {/* Category */}
          <div className="bg-white p-6 rounded-2xl border border-[#D5D5D5]">
            <Select
              label="Danh mục"
              value={categoryId || ""}
              onChange={(e) =>
                setCategoryId(
                  e.target.value ? Number(e.target.value) : undefined
                )
              }
            >
              <option value="">Chọn danh mục</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </Select>
          </div>

          {/* Tags */}
          <div className="bg-white p-6 rounded-2xl border border-[#D5D5D5]">
            <label className="block text-sm font-bold text-[#202224] mb-2">
              Thẻ (Tags)
            </label>
            <div className="flex flex-wrap gap-2 mt-2 mb-4">
              {localTags.map((tag) => {
                const isSelected = selectedTagIds.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => handleTagToggle(tag.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                      isSelected
                        ? "bg-[#4880FF] text-white"
                        : "bg-[#F1F4F9] text-[#202224] hover:bg-[#E2E7F0]"
                    }`}
                  >
                    {tag.name}
                  </button>
                );
              })}
            </div>
            
            <div className="flex gap-2">
              <Input
                placeholder="Thêm tag mới..."
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                className="h-9 text-xs"
              />
              <Button
                type="button"
                onClick={handleAddTag}
                className="h-9 px-3 text-xs"
              >
                Thêm
              </Button>
            </div>
          </div>

          {/* Thumbnail */}
          <div className="bg-white p-6 rounded-2xl border border-[#D5D5D5]">
            <label className="block text-sm font-bold text-[#202224] mb-2">
              Ảnh đại diện (Thumbnail)
            </label>
            {thumbnail ? (
              <div className="relative rounded-xl overflow-hidden border border-[#D5D5D5]">
                <img
                  src={thumbnail}
                  alt="Thumbnail"
                  className="w-full h-40 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setThumbnail("")}
                  className="absolute top-2 right-2 bg-[#F93C65] text-white p-1 rounded-full shadow-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-[#D5D5D5] rounded-xl p-4 flex flex-col items-center justify-center bg-[#F9F9FB] hover:border-[#4880FF] transition-colors cursor-pointer relative">
                <Upload className="w-8 h-8 text-gray-400 mb-2" />
                <span className="text-xs font-bold text-gray-500">
                  Tải ảnh lên
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
