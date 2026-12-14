import { Metadata } from "next";
import { StaffDetailClient } from "@/components/staff/staff-detail-client";

export const metadata: Metadata = {
  title: "Chi tiết nhân viên | TechBite Dashboard",
  description: "Thông tin chi tiết và quyền hạn nhân viên",
};

export default async function StaffDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  return <StaffDetailClient staffId={resolvedParams.id} />;
}
