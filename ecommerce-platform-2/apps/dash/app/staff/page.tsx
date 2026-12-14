import { Metadata } from "next";
import { StaffClient } from "@/components/staff/staff-client";
import { PermissionGuard } from "@/components/auth/permission-guard";

export const metadata: Metadata = {
  title: "Quản lý nhân viên | TechBite Dashboard",
  description: "Quản lý danh sách nhân viên và phân quyền hệ thống",
};

export default function StaffPage() {
  return (
    <PermissionGuard permissions={["VIEW_STAFF", "MANAGE_STAFF_PERMISSIONS"]}>
      <StaffClient />
    </PermissionGuard>
  );
}
