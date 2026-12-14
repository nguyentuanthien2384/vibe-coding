"use client";

import * as React from "react";
import { PostForm, PostFormSubmitData } from "@/components/blog/post-form";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAdminPost, useUpdatePost } from "@/hooks/use-posts";
import { useCategories } from "@/hooks/use-categories";
import { useTags } from "@/hooks/use-tags";
import { PermissionGuard } from "@/components/auth/permission-guard";

interface EditPostContentProps {
  postId: number;
}

function EditPostContent({ postId }: EditPostContentProps) {
  const router = useRouter();
  const { data: post, isLoading: isPostLoading, error: postError } = useAdminPost(postId);
  const { data: categoriesData, isLoading: isCatsLoading } = useCategories({ limit: 100 });
  const { data: tagsData, isLoading: isTagsLoading } = useTags();
  const updateMutation = useUpdatePost(postId);

  const categories = categoriesData?.data || [];
  const tags = tagsData || [];

  const handleSubmit = async (data: PostFormSubmitData) => {
    try {
      await updateMutation.mutateAsync(data as unknown as Record<string, unknown>);
      router.push("/blog");
    } catch {
      // Error toast is handled by useUpdatePost onError
    }
  };

  if (isPostLoading || isCatsLoading || isTagsLoading) {
    return <div className="text-center py-12">Đang tải dữ liệu...</div>;
  }

  if (postError || !post) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-bold text-[#202224]">
          Không tìm thấy bài viết
        </h2>
        <Button onClick={() => router.push("/blog")} className="mt-4">
          Quay lại danh sách
        </Button>
      </div>
    );
  }

  const initialData = {
    title: post.title,
    slug: post.slug,
    content: typeof post.content === "string" ? post.content : JSON.stringify(post.content),
    thumbnail: post.thumbnail,
    categoryId: post.categoryId ?? null,
    tagIds: post.tags?.map((pt: { tag: { id: number } }) => pt.tag.id) || [],
    isPublished: post.isPublished,
  };

  return (
    <div className="max-w-7xl mx-auto">
      <PostForm
        initialData={initialData}
        categories={categories}
        tags={tags}
        onSubmit={handleSubmit}
        isSubmitting={updateMutation.isPending}
      />
    </div>
  );
}

export function EditPostClient({ postId }: EditPostContentProps) {
  return (
    <PermissionGuard permission="MANAGE_POSTS">
      <EditPostContent postId={postId} />
    </PermissionGuard>
  );
}

