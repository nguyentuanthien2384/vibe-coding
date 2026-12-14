import React from "react";
import { Input } from "@/components/ui/input";
import { Mail, User, Phone, Lock, Shield, Settings, Users } from "lucide-react";
import api from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";

interface StaffFormProps {
  formData: any;
  setFormData: (data: any) => void;
  isEdit?: boolean;
}

export function StaffForm({ formData, setFormData, isEdit }: StaffFormProps) {
  const { data: roles = [] } = useQuery({
    queryKey: ["roles"],
    queryFn: async () => {
      const res = await api.get("/roles");
      return res.data;
    }
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    // Chuyển đổi giá trị string thành boolean cho isActive
    if (name === "isActive") {
      setFormData({ ...formData, [name]: value === "true" });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  return (
    <div className="space-y-6 py-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Full Name */}
        <div className="space-y-2">
          <label className="text-sm font-bold text-[#202224] flex items-center gap-2">
            <User className="w-4 h-4 text-gray-400" />
            Họ và tên
          </label>
          <Input
            name="fullName"
            placeholder="VD: Nguyễn Văn A"
            value={formData.fullName}
            onChange={handleChange}
          />
        </div>

        {/* Phone */}
        <div className="space-y-2">
          <label className="text-sm font-bold text-[#202224] flex items-center gap-2">
            <Phone className="w-4 h-4 text-gray-400" />
            Số điện thoại
          </label>
          <Input
            name="phone"
            placeholder="VD: 0901234567"
            value={formData.phone}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* Email */}
      <div className="space-y-2">
        <label className="text-sm font-bold text-[#202224] flex items-center gap-2">
          <Mail className="w-4 h-4 text-gray-400" />
          Email liên hệ
        </label>
        <Input
          name="email"
          type="email"
          placeholder="VD: admin@techbite.com"
          value={formData.email}
          onChange={handleChange}
          disabled={isEdit}
        />
      </div>

      {/* Password - Only show when creating or as a separate change */}
      {!isEdit && (
        <div className="space-y-2">
          <label className="text-sm font-bold text-[#202224] flex items-center gap-2">
            <Lock className="w-4 h-4 text-gray-400" />
            Mật khẩu khởi tạo
          </label>
          <Input
            name="password"
            type="password"
            placeholder="Nhập ít nhất 8 ký tự"
            value={formData.password}
            onChange={handleChange}
          />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Role Select (System) */}
        <div className="space-y-2">
          <label className="text-sm font-bold text-[#202224] flex items-center gap-2">
            <Shield className="w-4 h-4 text-gray-400" />
            Loại tài khoản
          </label>
          <select
            name="role"
            className="flex h-11 w-full rounded-xl border border-[#D5D5D5] bg-white px-4 py-2 text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-[#4880FF] focus:border-transparent appearance-none"
            value={formData.role}
            onChange={handleChange}
          >
            <option value="STAFF">Nhân viên (Staff)</option>
            <option value="ADMIN">Quản trị viên (Admin)</option>
          </select>
        </div>

        {/* Role Group Select (Dynamic) */}
        <div className="space-y-2">
          <label className="text-sm font-bold text-[#202224] flex items-center gap-2">
            <Users className="w-4 h-4 text-gray-400" />
            Nhóm quyền hạn
          </label>
          <select
            name="roleId"
            className="flex h-11 w-full rounded-xl border border-[#D5D5D5] bg-white px-4 py-2 text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-[#4880FF] focus:border-transparent appearance-none"
            value={formData.roleId || ""}
            onChange={handleChange}
            disabled={formData.role === "ADMIN"}
          >
            <option value="">— Chọn nhóm quyền —</option>
            {roles.map((role: any) => (
              <option key={role.id} value={role.id}>{role.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Status Select */}
      <div className="space-y-2">
        <label className="text-sm font-bold text-[#202224] flex items-center gap-2">
          <Settings className="w-4 h-4 text-gray-400" />
          Trạng thái tài khoản
        </label>
        <select
          name="isActive"
          className="flex h-11 w-full rounded-xl border border-[#D5D5D5] bg-white px-4 py-2 text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-[#4880FF] focus:border-transparent appearance-none"
          value={String(formData.isActive)}
          onChange={handleChange}
        >
          <option value="true">Đang hoạt động</option>
          <option value="false">Bị khóa / Ngừng hoạt động</option>
        </select>
      </div>
    </div>
  );
}
