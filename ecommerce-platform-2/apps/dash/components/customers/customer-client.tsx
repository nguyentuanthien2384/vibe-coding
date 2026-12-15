"use client";

import React, { useState } from "react";
import {
  Search,
  UserPlus,
  ChevronLeft,
  ChevronRight,
  Eye,
  Mail,
  Phone,
  MoreHorizontal,
  ArrowRight,
  Filter,
  User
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
import { cn } from "@/lib/utils";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";
import { CustomerForm } from "./customer-form";

import { useCustomers, useCreateCustomer, useUpdateCustomer, Customer } from "@/hooks/use-customers";
import { useDebounce } from "@/hooks/use-debounce";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2 } from "lucide-react";

export function CustomerClient() {
  const { checkPermission } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 500);
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 10;

  // Fetch Data
  const { data, isLoading, isError } = useCustomers({
    page,
    limit,
    search: debouncedSearch,
    role: roleFilter === "all" ? undefined : roleFilter,
    status: statusFilter === "all" ? undefined : statusFilter.toLowerCase(),
  });

  const createMutation = useCreateCustomer();
  const updateMutation = useUpdateCustomer();

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any>(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    status: "ACTIVE",
    role: "CUSTOMER",
    internalNotes: ""
  });

  const getStatusVariant = (status: boolean) => {
    return status ? "success" : "danger";
  };

  const getStatusLabel = (status: boolean) => {
    return status ? "Hoạt động" : "Bị khóa";
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "CUSTOMER": return "Khách hàng";
      case "GUEST": return "Khách vãng lai";
      default: return role;
    }
  };

  const handleOpenModal = (customer?: any) => {
    if (customer) {
      setEditingCustomer(customer);
      setFormData({
        fullName: customer.fullName,
        email: customer.email,
        phone: customer.phone || "",
        password: "", // Don't show password for editing
        status: customer.status ? "ACTIVE" : "INACTIVE",
        role: customer.role,
        internalNotes: customer.internalNotes || ""
      });
    } else {
      setEditingCustomer(null);
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        status: "ACTIVE",
        role: "CUSTOMER",
        internalNotes: ""
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.fullName || !formData.email || !formData.phone || (!editingCustomer && !formData.password)) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }

    try {
      if (editingCustomer) {
        if (editingCustomer.role === "GUEST") {
          toast.error("Không thể chỉnh sửa thông tin khách vãng lai");
          return;
        }

        await updateMutation.mutateAsync({
          id: editingCustomer.id,
          data: {
            fullName: formData.fullName,
            email: formData.email,
            phone: formData.phone,
            isActive: formData.status === "ACTIVE",
            internalNotes: formData.internalNotes
          }
        });
        toast.success("Cập nhật thông tin khách hàng thành công");
      } else {
        await createMutation.mutateAsync({
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
          internalNotes: formData.internalNotes
        });
        // Success toast is handled in the mutation
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error(error);
    }
  };

  const customers = data?.data || [];
  const meta = data?.meta || { total: 0, page: 1, limit: 10, totalPages: 0 };

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#202224]">Quản lý khách hàng</h1>
          <p className="text-xs md:text-sm text-gray-500 font-semibold mt-0.5">Theo dõi và quản lý thông tin người dùng trong hệ thống</p>
        </div>
        {checkPermission('MANAGE_CUSTOMERS') && (
          <Button className="w-full md:w-auto gap-2" onClick={() => handleOpenModal()}>
            <UserPlus className="w-4 h-4" />
            Thêm khách hàng
          </Button>
        )}
      </div>

      {/* Content Container */}
      <div className="bg-white rounded-2xl border border-[#F1F4F9] shadow-sm overflow-hidden flex flex-col">
        {/* Filter Bar */}
        <div className="p-4 border-b border-[#F1F4F9] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
            <div className="relative w-full md:w-72 group">
              <Input
                placeholder="Tìm tên, email, số điện thoại..."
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
                <option value="ACTIVE">Hoạt động</option>
                <option value="INACTIVE">Ngừng hoạt động</option>
              </select>
            </div>
            <div className="relative w-full md:w-44 group">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-[#4880FF] transition-colors" />
              <select
                className="flex h-10 w-full rounded-xl border border-[#D5D5D5] bg-white pl-10 pr-4 py-2 text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-[#4880FF] focus:border-transparent appearance-none"
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">Tất cả vai trò</option>
                <option value="CUSTOMER">Khách hàng</option>
                <option value="GUEST">Khách vãng lai</option>
              </select>
            </div>
          </div>

          <p className="text-sm text-gray-400 font-bold tracking-wider">
            {meta.total} người dùng
          </p>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto min-h-[300px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Khách hàng</TableHead>
                <TableHead>Liên hệ</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Ngày tham gia</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-10 w-40 rounded-lg" /></TableCell>
                    <TableCell><Skeleton className="h-10 w-40 rounded-lg" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20 rounded-lg" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-24 rounded-lg" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-20 ml-auto rounded-lg" /></TableCell>
                  </TableRow>
                ))
              ) : customers.map((customer: Customer) => (
                <TableRow key={customer.id} className="group hover:bg-[#F9FAFB]/50">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <img
                        src={`https://ui-avatars.com/api/?name=${encodeURIComponent(customer.fullName)}&background=random&color=fff`}
                        alt={customer.fullName}
                        className="w-8 h-8 rounded-full border-2 border-white shadow-sm"
                      />
                      <div>
                        <p className="text-sm font-bold text-[#202224]">{customer.fullName}</p>
                        <p className="text-xs text-gray-400 font-semibold">{getRoleLabel(customer.role)}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 text-sm text-[#202224] font-semibold">
                        <Mail className="w-3.5 h-3.5 text-gray-400" />
                        {customer.email}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                        {customer.phone}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(customer.status)}>
                      {getStatusLabel(customer.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-bold text-[#202224]">
                      {new Date(customer.createdAt).toLocaleDateString('vi-VN')}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link href={`/customers/${customer.id}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="hover:text-[#4880FF] hover:bg-[#4880FF0D] rounded-xl font-bold gap-2"
                        >
                          Chi tiết
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </Link>
                      {checkPermission('MANAGE_CUSTOMERS') ? (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="hover:bg-[#F1F4F9] rounded-xl"
                          onClick={() => handleOpenModal(customer)}
                        >
                          <MoreHorizontal className="w-4 h-4 text-gray-400" />
                        </Button>
                      ) : (
                        <Badge variant="neutral" className="opacity-50">Chỉ xem</Badge>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {!isLoading && customers.length === 0 && (
            <div className="py-20 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-[#F1F4F9] rounded-full flex items-center justify-center mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-bold text-[#202224]">Không tìm thấy kết quả</h3>
              <p className="text-gray-400 font-semibold mt-1">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm.</p>
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 bg-[#F9F9FB]/30 border-t border-[#F1F4F9] flex items-center justify-between">
          <p className="text-xs md:text-sm text-gray-400 font-bold tracking-wide">
            Hiển thị {(page - 1) * limit + 1}-{Math.min(page * limit, meta.total)} của {meta.total} người dùng
          </p>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="icon"
              className="rounded-xl w-8 h-8 disabled:opacity-30"
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="primary"
              size="icon"
              className="rounded-xl w-8 h-8"
            >
              {page}
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="rounded-xl w-8 h-8 disabled:opacity-30"
              disabled={page === meta.totalPages || meta.totalPages === 0}
              onClick={() => setPage(p => p + 1)}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Add/Edit Customer Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCustomer ? "Chỉnh sửa khách hàng" : "Thêm khách hàng mới"}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)} className="rounded-xl">
              Hủy
            </Button>
            <Button
              onClick={handleSubmit}
              className="rounded-xl px-8"
            >
              {editingCustomer ? "Cập nhật" : "Lưu thông tin"}
            </Button>
          </>
        }
      >
        <CustomerForm formData={formData} setFormData={setFormData} isEdit={!!editingCustomer} />
      </Modal>
    </div>
  );
}

