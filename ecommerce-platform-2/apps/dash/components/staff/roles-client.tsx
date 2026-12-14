"use client";

import React, { useState } from "react";
import {
  Shield,
  Plus,
  Search,
  MoreHorizontal,
  Edit2,
  Trash2,
  Check,
  ChevronRight,
  Info,
  Users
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
import { toast } from "sonner";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";

import api from "@/lib/axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: string[];
  isSystem: boolean;
  _count?: {
    users: number;
  };
}

const PERMISSION_GROUPS = [
  {
    name: "Sản phẩm & Chuyên mục",
    permissions: [
      { code: "VIEW_PRODUCTS", name: "Xem danh sách sản phẩm" },
      { code: "MANAGE_PRODUCTS", name: "Thêm/Sửa/Xóa sản phẩm" },
      { code: "MANAGE_CATEGORIES", name: "Quản lý chuyên mục" },
    ]
  },
  {
    name: "Đơn hàng & Thanh toán",
    permissions: [
      { code: "VIEW_ORDERS", name: "Xem danh sách đơn hàng" },
      { code: "UPDATE_ORDER_STATUS", name: "Cập nhật trạng thái đơn hàng" },
      { code: "MANAGE_PAYMENTS", name: "Xác nhận thanh toán" },
      { code: "EXPORT_REPORTS", name: "Xuất báo cáo & Hóa đơn" },
    ]
  },
  {
    name: "Người dùng & Khách hàng",
    permissions: [
      { code: "VIEW_CUSTOMERS", name: "Xem thông tin khách hàng" },
      { code: "MANAGE_CUSTOMERS", name: "Quản lý tài khoản khách" },
      { code: "VIEW_STAFF", name: "Xem danh sách nhân viên" },
      { code: "MANAGE_STAFF_PERMISSIONS", name: "Phân quyền nhân viên" },
    ]
  },
  {
    name: "Quản lý Blog",
    permissions: [
      { code: "VIEW_POSTS", name: "Xem danh sách bài viết" },
      { code: "MANAGE_POSTS", name: "Quản lý bài viết (Thêm/Sửa/Xóa)" },
    ]
  },
  {
    name: "Cấu hình hệ thống",
    permissions: [
      { code: "MANAGE_BANNERS", name: "Quản lý Banner/Quảng cáo" },
      { code: "MANAGE_GENERAL_SETTINGS", name: "Cấu hình Website (Logo/Tên shop)" },
      { code: "MANAGE_NAVIGATION", name: "Quản lý Menu (Header/Footer)" },
      { code: "MANAGE_SEO", name: "Cấu hình SEO & Mạng xã hội" },
      { code: "MANAGE_SMTP", name: "Cấu hình Server Email (SMTP)" },
      { code: "MANAGE_POINTS", name: "Cấu hình Tích điểm" },
      { code: "MANAGE_PAYMENT_SETTINGS", name: "Cấu hình Tài khoản Ngân hàng" },
    ]
  }
];

export function RolesClient() {
  const { checkPermission } = useAuth();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [roleData, setRoleData] = useState({
    name: "",
    description: "",
    permissions: [] as string[]
  });

  // Fetch Roles
  const { data: roles = [], isLoading, error } = useQuery<Role[]>({
    queryKey: ["roles"],
    queryFn: async () => {
      const res = await api.get("/roles");
      return res.data;
    }
  });

  // Create/Update Role Mutation
  const saveRoleMutation = useMutation({
    mutationFn: async (data: any) => {
      if (selectedRole) {
        return api.patch(`/roles/${selectedRole.id}`, data);
      }
      return api.post("/roles", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      toast.success(selectedRole ? "Cập nhật thành công" : "Tạo nhóm quyền thành công");
      setIsModalOpen(false);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Có lỗi xảy ra");
    }
  });

  // Delete Role Mutation
  const deleteRoleMutation = useMutation({
    mutationFn: async (id: string) => {
      return api.delete(`/roles/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      toast.success("Đã xóa nhóm quyền");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Không thể xóa nhóm quyền");
    }
  });

  const handleOpenModal = (role?: Role) => {
    if (role) {
      setSelectedRole(role);
      setRoleData({
        name: role.name,
        description: role.description || "",
        permissions: role.permissions
      });
    } else {
      setSelectedRole(null);
      setRoleData({
        name: "",
        description: "",
        permissions: []
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!roleData.name) {
      toast.error("Vui lòng nhập tên nhóm quyền");
      return;
    }
    saveRoleMutation.mutate(roleData);
  };

  const togglePermission = (code: string) => {
    const current = [...roleData.permissions];
    if (current.includes(code)) {
      setRoleData({
        ...roleData,
        permissions: current.filter(p => p !== code)
      });
    } else {
      setRoleData({
        ...roleData,
        permissions: [...current, code]
      });
    }
  };

  const filteredRoles = roles.filter((role) =>
    role.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (role.description && role.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (isLoading) {
    return <div className="p-8 text-center text-gray-500 font-bold">Đang tải dữ liệu...</div>;
  }



  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/staff">
            <Button variant="outline" size="icon" className="rounded-xl border-[#F1F4F9]">
              <ChevronRight className="w-5 h-5 text-gray-500 rotate-180" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#202224]">Nhóm quyền (Roles)</h1>
            <p className="text-sm text-gray-500 font-semibold mt-1">Định nghĩa các chức danh và bộ quyền hạn tương ứng</p>
          </div>
        </div>
        {checkPermission('MANAGE_STAFF_PERMISSIONS') && (
          <Button className="w-full md:w-auto gap-2" onClick={() => handleOpenModal()}>
            <Plus className="w-5 h-5" />
            Tạo nhóm quyền mới
          </Button>
        )}
      </div>

      {/* Stats Summary (Optional) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#4880FF0A] p-6 rounded-[24px] border border-[#4880FF1A] flex items-center gap-4">
          <div className="w-12 h-12 bg-[#4880FF] rounded-2xl flex items-center justify-center text-white">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Tổng số nhóm</p>
            <p className="text-2xl font-black text-[#202224]">{roles.length}</p>
          </div>
        </div>
        <div className="bg-[#00B69B0A] p-6 rounded-[24px] border border-[#00B69B1A] flex items-center gap-4">
          <div className="w-12 h-12 bg-[#00B69B] rounded-2xl flex items-center justify-center text-white">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Đã gán nhân sự</p>
            <p className="text-2xl font-black text-[#202224]">
              {roles.reduce((acc, role) => acc + (role._count?.users || 0), 0)} nhân viên
            </p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[24px] border border-[#F1F4F9] flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 bg-[#F1F4F9] rounded-2xl flex items-center justify-center text-gray-400">
            <Info className="w-6 h-6" />
          </div>
          <p className="text-xs font-bold text-gray-400 leading-relaxed">
            Thay đổi quyền trong nhóm sẽ áp dụng ngay lập tức cho tất cả nhân viên thuộc nhóm đó.
          </p>
        </div>
      </div>

      {/* Roles Table */}
      <div className="bg-white rounded-[24px] border border-[#F1F4F9] shadow-sm overflow-hidden flex flex-col">
        <div className="p-6 border-b border-[#F1F4F9]">
          <div className="relative w-full md:w-80 group">
            <Input
              placeholder="Tìm tên nhóm, mô tả..."
              className="w-full pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-[#4880FF] transition-colors" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[250px]">Tên nhóm quyền</TableHead>
                <TableHead>Mô tả</TableHead>
                <TableHead className="text-center">Số nhân viên</TableHead>
                <TableHead className="text-center">Hệ thống</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRoles.map((role) => (
                <TableRow key={role.id} className="group hover:bg-[#F9FAFB]/50 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#4880FF0D] flex items-center justify-center text-[#4880FF]">
                        <Shield className="w-4 h-4" />
                      </div>
                      <span className="text-base font-bold text-[#202224]">{role.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-gray-500 font-medium max-w-md line-clamp-1">
                      {role.description}
                    </p>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="neutral" className="px-3">
                      {role._count?.users || 0} thành viên
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    {role.isSystem ? (
                      <Badge variant="warning">System</Badge>
                    ) : (
                      <span className="text-gray-300">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      {checkPermission('MANAGE_STAFF_PERMISSIONS') ? (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="hover:bg-[#4880FF0D] hover:text-[#4880FF] rounded-xl"
                            onClick={() => handleOpenModal(role)}
                            disabled={role.isSystem && role.name === "Super Admin"}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          {!role.isSystem && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="hover:bg-[#F93C650D] hover:text-[#F93C65] rounded-xl"
                              onClick={() => {
                                if (confirm("Bạn có chắc chắn muốn xóa nhóm quyền này?")) {
                                  deleteRoleMutation.mutate(role.id);
                                }
                              }}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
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
        </div>
      </div>

      {/* Role Management Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedRole ? "Chỉnh sửa nhóm quyền" : "Tạo nhóm quyền mới"}
        size="lg"
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <Button variant="outline" onClick={() => setIsModalOpen(false)} className="rounded-xl">
              Hủy
            </Button>
            <Button
              onClick={handleSave}
              className="rounded-xl px-8"
            >
              {selectedRole ? "Cập nhật nhóm" : "Tạo nhóm ngay"}
            </Button>
          </div>
        }
      >
        <div className="space-y-8 py-2">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#202224]">Tên nhóm quyền</label>
              <Input
                placeholder="VD: Quản lý chi nhánh"
                value={roleData.name}
                onChange={(e) => setRoleData({ ...roleData, name: e.target.value })}
                disabled={selectedRole?.isSystem}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#202224]">Mô tả ngắn</label>
              <Input
                placeholder="VD: Nhóm dành cho các quản lý tại cửa hàng..."
                value={roleData.description}
                onChange={(e) => setRoleData({ ...roleData, description: e.target.value })}
              />
            </div>
          </div>

          <div className="border-t border-[#F1F4F9] pt-6">
            <h4 className="text-lg font-bold text-[#202224] mb-4">Cấu hình bộ quyền hạn</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {PERMISSION_GROUPS.map((group) => (
                <div key={group.name} className="space-y-3">
                  <h5 className="text-[11px] font-extrabold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                    <Shield className="w-3 h-3" />
                    {group.name}
                  </h5>
                  <div className="space-y-2">
                    {group.permissions.map((permission) => {
                      const isSelected = roleData.permissions.includes(permission.code) || roleData.permissions.includes("ALL");
                      return (
                        <div
                          key={permission.code}
                          className={`
                              flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer
                              ${isSelected
                              ? "bg-[#4880FF08] border-[#4880FF33]"
                              : "bg-white border-[#F1F4F9] hover:border-[#D5D5D5]"}
                            `}
                          onClick={() => !selectedRole?.isSystem && togglePermission(permission.code)}
                        >
                          <span className={`text-sm font-bold ${isSelected ? "text-[#4880FF]" : "text-[#202224]"}`}>
                            {permission.name}
                          </span>
                          <div className={`
                              w-5 h-5 rounded-md flex items-center justify-center border transition-all
                              ${isSelected ? "bg-[#4880FF] border-[#4880FF]" : "bg-white border-[#D5D5D5]"}
                            `}>
                            {isSelected && <Check className="w-3.5 h-3.5 text-white stroke-[3px]" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
