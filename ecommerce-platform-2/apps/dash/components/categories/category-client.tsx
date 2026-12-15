"use client";

import React, { useState, useEffect } from "react";
import { 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  Filter,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Loader2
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
import { Modal } from "@/components/ui/modal";
import { ImageUpload } from "@/components/ui/image-upload";
import { 
  useCategories, 
  useCategoryTree, 
  useCreateCategory, 
  useUpdateCategory, 
  useDeleteCategory,
  Category
} from "@/hooks/use-categories";
import { useDebounce } from "@/hooks/use-debounce";
import { cn, getFullImageUrl, getErrorMessage } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";

interface CategoryTreeNode {
  id: number;
  name: string;
  children?: CategoryTreeNode[];
}

function flattenCategoryTree(
  nodes: CategoryTreeNode[] = [],
  excludeId?: number | null,
  depth: number = 0,
): Array<{ id: number; label: string }> {
  const result: Array<{ id: number; label: string }> = [];
  for (const node of nodes) {
    if (excludeId != null && node.id === excludeId) {
      continue; // Exclude category itself and its entire subtree to prevent cycles
    }
    const prefix = depth > 0 ? `${"— ".repeat(depth)}` : "";
    result.push({ id: node.id, label: `${prefix}${node.name}` });
    if (node.children && node.children.length > 0) {
      result.push(...flattenCategoryTree(node.children, excludeId, depth + 1));
    }
  }
  return result;
}

interface CategoryClientProps {
  initialCategories: any;
  initialTree: any[];
  searchParams: any;
}

export function CategoryClient({ initialCategories, initialTree, searchParams }: CategoryClientProps) {
  const router = useRouter();
  const rawSearchParams = useSearchParams();
  const { checkPermission } = useAuth();
  const canManage = checkPermission("MANAGE_CATEGORIES");

  const [page, setPage] = useState(Number(searchParams.page) || 1);
  const [searchQuery, setSearchQuery] = useState(searchParams.search || "");
  const debouncedSearch = useDebounce(searchQuery, 500);
  const [statusFilter, setStatusFilter] = useState(searchParams.isActive === "true" ? "ACTIVE" : searchParams.isActive === "false" ? "INACTIVE" : "all");

  // Update URL only when filters differ meaningfully from initial URL
  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (statusFilter !== "all") params.set("isActive", statusFilter === "ACTIVE" ? "true" : "false");
    if (page > 1) params.set("page", page.toString());

    const newQuery = params.toString();
    const currentQuery = rawSearchParams.toString();

    if (newQuery !== currentQuery) {
      router.push(newQuery ? `?${newQuery}` : "/categories", { scroll: false });
    }
  }, [debouncedSearch, statusFilter, page, router, rawSearchParams]);

  // Queries (Hydrated with initial data)
  const { data: categoryData, isLoading, isError, error } = useCategories({
    page,
    limit: 10,
    search: debouncedSearch,
    isActive: statusFilter === "all" ? undefined : statusFilter === "ACTIVE" ? "true" : "false"
  });

  const { data: categoryTree } = useCategoryTree();

  // Mutations
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");

  // Form
  const { register, handleSubmit, reset, watch, setValue } = useForm({
    defaultValues: {
      name: "",
      parentId: "",
      iconUrl: "",
      isActive: true
    }
  });

  const iconUrl = watch("iconUrl");

  const handleAdd = () => {
    setModalMode("add");
    setSelectedCategory(null);
    reset({
      name: "",
      parentId: "",
      iconUrl: "",
      isActive: true
    });
    setIsModalOpen(true);
  };

  const handleEdit = (category: Category) => {
    setModalMode("edit");
    setSelectedCategory(category);
    reset({
      name: category.name,
      parentId: category.parentId?.toString() || "",
      iconUrl: category.iconUrl || "",
      isActive: category.isActive
    });
    setIsModalOpen(true);
  };

  const handleDelete = (category: Category) => {
    setSelectedCategory(category);
    setIsDeleteOpen(true);
  };

  const onSave = (data: any) => {
    const payload = {
      ...data,
      parentId: data.parentId ? parseInt(data.parentId) : null,
      isActive: !!data.isActive
    };

    if (modalMode === "add") {
      createMutation.mutate(payload, {
        onSuccess: () => {
          setIsModalOpen(false);
          toast.success("Thêm chuyên mục thành công!");
        },
        onError: (err: unknown) => {
          toast.error(getErrorMessage(err, "Có lỗi xảy ra khi thêm chuyên mục"));
        }
      });
    } else if (selectedCategory) {
      updateMutation.mutate({ id: selectedCategory.id, payload }, {
        onSuccess: () => {
          setIsModalOpen(false);
          toast.success("Cập nhật chuyên mục thành công!");
        },
        onError: (err: unknown) => {
          toast.error(getErrorMessage(err, "Có lỗi xảy ra khi cập nhật"));
        }
      });
    }
  };

  const confirmDelete = () => {
    if (selectedCategory) {
      deleteMutation.mutate(selectedCategory.id, {
        onSuccess: () => {
          setIsDeleteOpen(false);
          toast.success("Xóa chuyên mục thành công!");
        },
        onError: (err: unknown) => {
          toast.error(getErrorMessage(err, "Không thể xóa chuyên mục"));
        }
      });
    }
  };

  const finalCategories = categoryData || initialCategories;
  const finalTree = categoryTree || initialTree;
  const parentOptions = flattenCategoryTree(finalTree as CategoryTreeNode[], selectedCategory?.id);

  const getImageUrl = (url?: string) => getFullImageUrl(url);

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#202224]">Chuyên mục sản phẩm</h1>
          <p className="text-xs md:text-sm text-gray-500 font-semibold mt-0.5">Quản lý các nhóm sản phẩm và phân loại thực đơn</p>
        </div>
        {canManage && (
          <Button className="w-full md:w-auto gap-2" onClick={handleAdd}>
            <Plus className="w-4 h-4" />
            Thêm chuyên mục
          </Button>
        )}
      </div>

      {/* Content Container */}
      <div className="bg-white rounded-2xl border border-[#F1F4F9] shadow-sm overflow-hidden min-h-[360px] flex flex-col">
        {/* Filter Bar */}
        <div className="p-4 border-b border-[#F1F4F9] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
            <Input 
              placeholder="Tìm kiếm chuyên mục..." 
              className="w-full md:w-72"
              icon={<Search className="w-4 h-4" />}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
            />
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
                <option value="ACTIVE">Hoạt động</option>
                <option value="INACTIVE">Ngưng hoạt động</option>
              </select>
            </div>
          </div>
          <p className="text-sm text-gray-400 font-bold tracking-wider">
            {finalCategories?.meta?.total || 0} kết quả
          </p>
        </div>

        {/* Table Content */}
        <div className="flex-1 overflow-x-auto relative">
          {isLoading && !initialCategories && (
            <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center">
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="w-8 h-8 text-[#4880FF] animate-spin" />
                <p className="text-sm font-bold text-gray-400">Đang tải dữ liệu...</p>
              </div>
            </div>
          )}

          {isError && !initialCategories && (
            <div className="p-20 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-[#F93C65]" />
              </div>
              <div>
                <p className="text-lg font-bold text-[#202224]">Không thể tải dữ liệu</p>
                <p className="text-sm text-gray-500 font-semibold mt-1">{(error as any)?.response?.data?.message || "Vui lòng kiểm tra kết nối và thử lại"}</p>
              </div>
              <Button variant="outline" onClick={() => window.location.reload()}>Thử lại</Button>
            </div>
          )}

          {!isLoading && !isError && finalCategories?.data?.length === 0 && (
            <div className="p-20 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center">
                <Search className="w-8 h-8 text-gray-300" />
              </div>
              <p className="text-lg font-bold text-gray-400">Không tìm thấy chuyên mục nào</p>
            </div>
          )}

          {finalCategories?.data?.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">Icon</TableHead>
                  <TableHead>Tên chuyên mục</TableHead>
                  <TableHead>Chuyên mục cha</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {finalCategories.data.map((cat: Category) => (
                  <TableRow key={cat.id} className="group">
                    <TableCell>
                      <div className="w-9 h-9 rounded-xl bg-[#F5F6FA] p-1.5 border border-[#E0E0E0] group-hover:scale-105 transition-transform duration-300 overflow-hidden flex items-center justify-center">
                        {cat.iconUrl ? (
                          <img src={getImageUrl(cat.iconUrl)} alt={cat.name} className="w-full h-full object-contain" />
                        ) : (
                          <div className="text-gray-300 font-bold text-[10px]">NO ICON</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm font-bold text-[#202224]">{cat.name}</p>
                        <p className="text-xs text-gray-400 font-semibold tracking-wide">/{cat.slug}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      {cat.parent?.name ? (
                        <Badge variant="neutral" className="bg-[#4880FF0D] text-[#4880FF]">
                          {cat.parent.name}
                        </Badge>
                      ) : (
                        <span className="text-gray-300 font-bold">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={cat.isActive ? "success" : "danger"}>
                        {cat.isActive ? "Hoạt động" : "Ngưng"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {canManage ? (
                        <div className="flex items-center justify-end gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="hover:text-[#4880FF] hover:bg-[#4880FF0D]"
                            onClick={() => handleEdit(cat)}
                          >
                            <Edit3 className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="hover:text-[#F93C65] hover:bg-[#F93C650D]"
                            onClick={() => handleDelete(cat)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <Badge variant="neutral" className="opacity-50">Chỉ xem</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>

        {/* Footer / Pagination */}
        {finalCategories?.meta && (
          <div className="px-4 py-3 bg-[#F9F9FB]/50 flex items-center justify-between border-t border-[#F1F4F9]">
            <p className="text-xs md:text-sm text-gray-400 font-bold tracking-wide">
              Hiển thị {finalCategories.data.length} trên {finalCategories.meta.total} chuyên mục
            </p>
            <div className="flex items-center gap-1.5">
              <Button 
                variant="outline" 
                size="icon" 
                className="rounded-xl w-8 h-8 disabled:opacity-30"
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <div className="flex items-center gap-1">
                {Array.from({ length: finalCategories.meta.totalPages }, (_, i) => i + 1).map((p) => (
                  <Button 
                    key={p}
                    variant={page === p ? "primary" : "ghost"} 
                    size="icon" 
                    className="rounded-xl w-8 h-8"
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </Button>
                ))}
              </div>
              <Button 
                variant="outline" 
                size="icon" 
                className="rounded-xl w-8 h-8 disabled:opacity-30"
                disabled={page >= finalCategories.meta.totalPages}
                onClick={() => setPage(p => p + 1)}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalMode === "add" ? "Thêm chuyên mục mới" : "Chỉnh sửa chuyên mục"}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Hủy</Button>
            <Button 
              disabled={createMutation.isPending || updateMutation.isPending}
              onClick={handleSubmit(onSave)}
            >
              {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {modalMode === "add" ? "Tạo chuyên mục" : "Lưu thay đổi"}
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">Tên chuyên mục</label>
            <Input 
              {...register("name", { required: true })} 
              placeholder="Nhập tên chuyên mục (VD: Pizza, Burger...)" 
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">Chuyên mục cha</label>
            <select 
              {...register("parentId")}
              className="flex h-11 w-full rounded-xl border border-[#D5D5D5] bg-white px-4 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#4880FF]"
            >
              <option value="">Không có</option>
              {parentOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <ImageUpload 
            label="Icon chuyên mục"
            value={iconUrl}
            onChange={(url) => setValue("iconUrl", url)}
          />
          <div className="flex items-center gap-2 pt-2">
            <input 
              type="checkbox" 
              id="isActive" 
              {...register("isActive")}
              className="w-5 h-5 accent-[#4880FF] rounded-lg cursor-pointer" 
            />
            <label htmlFor="isActive" className="text-sm font-bold text-[#202224] cursor-pointer">Kích hoạt chuyên mục</label>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Xác nhận xóa"
        className="max-w-md"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>Hủy</Button>
            <Button 
              variant="danger" 
              disabled={deleteMutation.isPending}
              onClick={confirmDelete}
            >
              {deleteMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Xác nhận xóa
            </Button>
          </>
        }
      >
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-[#F93C65]" />
          </div>
          <div>
            <p className="text-lg font-bold text-[#202224]">Bạn có chắc chắn muốn xóa?</p>
            <p className="text-sm text-gray-500 font-semibold mt-2">
              Hành động này sẽ xóa chuyên mục <span className="text-[#202224] font-bold">"{selectedCategory?.name}"</span> và không thể hoàn tác.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
