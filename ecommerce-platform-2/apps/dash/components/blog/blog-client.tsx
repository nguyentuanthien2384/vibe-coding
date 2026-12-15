"use client";

import * as React from "react";
import { useState } from "react";
import { PostFilters } from "@/components/blog/post-filters";
import { PostTable } from "@/components/blog/post-table";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDebounce } from "@/hooks/use-debounce";
import { useAdminPosts, useDeletePost } from "@/hooks/use-posts";
import { useCategories } from "@/hooks/use-categories";
import { useTags } from "@/hooks/use-tags";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { useAuth } from "@/hooks/use-auth";

function BlogContent() {
  const router = useRouter();
  const { checkPermission } = useAuth();
  const canManage = checkPermission("MANAGE_POSTS");
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [tagId, setTagId] = useState("");
  const [isPublished, setIsPublished] = useState("all");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const { data: postsData, isLoading: isPostsLoading, error: postsError } = useAdminPosts({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
    categoryId: categoryId ? Number(categoryId) : undefined,
    tagId: tagId ? Number(tagId) : undefined,
    isPublished: isPublished === "all" ? undefined : isPublished === "true",
  });

  const { data: categoriesData } = useCategories({ limit: 100 });
  const { data: tagsData } = useTags();
  const deleteMutation = useDeletePost();

  const categories = categoriesData?.data || [];
  const tags = tagsData || [];
  const posts = postsData?.data || [];
  const meta = postsData?.meta || { total: 0, page: 1, limit: 10, totalPages: 1 };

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
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#202224]">Quản lý Bài viết</h1>
          <p className="text-xs md:text-sm text-gray-500 mt-0.5">
            Xem, tạo mới và chỉnh sửa các bài viết trên blog.
          </p>
        </div>
        {canManage && (
          <Button onClick={() => router.push("/blog/new")} className="gap-2">
            <Plus className="w-4 h-4" />
            Viết bài mới
          </Button>
        )}
      </div>

      <PostFilters
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        categoryId={categoryId}
        onCategoryChange={(val) => {
          setCategoryId(val);
          setPage(1);
        }}
        tagId={tagId}
        onTagChange={(val) => {
          setTagId(val);
          setPage(1);
        }}
        isPublished={isPublished}
        onIsPublishedChange={(val) => {
          setIsPublished(val);
          setPage(1);
        }}
        categories={categories}
        tags={tags}
      />

      <PostTable posts={posts} onDelete={handleDelete} />

      {meta.total > 0 && (
        <div className="bg-white px-4 py-3 rounded-2xl border border-[#D5D5D5] flex items-center justify-between">
          <p className="text-xs md:text-sm text-gray-500 font-semibold">
            Hiển thị {(page - 1) * 10 + 1}-{Math.min(page * 10, meta.total)} trên {meta.total} bài viết
          </p>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="icon"
              className="rounded-xl w-8 h-8"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            {Array.from({ length: Math.max(1, meta.totalPages) }, (_, i) => i + 1).map((p) => (
              <Button
                key={p}
                variant={p === page ? "primary" : "ghost"}
                size="icon"
                className="rounded-xl w-8 h-8"
                onClick={() => setPage(p)}
              >
                {p}
              </Button>
            ))}
            <Button
              variant="outline"
              size="icon"
              className="rounded-xl w-8 h-8"
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export function BlogClient() {
  return (
    <PermissionGuard permissions={["VIEW_POSTS", "MANAGE_POSTS"]}>
      <BlogContent />
    </PermissionGuard>
  );
}

