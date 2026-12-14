import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, Check, Info } from "lucide-react";
import { toast } from "sonner";
import { cn, getErrorMessage } from "@/lib/utils";
import api from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PERMISSION_GROUPS, ALL_PERMISSION_KEYS } from "@/lib/permissions";

interface StaffSummary {
  id: number;
  fullName: string;
  role: string;
  extraPermissions?: string[];
  roleGroup?: {
    name?: string;
    permissions?: string[];
  };
}

interface PermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  staff: StaffSummary | null;
}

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
    if (staff?.role === "ADMIN") return ALL_PERMISSION_KEYS;
    return staff?.roleGroup?.permissions || [];
  }, [staff]);

  const saveOverridesMutation = useMutation({
    mutationFn: async (permissions: string[]) => {
      if (!staff) throw new Error("Thiếu thông tin nhân viên");
      return api.patch(`/staff/${staff.id}/overrides`, { permissions });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      queryClient.invalidateQueries({ queryKey: ["auth-me"] });
      toast.success(`Đã cập nhật đặc quyền bổ sung cho ${staff?.fullName}`);
      onClose();
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Không thể cập nhật quyền hạn"));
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
                {group.items.map((permission) => {
                  const isInherited = inheritedPermissions.includes(permission.key);
                  const isExtra = extraPermissions.includes(permission.key);
                  const isSelected = isInherited || isExtra;

                  return (
                    <div
                      key={permission.key}
                      className={cn(
                        "flex items-center justify-between p-3 rounded-xl border transition-all",
                        isInherited ? "bg-[#00B69B08] border-[#00B69B22] cursor-not-allowed" :
                          isExtra ? "bg-[#4880FF08] border-[#4880FF33] cursor-pointer" :
                            "bg-white border-[#F1F4F9] hover:border-[#D5D5D5] cursor-pointer",
                        staff?.role === "ADMIN" ? "opacity-70 cursor-not-allowed" : ""
                      )}
                      onClick={() => toggleExtraPermission(permission.key)}
                    >
                      <div className="flex flex-col">
                        <span className={cn(
                          "text-sm font-bold",
                          isInherited ? "text-[#00B69B]" :
                            isExtra ? "text-[#4880FF]" : "text-[#202224]"
                        )}>
                          {permission.label}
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
