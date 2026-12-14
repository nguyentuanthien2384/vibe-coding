"use client";

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import api from "@/lib/axios";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { getErrorMessage } from "@/lib/utils";

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProfileModal({ isOpen, onClose }: ProfileModalProps) {
  const { data: user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"info" | "password">("info");
  
  const [infoForm, setInfoForm] = useState({
    fullName: "",
    phone: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user && isOpen) {
      setInfoForm({
        fullName: user.fullName || "",
        phone: user.phone || "",
      });
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setActiveTab("info");
    }
  }, [user, isOpen]);

  const handleUpdateInfo = async () => {
    if (!infoForm.fullName.trim()) {
      toast.error("Họ và tên không được để trống");
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        fullName: infoForm.fullName.trim(),
        ...(infoForm.phone.trim() ? { phone: infoForm.phone.trim() } : {}),
      };
      await api.patch("/auth/profile", payload);
      await queryClient.invalidateQueries({ queryKey: ["auth-me"] });
      toast.success("Cập nhật thông tin thành công");
      onClose();
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Có lỗi xảy ra khi cập nhật"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast.error("Vui lòng điền đầy đủ thông tin mật khẩu");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("Mật khẩu mới và xác nhận không khớp");
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error("Mật khẩu mới phải có ít nhất 6 ký tự");
      return;
    }

    setIsLoading(true);
    try {
      await api.post("/auth/change-password", {
        oldPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
        confirmPassword: passwordForm.confirmPassword,
      });
      toast.success("Đổi mật khẩu thành công, vui lòng đăng nhập lại");
      onClose();
      const frontendUrl = process.env.NEXT_PUBLIC_FRONTEND_URL || "http://localhost:4000";
      window.location.href = `${frontendUrl}/login`;
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Có lỗi xảy ra khi đổi mật khẩu"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Hồ sơ cá nhân"
      footer={
        <>
          <Button variant="outline" onClick={onClose} className="rounded-xl">
            Hủy
          </Button>
          {activeTab === "info" ? (
            <Button onClick={handleUpdateInfo} className="rounded-xl px-8" disabled={isLoading}>
              {isLoading ? "Đang lưu..." : "Lưu thông tin"}
            </Button>
          ) : (
            <Button onClick={handleChangePassword} className="rounded-xl px-8" disabled={isLoading}>
              {isLoading ? "Đang lưu..." : "Đổi mật khẩu"}
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-6">
        {/* Tabs */}
        <div className="flex items-center gap-4 border-b border-[#F1F4F9] pb-2">
          <button
            className={`pb-2 text-sm font-bold transition-colors relative ${
              activeTab === "info" ? "text-[#4880FF]" : "text-gray-400 hover:text-gray-600"
            }`}
            onClick={() => setActiveTab("info")}
          >
            Thông tin cá nhân
            {activeTab === "info" && (
              <span className="absolute bottom-[-9px] left-0 right-0 h-0.5 bg-[#4880FF] rounded-t-full" />
            )}
          </button>
          <button
            className={`pb-2 text-sm font-bold transition-colors relative ${
              activeTab === "password" ? "text-[#4880FF]" : "text-gray-400 hover:text-gray-600"
            }`}
            onClick={() => setActiveTab("password")}
          >
            Đổi mật khẩu
            {activeTab === "password" && (
              <span className="absolute bottom-[-9px] left-0 right-0 h-0.5 bg-[#4880FF] rounded-t-full" />
            )}
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === "info" ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#202224] ml-1">Email (Không thể thay đổi)</label>
              <Input
                value={user?.email || ""}
                disabled
                className="h-12 rounded-xl bg-gray-50 opacity-70"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#202224] ml-1">Họ và tên</label>
              <Input
                placeholder="Nhập họ và tên..."
                value={infoForm.fullName}
                onChange={(e) => setInfoForm({ ...infoForm, fullName: e.target.value })}
                className="h-12 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#202224] ml-1">Số điện thoại</label>
              <Input
                placeholder="Nhập số điện thoại..."
                value={infoForm.phone}
                onChange={(e) => setInfoForm({ ...infoForm, phone: e.target.value })}
                className="h-12 rounded-xl"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#202224] ml-1">Mật khẩu hiện tại</label>
              <Input
                type="password"
                placeholder="Nhập mật khẩu hiện tại..."
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                className="h-12 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#202224] ml-1">Mật khẩu mới</label>
              <Input
                type="password"
                placeholder="Nhập mật khẩu mới..."
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                className="h-12 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#202224] ml-1">Xác nhận mật khẩu mới</label>
              <Input
                type="password"
                placeholder="Nhập lại mật khẩu mới..."
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                className="h-12 rounded-xl"
              />
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
