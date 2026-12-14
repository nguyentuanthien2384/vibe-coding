"use client";

import * as React from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, Eye } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { getFullImageUrl } from "@/lib/utils";

interface Post {
  id: number;
  title: string;
  slug: string;
  thumbnail?: string;
  isPublished: boolean;
  publishedAt?: string;
  category?: { name: string };
  author: { fullName: string };
  createdAt: string;
}

interface PostTableProps {
  posts: Post[];
  onDelete: (id: number) => void;
}

export function PostTable({ posts, onDelete }: PostTableProps) {
  const router = useRouter();
  const { checkPermission } = useAuth();
  const canManage = checkPermission("MANAGE_POSTS");
  const frontendUrl = process.env.NEXT_PUBLIC_FRONTEND_URL || "http://localhost:4000";

  return (
    <div className="bg-white rounded-2xl border border-[#D5D5D5] overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">Ảnh</TableHead>
            <TableHead>Tiêu đề</TableHead>
            <TableHead>Danh mục</TableHead>
            <TableHead>Tác giả</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead>Ngày tạo</TableHead>
            <TableHead className="text-right">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {posts.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                Không tìm thấy bài viết nào.
              </TableCell>
            </TableRow>
          ) : (
            posts.map((post) => (
              <TableRow key={post.id}>
                <TableCell>
                  <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-100 border border-[#D5D5D5]">
                    {post.thumbnail ? (
                      <Image
                        src={getFullImageUrl(post.thumbnail)}
                        alt={post.title}
                        fill
                        className="object-cover"
                        sizes="48px"
                        unoptimized
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                        No Img
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell className="max-w-xs truncate font-bold">
                  {post.title}
                </TableCell>
                <TableCell>
                  {post.category ? (
                    <Badge variant="info">{post.category.name}</Badge>
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </TableCell>
                <TableCell>{post.author.fullName}</TableCell>
                <TableCell>
                  {post.isPublished ? (
                    <Badge variant="success">Đã xuất bản</Badge>
                  ) : (
                    <Badge variant="warning">Bản nháp</Badge>
                  )}
                </TableCell>
                <TableCell>
                  {new Date(post.createdAt).toLocaleDateString("vi-VN")}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(`${frontendUrl}/blog/${post.slug}`, "_blank")}
                      className="p-2 h-8 w-8"
                      title="Xem trên Website"
                    >
                      <Eye className="w-4 h-4 text-gray-600" />
                    </Button>

                    {canManage && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => router.push(`/blog/${post.id}`)}
                          className="p-2 h-8 w-8"
                          title="Sửa bài viết"
                        >
                          <Edit className="w-4 h-4 text-gray-600" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onDelete(post.id)}
                          className="p-2 h-8 w-8 hover:bg-red-50 border-red-200"
                          title="Xóa bài viết"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
