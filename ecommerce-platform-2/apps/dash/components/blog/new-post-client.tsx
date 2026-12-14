"use client";

import * as React from "react";
import { PostForm, PostFormSubmitData } from "@/components/blog/post-form";
import { useRouter } from "next/navigation";
import { useCreatePost } from "@/hooks/use-posts";
import { useCategories } from "@/hooks/use-categories";
import { useTags } from "@/hooks/use-tags";
import { PermissionGuard } from "@/components/auth/permission-guard";

function NewPostContent() {
  const router = useRouter();
  const createMutation = useCreatePost();
  const { data: categoriesData, isLoading: isCatsLoading } = useCategories({ limit: 100 });
  const { data: tagsData, isLoading: isTagsLoading } = useTags();

  const categories = categoriesData?.data || [];
  const tags = tagsData || [];

  const handleSubmit = async (data: PostFormSubmitData) => {
    try {
      await createMutation.mutateAsync(data);
      router.push("/blog");
    } catch {
      // Error toast is handled by useCreatePost onError
    }
  };

  if (isCatsLoading || isTagsLoading) {
    return <div className="text-center py-12">Đang tải dữ liệu...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto">
      <PostForm
        categories={categories}
        tags={tags}
        onSubmit={handleSubmit}
        isSubmitting={createMutation.isPending}
      />
    </div>
  );
}

export function NewPostClient() {
  return (
    <PermissionGuard permission="MANAGE_POSTS">
      <NewPostContent />
    </PermissionGuard>
  );
}

