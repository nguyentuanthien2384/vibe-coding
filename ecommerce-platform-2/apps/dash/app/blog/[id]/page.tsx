import { Metadata } from "next";
import { EditPostClient } from "@/components/blog/edit-post-client";

export const metadata: Metadata = {
  title: "Chỉnh sửa bài viết | TechBite Dashboard",
  description: "Chỉnh sửa nội dung bài viết blog",
};

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  return <EditPostClient postId={Number(resolvedParams.id)} />;
}
