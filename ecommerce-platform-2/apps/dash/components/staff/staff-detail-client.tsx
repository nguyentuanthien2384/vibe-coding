"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  Shield,
  User,
  Calendar,
  Mail,
  Phone,
  Edit2,
  Lock,
  Activity,
  CheckCircle2,
  XCircle,
  Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { cn, getErrorMessage } from "@/lib/utils";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";
import { StaffForm } from "./staff-form";
import { useAuth } from "@/hooks/use-auth";

import api from "@/lib/axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface StaffDetailClientProps {
  staffId: string;
}

export function StaffDetailClient({ staffId }: StaffDetailClientProps) {
  const { checkPermission } = useAuth();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: staff, isLoading, error } = useQuery({
    queryKey: ["staff", staffId],
    queryFn: async () => {
      const res = await api.get(`/staff/${staffId}`);
      return res.data;
    },
    enabled: !!staffId
  });

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    isActive: true,
    role: "STAFF",
    roleId: ""
  });

  // Sync formData when staff data is loaded
  React.useEffect(() => {
    if (staff) {
      setFormData({
        fullName: staff.fullName,
        email: staff.email,
        phone: staff.phone || "",
        isActive: Boolean(staff.isActive),
        role: staff.role,
        roleId: staff.roleId || ""
      });
    }
  }, [staff]);

  const toggleStatusMutation = useMutation({
    mutationFn: async () => {
      return api.patch(`/staff/${staffId}`, { isActive: !staff.isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      queryClient.invalidateQueries({ queryKey: ["staff", staffId] });
      toast.success(staff.isActive ? "Đã khóa tài khoản nhân viên" : "Đã mở khóa tài khoản nhân viên");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Không thể thay đổi trạng thái tài khoản"));
    }
  });

  const updateStaffMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const payload = {
        fullName: data.fullName.trim(),
        ...(data.phone.trim() ? { phone: data.phone.trim() } : {}),
        isActive: data.isActive,
        role: data.role,
        roleId: data.role === "ADMIN" ? null : data.roleId || null,
      };
      return api.patch(`/staff/${staffId}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      queryClient.invalidateQueries({ queryKey: ["staff", staffId] });
      queryClient.invalidateQueries({ queryKey: ["auth-me"] });
      toast.success("Cập nhật thông tin thành công");
      setIsModalOpen(false);
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Không thể cập nhật thông tin nhân viên"));
    }
  });

  const calculatedPermissions = React.useMemo(() => {
    if (!staff) return [];
    if (staff.role === "ADMIN") return ["ALL"];
    const inherited = staff.roleGroup?.permissions || [];
    const extra = staff.extraPermissions || [];
    return [...new Set([...inherited, ...extra])];
  }, [staff]);

  const activities = (staff as any)?.activities || [];

  if (isLoading) return <div className="p-8 text-center font-bold text-gray-500">Đang tải thông tin...</div>;
  if (error || !staff) return <div className="p-8 text-center font-bold text-red-500">Không tìm thấy thông tin nhân viên</div>;

  const handleToggleStatus = () => {
    toggleStatusMutation.mutate();
  };

  const handleSave = () => {
    updateStaffMutation.mutate(formData);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/staff">
            <Button variant="outline" size="icon" className="rounded-xl border-[#F1F4F9] hover:bg-[#F1F4F9]">
              <ArrowLeft className="w-5 h-5 text-gray-500" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-extrabold tracking-tight text-[#202224]">{staff.fullName}</h1>
              <Badge variant={staff.isActive ? "success" : "danger"}>
                {staff.isActive ? "Đang hoạt động" : "Bị khóa"}
              </Badge>
            </div>
            <p className="text-sm text-gray-500 font-semibold mt-1">Vai trò: {staff.role === "ADMIN" ? "Quản trị viên" : `Nhóm: ${staff.roleGroup?.name || "Chưa gán nhóm"}`}</p>
          </div>
        </div>
        {checkPermission("MANAGE_STAFF_PERMISSIONS") && (
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              className="rounded-xl border-[#F1F4F9] hover:bg-[#4880FF0D] hover:text-[#4880FF] transition-all font-bold gap-2"
              onClick={() => setIsModalOpen(true)}
            >
              <Edit2 className="w-4 h-4" />
              Chỉnh sửa
            </Button>
            <Button 
              className={cn(
                "rounded-xl gap-2",
                staff.isActive ? "bg-[#F93C65] hover:bg-[#F93C65]/90" : "bg-[#4AD991] hover:bg-[#4AD991]/90"
              )}
              onClick={handleToggleStatus}
              disabled={toggleStatusMutation.isPending}
            >
              {staff.isActive ? <Lock className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
              {staff.isActive ? "Khóa tài khoản" : "Mở khóa tài khoản"}
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Activity History Card */}
          <div className="bg-white rounded-[24px] border border-[#F1F4F9] shadow-sm overflow-hidden">
            <div className="p-6 border-b border-[#F1F4F9] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-[#4880FF]" />
                <h3 className="text-lg font-bold text-[#202224]">Hoạt động gần đây</h3>
              </div>
            </div>
            <div className="p-6">
              {activities.length > 0 ? (
                <div className="space-y-6">
                  {activities.map((activity: any, index: number) => (
                    <div key={activity.id} className="flex gap-4 relative">
                      {index !== activities.length - 1 && (
                        <div className="absolute left-[19px] top-10 w-[2px] h-[calc(100%+10px)] bg-[#F1F4F9]" />
                      )}
                      <div className="w-10 h-10 rounded-xl bg-[#F1F4F9] flex items-center justify-center text-[#4880FF] shrink-0 border border-white shadow-sm z-10">
                        {activity.icon}
                      </div>
                      <div className="flex flex-col justify-center">
                        <p className="text-sm font-bold text-[#202224]">{activity.action}</p>
                        <p className="text-xs text-gray-400 font-semibold mt-0.5">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10">
                   <p className="text-sm text-gray-400 font-bold italic">Chưa có lịch sử hoạt động được ghi nhận.</p>
                </div>
              )}
            </div>
          </div>

          {/* Current Permissions Card */}
          <div className="bg-white rounded-[24px] border border-[#F1F4F9] shadow-sm overflow-hidden">
            <div className="p-6 border-b border-[#F1F4F9] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#4880FF]" />
                <h3 className="text-lg font-bold text-[#202224]">Quyền hạn sở hữu</h3>
              </div>
            </div>
            <div className="p-6">
              <div className="flex flex-wrap gap-2">
                {calculatedPermissions.map((perm) => (
                  <Badge key={perm} variant="neutral" className="py-2 px-4 rounded-xl border border-[#F1F4F9] font-bold text-[#4880FF] bg-[#4880FF08]">
                    {perm}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Side Column */}
        <div className="space-y-8">
          {/* Profile Card */}
          <div className="bg-white rounded-[24px] border border-[#F1F4F9] shadow-sm overflow-hidden">
            <div className="p-8 flex flex-col items-center text-center border-b border-[#F1F4F9]">
              <div className="relative mb-4">
                <img
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(staff.fullName)}&background=random&color=fff`}
                  alt={staff.fullName}
                  className="w-24 h-24 rounded-full border-4 border-white shadow-lg"
                />
                <div
                  className={cn(
                    "absolute bottom-1 right-1 w-6 h-6 border-4 border-white rounded-full",
                    staff.isActive ? "bg-[#4AD991]" : "bg-[#F93C65]"
                  )}
                ></div>
              </div>
              <h3 className="text-xl font-black text-[#202224]">{staff.fullName}</h3>
              <p className="text-sm text-gray-500 font-bold mt-1 uppercase tracking-wider">
                {staff.role === "ADMIN" ? "Quản trị viên" : (staff.roleGroup?.name || "Nhân viên")}
              </p>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3 text-sm font-semibold text-[#202224]">
                <Mail className="w-4 h-4 text-gray-400" />
                <span className="truncate">{staff.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm font-semibold text-[#202224]">
                <Phone className="w-4 h-4 text-gray-400" />
                <span>{staff.phone || "Chưa cập nhật"}</span>
              </div>
              <div className="flex items-center gap-3 text-sm font-semibold text-[#202224]">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span>Ngày tham gia: {new Date(staff.createdAt).toLocaleDateString('vi-VN')}</span>
              </div>
              <div className="flex items-center gap-3 text-sm font-semibold text-[#202224]">
                <Clock className="w-4 h-4 text-gray-400" />
                <span>Lần cuối: {staff.lastLogin ? new Date(staff.lastLogin).toLocaleString('vi-VN') : "Chưa đăng nhập"}</span>
              </div>
            </div>
          </div>

          {/* Internal Notes Card */}
          <div className="bg-white rounded-[24px] border border-[#F1F4F9] shadow-sm overflow-hidden">
            <div className="p-6 border-b border-[#F1F4F9] flex items-center gap-2">
              <User className="w-5 h-5 text-[#4880FF]" />
              <h3 className="text-lg font-bold text-[#202224]">Ghi chú nội bộ</h3>
            </div>
            <div className="p-6">
              <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-2xl text-sm text-[#202224] font-medium leading-relaxed italic">
                {staff.internalNotes || "Không có ghi chú nào cho nhân viên này."}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Staff Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Chỉnh sửa thông tin nhân viên"
        footer={
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setIsModalOpen(false)} className="rounded-xl">
              Hủy
            </Button>
            <Button
              onClick={handleSave}
              className="rounded-xl px-8"
            >
              Cập nhật
            </Button>
          </div>
        }
      >
        <StaffForm formData={formData} setFormData={setFormData} isEdit={true} />
      </Modal>
    </div>
  );
}
