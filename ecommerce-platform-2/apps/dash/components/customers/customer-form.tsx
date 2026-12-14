"use client";

import React from "react";
import { User, Camera } from "lucide-react";
import { Input } from "@/components/ui/input";

interface CustomerFormProps {
  formData: {
    fullName: string;
    email: string;
    phone: string;
    password?: string;
    status: string;
    role: string;
    avatar?: string;
    internalNotes?: string;
  };
  setFormData: (data: any) => void;
  isEdit?: boolean;
}

export function CustomerForm({ formData, setFormData, isEdit }: CustomerFormProps) {
  return (
    <div className="space-y-6">
      {/* Avatar Upload Placeholder */}
      <div className="flex flex-col items-center justify-center py-4">
        <div className="relative group cursor-pointer">
          <div className="w-24 h-24 rounded-full bg-[#F1F4F9] border-2 border-dashed border-[#4880FF] flex items-center justify-center text-[#4880FF] overflow-hidden">
            {formData.avatar ? (
              <img src={formData.avatar} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <User className="w-10 h-10 opacity-30" />
            )}
          </div>
          <div className="absolute inset-0 bg-black/20 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Camera className="w-6 h-6 text-white" />
          </div>
        </div>
        <p className="text-xs text-gray-400 font-bold mt-2 uppercase tracking-widest">Ảnh đại diện tự động</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-[#202224] ml-1">Họ và tên</label>
          <Input
            placeholder="Nhập họ và tên..."
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            className="h-12 rounded-xl"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224] ml-1">Email</label>
            <Input
              type="email"
              placeholder="name@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="h-12 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224] ml-1">Số điện thoại</label>
            <Input
              placeholder="09xx xxx xxx"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="h-12 rounded-xl"
            />
          </div>
        </div>

        {!isEdit && (
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224] ml-1">Mật khẩu</label>
            <Input
              type="password"
              placeholder="Nhập mật khẩu..."
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="h-12 rounded-xl"
            />
            <p className="text-[10px] text-gray-400 font-semibold px-1">
              * Mật khẩu phải có ít nhất 6 ký tự, bao gồm chữ hoa, chữ thường và số.
            </p>
          </div>
        )}

        {formData.role !== "GUEST" && (
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224] ml-1">Ghi chú nội bộ</label>
            <textarea
              placeholder="Ghi chú về khách hàng (chỉ Admin thấy)..."
              value={formData.internalNotes}
              onChange={(e) => setFormData({ ...formData, internalNotes: e.target.value })}
              className="w-full h-24 rounded-xl border border-[#D5D5D5] bg-white p-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#4880FF] focus:border-transparent resize-none"
            />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224] ml-1">Vai trò</label>
            <select
              className="w-full h-12 rounded-xl border border-[#D5D5D5] bg-white px-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#4880FF] focus:border-transparent appearance-none"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              disabled={isEdit}
            >
              <option value="CUSTOMER">Khách hàng</option>
              <option value="GUEST">Khách vãng lai</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224] ml-1">Trạng thái</label>
            <select
              className="w-full h-12 rounded-xl border border-[#D5D5D5] bg-white px-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#4880FF] focus:border-transparent appearance-none"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="ACTIVE">Hoạt động</option>
              <option value="INACTIVE">Bị khóa</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
