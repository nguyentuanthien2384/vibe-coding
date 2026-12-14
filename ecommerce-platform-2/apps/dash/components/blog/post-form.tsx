"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { ImageUpload } from "@/components/ui/image-upload";
import { ArrowLeft, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCreateTag } from "@/hooks/use-tags";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";

interface Category {
  id: number;
  name: string;
}

interface Tag {
  id: number;
  name: string;
}

export interface PostFormSubmitData {
  title: string;
  slug: string;
  content: Record<string, unknown>;
  thumbnail?: string;
  categoryId?: number | null;
  tagIds: number[];
  isPublished: boolean;
}

export interface PostFormInitialData {
  title: string;
  slug: string;
  content: string;
  thumbnail?: string;
  categoryId?: number | null;
  tagIds: number[];
  isPublished: boolean;
}

interface PostFormProps {
  initialData?: PostFormInitialData;
  categories: Category[];
  tags: Tag[];
  onSubmit: (data: PostFormSubmitData) => void;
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
  const [isSlugManual, setIsSlugManual] = useState(Boolean(initialData?.slug));
  const [content, setContent] = useState(initialData?.content || "");
  const [thumbnail, setThumbnail] = useState(initialData?.thumbnail || "");
  const [categoryId, setCategoryId] = useState<number | null>(
    initialData?.categoryId ?? null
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

  useEffect(() => {
    setLocalTags(tags);
  }, [tags]);

  const handleAddTag = async (e: React.MouseEvent) => {
    e.preventDefault();
    const trimmedName = newTagName.trim();
    if (!trimmedName) return;

    const existingTag = localTags.find(
      (t) => t.name.toLowerCase() === trimmedName.toLowerCase()
    );

    if (existingTag) {
      if (!selectedTagIds.includes(existingTag.id)) {
        setSelectedTagIds((prev) => [...prev, existingTag.id]);
      }
      setNewTagName("");
      return;
    }

    const generatedTagSlug = trimmedName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[đĐ]/g, "d")
      .replace(/([^0-9a-z-\s])/g, "")
      .replace(/(\s+)/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (!generatedTagSlug) {
      toast.error("Tên thẻ không hợp lệ (cần chứa chữ cái hoặc số)");
      return;
    }

    try {
      const newTagObj = await createTagMutation.mutateAsync({
        name: trimmedName,
        slug: generatedTagSlug,
      });

      setLocalTags((prev) => [...prev, newTagObj]);
      setSelectedTagIds((prev) => [...prev, newTagObj.id]);
      setNewTagName("");
    } catch (error) {
      toast.error(getErrorMessage(error, "Không thể tạo thẻ mới"));
    }
  };

  // Auto-generate slug from title only when user has not manually edited slug
  useEffect(() => {
    if (!isSlugManual && title) {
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
    } else if (!isSlugManual && !title) {
      setSlug("");
    }
  }, [title, isSlugManual]);

  const handleTagToggle = (tagId: number) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !slug.trim()) {
      toast.error("Vui lòng nhập tiêu đề và slug cho bài viết");
      return;
    }
    if (!content.trim()) {
      toast.error("Vui lòng nhập nội dung bài viết");
      return;
    }

    let parsedContent: Record<string, unknown>;
    try {
      const parsed = JSON.parse(content);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        parsedContent = parsed as Record<string, unknown>;
      } else {
        throw new Error("Invalid JSON object");
      }
    } catch {
      parsedContent = {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: content }],
          },
        ],
      };
    }

    onSubmit({
      title: title.trim(),
      slug: slug.trim(),
      content: parsedContent,
      thumbnail: thumbnail.trim() || undefined,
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
                onChange={(e) => {
                  setIsSlugManual(true);
                  setSlug(e.target.value);
                }}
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
              value={categoryId ?? ""}
              onChange={(e) =>
                setCategoryId(
                  e.target.value ? Number(e.target.value) : null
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
            <ImageUpload
              label="Ảnh đại diện (Thumbnail)"
              value={thumbnail}
              onChange={(url) => setThumbnail(url)}
            />
          </div>
        </div>
      </div>
    </form>
  );
}
