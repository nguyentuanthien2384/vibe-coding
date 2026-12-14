import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, Check, Info } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import api from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface PermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  staff: any;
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

export function PermissionModal({ isOpen, onClose, staff }: PermissionModalProps) {
  const queryClient = useQueryClient();
  const [extraPermissions, setExtraPermissions] = useState<string[]>([]);

  useEffect(() => {
    if (staff?.extraPermissions) {
      setExtraPermissions(staff.extraPermissions);
    } else {
      setExtraPermissions([]);
    }
  }, [staff, isOpen]);

  const inheritedPermissions = React.useMemo(() => {
    if (staff?.role === "ADMIN") return PERMISSION_GROUPS.flatMap(g => g.permissions.map(p => p.code));
    return staff?.roleGroup?.permissions || [];
  }, [staff]);

  const saveOverridesMutation = useMutation({
    mutationFn: async (permissions: string[]) => {
      return api.patch(`/staff/${staff.id}/overrides`, { permissions });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      toast.success(`Đã cập nhật đặc quyền bổ sung cho ${staff?.fullName}`);
      onClose();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Không thể cập nhật quyền hạn");
    }
  });

  const toggleExtraPermission = (code: string) => {
    if (staff?.role === "ADMIN" || inheritedPermissions.includes(code)) return;

    if (extraPermissions.includes(code)) {
      setExtraPermissions(prev => prev.filter(p => p !== code));
    } else {
      setExtraPermissions(prev => [...prev, code]);
    }
  };

  const handleSave = () => {
    saveOverridesMutation.mutate(extraPermissions);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Thiết lập đặc quyền bổ sung"
      size="lg"
      footer={
        <div className="flex items-center justify-end gap-3 w-full">
          <Button variant="outline" onClick={onClose} className="rounded-xl">
            Đóng
          </Button>
          <Button
            onClick={handleSave}
            className="rounded-xl px-8"
            disabled={staff?.role === "ADMIN" || saveOverridesMutation.isPending}
          >
            {saveOverridesMutation.isPending ? "Đang lưu..." : "Lưu đặc quyền"}
          </Button>
        </div>
      }
    >
      <div className="space-y-6 py-2">
        {/* Staff Brief with Role Info */}
        <div className="flex flex-col md:flex-row md:items-center gap-4 p-5 bg-[#F9FAFB] rounded-2xl border border-[#F1F4F9]">
          <div className="flex items-center gap-4">
            <img
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(staff?.fullName || "")}&background=random&color=fff`}
              alt=""
              className="w-12 h-12 rounded-full border-2 border-white shadow-sm"
            />
            <div>
              <p className="text-base font-bold text-[#202224]">{staff?.fullName}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <Badge variant={staff?.role === "ADMIN" ? "warning" : "info"}>
                  {staff?.role === "ADMIN" ? "Quản trị viên" : `Nhóm: ${staff?.roleGroup?.name || "Chưa gán nhóm"}`}
                </Badge>
              </div>
            </div>
          </div>

          <div className="md:ml-auto flex items-center gap-2 p-3 bg-white rounded-xl border border-[#F1F4F9]">
            <Info className="w-4 h-4 text-[#4880FF]" />
            <p className="text-[11px] text-gray-500 font-semibold leading-tight">
              Các quyền <span className="text-[#00B69B]">màu xanh</span> là quyền kế thừa từ Nhóm.<br />
              Bạn chỉ có thể cấp thêm các quyền chưa có cho nhân viên này.
            </p>
          </div>
        </div>

        {/* Permission Groups */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PERMISSION_GROUPS.map((group) => (
            <div key={group.name} className="space-y-3">
              <h4 className="text-sm font-extrabold text-[#202224] flex items-center gap-2 uppercase tracking-widest text-[11px] text-gray-500">
                <Shield className="w-3.5 h-3.5" />
                {group.name}
              </h4>
              <div className="space-y-2">
                {group.permissions.map((permission) => {
                  const isInherited = inheritedPermissions.includes(permission.code);
                  const isExtra = extraPermissions.includes(permission.code);
                  const isSelected = isInherited || isExtra;

                  return (
                    <div
                      key={permission.code}
                      className={cn(
                        "flex items-center justify-between p-3 rounded-xl border transition-all",
                        isInherited ? "bg-[#00B69B08] border-[#00B69B22] cursor-not-allowed" :
                          isExtra ? "bg-[#4880FF08] border-[#4880FF33] cursor-pointer" :
                            "bg-white border-[#F1F4F9] hover:border-[#D5D5D5] cursor-pointer",
                        staff?.role === "ADMIN" ? "opacity-70 cursor-not-allowed" : ""
                      )}
                      onClick={() => toggleExtraPermission(permission.code)}
                    >
                      <div className="flex flex-col">
                        <span className={cn(
                          "text-sm font-bold",
                          isInherited ? "text-[#00B69B]" :
                            isExtra ? "text-[#4880FF]" : "text-[#202224]"
                        )}>
                          {permission.name}
                        </span>
                        {isInherited && (
                          <span className="text-[10px] text-[#00B69B] font-bold uppercase tracking-tighter">Đã có trong Nhóm</span>
                        )}
                        {isExtra && (
                          <span className="text-[10px] text-[#4880FF] font-bold uppercase tracking-tighter">Đặc quyền bổ sung</span>
                        )}
                      </div>

                      <div className={cn(
                        "w-5 h-5 rounded-md flex items-center justify-center border transition-all",
                        isInherited ? "bg-[#00B69B] border-[#00B69B]" :
                          isExtra ? "bg-[#4880FF] border-[#4880FF]" : "bg-white border-[#D5D5D5]"
                      )}>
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
    </Modal>
  );
}
