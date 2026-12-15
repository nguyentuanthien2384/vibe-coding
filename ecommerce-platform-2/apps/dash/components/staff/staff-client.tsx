"use client";

import React, { useState } from "react";
import { Shield, UserCircle, Search, UserPlus, ChevronLeft, ChevronRight, Mail, Phone, MoreHorizontal, ArrowRight, Filter, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useDebounce } from "@/hooks/use-debounce";
import { getErrorMessage } from "@/lib/utils";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell
} from "@/components/ui/table";
import Link from "next/link";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";
import { StaffForm } from "./staff-form";
import { PermissionModal } from "./permission-modal";

import api from "@/lib/axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface Staff {
  id: number;
  fullName: string;
  email: string;
  phone?: string;
  role: string;
  roleId?: string;
  isActive: boolean;
  createdAt: string;
  extraPermissions?: string[];
  roleGroup?: {
    name: string;
    permissions?: string[];
  };
}

export function StaffClient() {
  const { checkPermission } = useAuth();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 400);
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 10;

  // Modal State
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    isActive: true,
    role: "STAFF",
    roleId: ""
  });

  // Fetch Staff
  const { data: staffList = [], isLoading } = useQuery<Staff[]>({
    queryKey: ["staff", roleFilter],
    queryFn: async () => {
      const res = await api.get("/staff", {
        params: { role: roleFilter !== "all" ? roleFilter : undefined }
      });
      return res.data;
    }
  });

  // Create/Update Mutation
  const saveStaffMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const payload = {
        fullName: data.fullName.trim(),
        email: data.email.trim(),
        ...(data.phone.trim() ? { phone: data.phone.trim() } : {}),
        ...(selectedStaff ? {} : { password: data.password }),
        isActive: data.isActive,
        role: data.role,
        roleId: data.role === "ADMIN" ? null : data.roleId || null,
      };
      if (selectedStaff) {
        return api.patch(`/staff/${selectedStaff.id}`, payload);
      }
      return api.post("/staff", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      toast.success(selectedStaff ? "Cập nhật thành công" : "Thêm nhân viên thành công");
      setIsStaffModalOpen(false);
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Có lỗi xảy ra"));
    }
  });

  const getStatusVariant = (status: boolean) => {
    return status ? "success" : "danger";
  };

  const getStatusLabel = (status: boolean) => {
    return status ? "Hoạt động" : "Bị khóa";
  };

  const getRoleBadgeVariant = (role: string) => {
    return role === "ADMIN" ? "warning" : "info";
  };

  const getRoleLabel = (role: string, groupName?: string) => {
    if (role === "ADMIN") return "Quản trị viên";
    return groupName || "Nhân viên";
  };

  const handleOpenStaffModal = (staff?: Staff) => {
    if (staff) {
      setSelectedStaff(staff);
      setFormData({
        fullName: staff.fullName,
        email: staff.email,
        phone: staff.phone || "",
        password: "",
        isActive: staff.isActive,
        role: staff.role,
        roleId: staff.roleId || ""
      });
    } else {
      setSelectedStaff(null);
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        isActive: true,
        role: "STAFF",
        roleId: ""
      });
    }
    setIsStaffModalOpen(true);
  };

  const handleOpenPermissionModal = (staff: Staff) => {
    setSelectedStaff(staff);
    setIsPermissionModalOpen(true);
  };

  const handleSubmitStaff = () => {
    if (!formData.email || !formData.fullName || (!selectedStaff && !formData.password)) {
      toast.error("Vui lòng điền đầy đủ thông tin bắt buộc");
      return;
    }
    saveStaffMutation.mutate(formData);
  };

  // Filtering Logic (Client-side search with debounce)
  const filteredStaff = staffList.filter(staff => {
    const q = debouncedSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      staff.fullName.toLowerCase().includes(q) ||
      staff.email.toLowerCase().includes(q) ||
      (staff.phone && staff.phone.includes(q));
    const matchesStatus = statusFilter === "all" ||
      (statusFilter === "ACTIVE" && staff.isActive) ||
      (statusFilter === "INACTIVE" && !staff.isActive);
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filteredStaff.length / limit));
  const currentPage = Math.min(page, totalPages);
  const paginatedStaff = filteredStaff.slice((currentPage - 1) * limit, currentPage * limit);

  if (isLoading) {
    return <div className="p-8 text-center text-gray-500 font-bold">Đang tải danh sách nhân viên...</div>;
  }

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#202224]">Quản lý nhân viên</h1>
          <p className="text-xs md:text-sm text-gray-500 font-semibold mt-0.5">Quản lý đội ngũ vận hành và phân quyền truy cập hệ thống</p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          {checkPermission('MANAGE_STAFF_PERMISSIONS') && (
            <Link href="/staff/roles">
              <Button variant="outline" className="gap-2 rounded-xl">
                <Shield className="w-4 h-4 text-[#4880FF]" />
                Quản lý nhóm quyền
              </Button>
            </Link>
          )}
          {checkPermission('MANAGE_STAFF_PERMISSIONS') && (
            <Button className="flex-1 md:flex-none gap-2" onClick={() => handleOpenStaffModal()}>
              <UserPlus className="w-4 h-4" />
              Thêm nhân viên mới
            </Button>
          )}
        </div>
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
                <option value="INACTIVE">Bị khóa</option>
              </select>
            </div>
            <div className="relative w-full md:w-44 group">
              <Shield className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-[#4880FF] transition-colors" />
              <select
                className="flex h-10 w-full rounded-xl border border-[#D5D5D5] bg-white pl-10 pr-4 py-2 text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-[#4880FF] focus:border-transparent appearance-none"
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">Tất cả vai trò</option>
                <option value="ADMIN">Quản trị viên</option>
                <option value="STAFF">Nhân viên</option>
              </select>
            </div>
          </div>

          <p className="text-sm text-gray-400 font-bold tracking-wider">
            {filteredStaff.length} nhân viên
          </p>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto min-h-[300px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nhân viên</TableHead>
                <TableHead>Liên hệ</TableHead>
                <TableHead>Vai trò</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Ngày tham gia</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedStaff.map((staff) => (
                <TableRow key={staff.id} className="group hover:bg-[#F9FAFB]/50 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={`https://ui-avatars.com/api/?name=${encodeURIComponent(staff.fullName)}&background=random&color=fff`}
                          alt={staff.fullName}
                          className="w-8 h-8 rounded-full border-2 border-white shadow-sm"
                        />
                        {staff.role === "ADMIN" && (
                          <div className="absolute -top-1 -right-1 bg-yellow-400 rounded-full p-0.5 border border-white">
                            <ShieldCheck className="w-2.5 h-2.5 text-white" />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#202224]">{staff.fullName}</p>
                        <p className="text-xs text-gray-400 font-semibold">ID: #{staff.id}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 text-sm text-[#202224] font-semibold">
                        <Mail className="w-3.5 h-3.5 text-gray-400" />
                        {staff.email}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                        {staff.phone}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getRoleBadgeVariant(staff.role)}>
                      {getRoleLabel(staff.role, staff.roleGroup?.name)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(staff.isActive)}>
                      {getStatusLabel(staff.isActive)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-bold text-[#202224]">
                      {new Date(staff.createdAt).toLocaleDateString('vi-VN')}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link href={`/staff/${staff.id}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="hover:text-[#4880FF] hover:bg-[#4880FF0D] rounded-xl font-bold gap-2"
                        >
                          Chi tiết
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </Link>
                      {checkPermission('MANAGE_STAFF_PERMISSIONS') && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="hover:bg-[#F1F4F9] rounded-xl text-[#4880FF]"
                            onClick={() => handleOpenPermissionModal(staff)}
                            title="Phân quyền"
                          >
                            <Shield className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="hover:bg-[#F1F4F9] rounded-xl"
                            onClick={() => handleOpenStaffModal(staff)}
                          >
                            <MoreHorizontal className="w-4 h-4 text-gray-400" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {filteredStaff.length === 0 && (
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
            Hiển thị {filteredStaff.length === 0 ? 0 : (currentPage - 1) * limit + 1}-{Math.min(currentPage * limit, filteredStaff.length)} của {filteredStaff.length} nhân viên
          </p>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="icon"
              className="rounded-xl w-8 h-8 disabled:opacity-30"
              disabled={currentPage === 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="primary"
              size="icon"
              className="rounded-xl w-8 h-8"
            >
              {currentPage}
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="rounded-xl w-8 h-8 disabled:opacity-30"
              disabled={currentPage >= totalPages}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Add/Edit Staff Modal */}
      <Modal
        isOpen={isStaffModalOpen}
        onClose={() => setIsStaffModalOpen(false)}
        title={selectedStaff ? "Chỉnh sửa thông tin nhân viên" : "Thêm nhân viên mới"}
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <Button variant="outline" onClick={() => setIsStaffModalOpen(false)} className="rounded-xl">
              Hủy
            </Button>
            <Button
              onClick={handleSubmitStaff}
              className="rounded-xl px-8"
            >
              {selectedStaff ? "Cập nhật" : "Lưu thông tin"}
            </Button>
          </div>
        }
      >
        <StaffForm formData={formData} setFormData={setFormData} isEdit={!!selectedStaff} />
      </Modal>

      {/* Permission Modal */}
      <PermissionModal
        isOpen={isPermissionModalOpen}
        onClose={() => setIsPermissionModalOpen(false)}
        staff={selectedStaff}
      />
    </div>
  );
}
