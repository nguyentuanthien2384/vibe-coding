import { Metadata } from "next";
import { NewPostClient } from "@/components/blog/new-post-client";

export const metadata: Metadata = {
  title: "Viết bài mới | TechBite Dashboard",
  description: "Tạo bài viết mới trên hệ thống blog",
};

export default function NewPostPage() {
  return <NewPostClient />;
}
