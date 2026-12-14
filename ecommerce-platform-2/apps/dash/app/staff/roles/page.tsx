import { Metadata } from "next";
import { RolesClient } from "@/components/staff/roles-client";
import { PermissionGuard } from "@/components/auth/permission-guard";

export const metadata: Metadata = {
  title: "Quản lý nhóm quyền | TechBite Dashboard",
  description: "Định nghĩa các vai trò và quyền hạn trong hệ thống",
};

export default function RolesPage() {
  return (
    <PermissionGuard permission="MANAGE_STAFF_PERMISSIONS">
      <RolesClient />
    </PermissionGuard>
  );
}
