"use client";

import * as React from "react";
import { PostForm } from "@/components/blog/post-form";
import { useRouter } from "next/navigation";

import { useCreatePost } from "@/hooks/use-posts";
import { useCategories } from "@/hooks/use-categories";
import { useTags } from "@/hooks/use-tags";
import { PermissionGuard } from "@/components/auth/permission-guard";

export default function NewPostPage() {
  const router = useRouter();
  const createMutation = useCreatePost();
  const { data: categoriesData, isLoading: isCatsLoading } = useCategories({});
  const { data: tagsData, isLoading: isTagsLoading } = useTags();

  const categories = categoriesData?.data || [];
  const tags = tagsData || [];

  const handleSubmit = async (data: any) => {
    try {
      await createMutation.mutateAsync(data);
      router.push("/blog");
    } catch (error) {
      console.error("Failed to create post:", error);
    }
  };

  if (isCatsLoading || isTagsLoading) {
    return <div className="text-center py-12">Đang tải dữ liệu...</div>;
  }

  return (
    <PermissionGuard permission="MANAGE_POSTS">
      <div className="max-w-7xl mx-auto">
        <PostForm
          categories={categories}
          tags={tags}
          onSubmit={handleSubmit}
        />
      </div>
    </PermissionGuard>
  );
}
