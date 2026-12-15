"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Search } from "lucide-react";

interface Category {
  id: number;
  name: string;
}

interface Tag {
  id: number;
  name: string;
}

interface PostFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  categoryId: string;
  onCategoryChange: (value: string) => void;
  tagId: string;
  onTagChange: (value: string) => void;
  isPublished: string;
  onIsPublishedChange: (value: string) => void;
  categories: Category[];
  tags: Tag[];
}

export function PostFilters({
  search,
  onSearchChange,
  categoryId,
  onCategoryChange,
  tagId,
  onTagChange,
  isPublished,
  onIsPublishedChange,
  categories,
  tags,
}: PostFiltersProps) {
  return (
    <div className="flex flex-col md:flex-row gap-3 items-end bg-white p-4 rounded-2xl border border-[#D5D5D5]">
      <div className="flex-1 w-full">
        <label className="block text-xs font-bold text-[#202224] mb-1.5">
          Tìm kiếm
        </label>
        <Input
          placeholder="Tìm kiếm bài viết..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          icon={<Search className="w-5 h-5" />}
        />
      </div>

      <div className="w-full md:w-52">
        <Select
          label="Trạng thái"
          value={isPublished}
          onChange={(e) => onIsPublishedChange(e.target.value)}
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="true">Đã xuất bản</option>
          <option value="false">Bản nháp</option>
        </Select>
      </div>

      <div className="w-full md:w-56">
        <Select
          label="Danh mục"
          value={categoryId}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="w-full md:w-56">
        <Select
          label="Thẻ (Tags)"
          value={tagId}
          onChange={(e) => onTagChange(e.target.value)}
        >
          <option value="">Tất cả thẻ</option>
          {tags.map((tag) => (
            <option key={tag.id} value={tag.id}>
              {tag.name}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
