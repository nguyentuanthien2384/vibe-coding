import { Metadata } from "next";
import { StaffDetailClient } from "@/components/staff/staff-detail-client";
import { PermissionGuard } from "@/components/auth/permission-guard";

export const metadata: Metadata = {
  title: "Chi tiết nhân viên | TechBite Dashboard",
  description: "Thông tin chi tiết và quyền hạn nhân viên",
};

export default async function StaffDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  return (
    <PermissionGuard permissions={["VIEW_STAFF", "MANAGE_STAFF_PERMISSIONS"]}>
      <StaffDetailClient staffId={resolvedParams.id} />
    </PermissionGuard>
  );
}
