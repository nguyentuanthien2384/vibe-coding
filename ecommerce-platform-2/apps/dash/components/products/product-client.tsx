"use client";

import React, { useState } from "react";
import { 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  Filter,
  ChevronLeft,
  ChevronRight,
  Package,
  MoreHorizontal
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableHeader, 
  TableBody, 
  TableHead, 
  TableRow, 
  TableCell 
} from "@/components/ui/table";
import Link from "next/link";
import Image from "next/image";

import { cn, getFullImageUrl } from "@/lib/utils";

import { useProducts, useDeleteProduct, Product } from "@/hooks/use-products";
import { useCategories } from "@/hooks/use-categories";
import { useDebounce } from "@/hooks/use-debounce";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

export function ProductClient() {
  const { checkPermission } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 500);
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [page, setPage] = useState(1);

  const { data: productsData, isLoading, isError } = useProducts({
    page,
    limit: 10,
    search: debouncedSearch,
    isActive: statusFilter === "all" ? undefined : statusFilter === "active",
    categoryId: categoryFilter === "all" ? undefined : parseInt(categoryFilter),
  });

  const { data: categoriesData } = useCategories({ limit: 100 });
  const deleteMutation = useDeleteProduct();

  const handleDelete = async (id: number) => {
    if (confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) {
      deleteMutation.mutate(id);
    }
  };

  const products = productsData?.data || [];
  const meta = productsData?.meta || { total: 0, totalPages: 0 };
  const categories = categoriesData?.data || [];

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#202224]">Quản lý sản phẩm</h1>
          <p className="text-xs md:text-sm text-gray-500 font-semibold mt-0.5">Danh sách sản phẩm đang kinh doanh trên hệ thống</p>
        </div>
        {checkPermission('MANAGE_PRODUCTS') && (
          <Link href="/products/new">
            <Button className="w-full md:w-auto gap-2">
              <Plus className="w-4 h-4" />
              Thêm sản phẩm mới
            </Button>
          </Link>
        )}
      </div>

      {/* Content Container */}
      <div className="bg-white rounded-2xl border border-[#F1F4F9] shadow-sm overflow-hidden flex flex-col">
        {/* Filter Bar */}
        <div className="p-4 border-b border-[#F1F4F9] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
            <div className="relative w-full md:w-72 group">
              <Input 
                placeholder="Tìm kiếm sản phẩm..." 
                className="w-full pl-9"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-[#4880FF] transition-colors" />
            </div>
            <div className="relative w-full md:w-44 group">
              <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-[#4880FF] transition-colors" />
              <select 
                className="flex h-10 w-full rounded-xl border border-[#D5D5D5] bg-white pl-10 pr-4 py-2 text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-[#4880FF] focus:border-transparent appearance-none"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="active">Đang bán</option>
                <option value="inactive">Ngừng bán</option>
              </select>
            </div>
            <div className="relative w-full md:w-44 group">
              <Package className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-[#4880FF] transition-colors" />
              <select 
                className="flex h-10 w-full rounded-xl border border-[#D5D5D5] bg-white pl-10 pr-4 py-2 text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-[#4880FF] focus:border-transparent appearance-none"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">Tất cả chuyên mục</option>
                {categories.map((cat: any) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>

          <p className="text-sm text-gray-400 font-bold tracking-wider">
            {meta.total} sản phẩm
          </p>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto min-h-[400px] relative">
          {isLoading && (
            <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 border-4 border-[#4880FF] border-t-transparent rounded-full animate-spin"></div>
                <p className="text-sm font-bold text-[#4880FF]">Đang tải dữ liệu...</p>
              </div>
            </div>
          )}

          {isError && (
            <div className="p-20 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-[#F93C650D] text-[#F93C65] rounded-full flex items-center justify-center mb-4">
                <Filter className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-[#202224]">Có lỗi xảy ra</h3>
              <p className="text-gray-400 font-semibold mt-1">Không thể tải danh sách sản phẩm. Vui lòng thử lại sau.</p>
              <Button 
                variant="outline" 
                className="mt-6"
                onClick={() => window.location.reload()}
              >
                Tải lại trang
              </Button>
            </div>
          )}

          {!isLoading && !isError && products.length === 0 && (
            <div className="p-20 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-[#4880FF0D] text-[#4880FF] rounded-full flex items-center justify-center mb-4">
                <Package className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-[#202224]">Không tìm thấy sản phẩm</h3>
              <p className="text-gray-400 font-semibold mt-1">Thử thay đổi bộ lọc hoặc thêm sản phẩm mới.</p>
            </div>
          )}

          {!isError && products.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">Ảnh</TableHead>
                  <TableHead>Tên sản phẩm</TableHead>
                  <TableHead>Chuyên mục</TableHead>
                  <TableHead>Giá</TableHead>
                  <TableHead>Kho</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product: Product) => (
                  <TableRow key={product.id} className="group hover:bg-[#F9FAFB]/50">
                    <TableCell>
                      <div className="w-10 h-10 rounded-xl bg-[#F5F6FA] p-1 border border-[#E0E0E0] overflow-hidden group-hover:scale-105 transition-transform duration-300">
                        <div className="relative w-full h-full">
                          <Image 
                            src={getFullImageUrl(product.imageUrl)} 
                            alt={product.name} 
                            fill
                            className="object-contain"
                            unoptimized
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="max-w-[250px]">
                        <p className="text-sm font-bold text-[#202224] truncate">{product.name}</p>
                        <p className="text-xs text-gray-400 font-semibold tracking-wide truncate">/{product.slug}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="neutral" className="bg-[#4880FF0D] text-[#4880FF]">
                        {product.category?.name || "N/A"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        {product.salePrice ? (
                          <>
                            <span className="text-[15px] font-extrabold text-[#4880FF]">{Number(product.salePrice).toLocaleString("vi-VN")}đ</span>
                            <span className="text-xs text-gray-400 line-through font-bold">{Number(product.price).toLocaleString("vi-VN")}đ</span>
                          </>
                        ) : (
                          <span className="text-[15px] font-extrabold text-[#202224]">{Number(product.price).toLocaleString("vi-VN")}đ</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={cn(
                        "font-extrabold text-sm",
                        product.stock < 10 ? "text-[#F93C65]" : "text-[#202224]"
                      )}>
                        {product.stock}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={product.isActive ? "success" : "danger"}>
                        {product.isActive ? "Đang bán" : "Ngừng bán"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {checkPermission('MANAGE_PRODUCTS') ? (
                          <>
                            <Link href={`/products/${product.id}/edit`}>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="hover:text-[#4880FF] hover:bg-[#4880FF0D] rounded-xl"
                              >
                                <Edit3 className="w-4 h-4" />
                              </Button>
                            </Link>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="hover:text-[#F93C65] hover:bg-[#F93C650D] rounded-xl"
                              onClick={() => handleDelete(product.id)}
                              disabled={deleteMutation.isPending}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </>
                        ) : (
                          <Badge variant="neutral" className="opacity-50">Chỉ xem</Badge>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>

        {/* Pagination */}
        {products.length > 0 && (
          <div className="px-4 py-3 bg-[#F9F9FB]/30 border-t border-[#F1F4F9] flex items-center justify-between">
            <p className="text-xs md:text-sm text-gray-400 font-bold tracking-wide">
              Hiển thị {(page - 1) * 10 + 1}-{Math.min(page * 10, meta.total)} của {meta.total} sản phẩm
            </p>
            <div className="flex items-center gap-1.5">
              <Button 
                variant="outline" 
                size="icon" 
                className="rounded-xl w-8 h-8"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              
              {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((p) => (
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
                onClick={() => setPage(p => Math.min(meta.totalPages, p + 1))}
                disabled={page === meta.totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


