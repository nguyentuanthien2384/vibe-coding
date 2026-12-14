"use client";

import * as React from "react";
import { useState } from "react";
import { PostFilters } from "@/components/blog/post-filters";
import { PostTable } from "@/components/blog/post-table";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDebounce } from "@/hooks/use-debounce";

import { useAdminPosts, useDeletePost } from "@/hooks/use-posts";
import { useCategories } from "@/hooks/use-categories";
import { useTags } from "@/hooks/use-tags";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { useAuth } from "@/hooks/use-auth";

export default function BlogPage() {
  const router = useRouter();
  const { checkPermission } = useAuth();
  const canManage = checkPermission("MANAGE_POSTS");
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [tagId, setTagId] = useState("");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const { data: postsData, isLoading: isPostsLoading, error: postsError } = useAdminPosts({
    page,
    limit: 10,
    search: debouncedSearch,
    categoryId: categoryId ? Number(categoryId) : undefined,
    tagId: tagId ? Number(tagId) : undefined,
  });

  const { data: categoriesData } = useCategories({});
  const { data: tagsData } = useTags();
  const deleteMutation = useDeletePost();

  const categories = categoriesData?.data || [];
  const tags = tagsData || [];
  const posts = postsData?.data || [];

  const handleDelete = async (id: number) => {
    if (confirm("Bạn có chắc chắn muốn xóa bài viết này?")) {
      await deleteMutation.mutateAsync(id);
    }
  };

  if (isPostsLoading) {
    return <div className="text-center py-12">Đang tải dữ liệu...</div>;
  }

  if (postsError) {
    return <div className="text-center py-12 text-red-500">Có lỗi xảy ra khi tải dữ liệu bài viết.</div>;
  }

  return (
    <PermissionGuard permission="VIEW_POSTS">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-[#202224]">Quản lý Bài viết</h1>
            <p className="text-sm text-gray-500 mt-1">
              Xem, tạo mới và chỉnh sửa các bài viết trên blog.
            </p>
          </div>
          {canManage && (
            <Button onClick={() => router.push("/blog/new")} className="gap-2">
              <Plus className="w-5 h-5" />
              Viết bài mới
            </Button>
          )}
        </div>

        <PostFilters
          search={search}
          onSearchChange={setSearch}
          categoryId={categoryId}
          onCategoryChange={setCategoryId}
          tagId={tagId}
          onTagChange={setTagId}
          categories={categories}
          tags={tags}
        />

        <PostTable posts={posts} onDelete={handleDelete} />
      </div>
    </PermissionGuard>
  );
}
