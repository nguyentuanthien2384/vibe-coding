import { Metadata } from "next";
import { BlogClient } from "@/components/blog/blog-client";

export const metadata: Metadata = {
  title: "Quản lý Bài viết | TechBite Dashboard",
  description: "Xem, tạo mới và chỉnh sửa các bài viết trên blog",
};

export default function BlogPage() {
  return <BlogClient />;
}
