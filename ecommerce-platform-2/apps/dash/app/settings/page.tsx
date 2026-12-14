import { SettingsClient } from "@/components/settings/settings-client";
import { PermissionGuard } from "@/components/auth/permission-guard";

export const metadata = {
  title: "Cấu hình hệ thống | DashStack",
  description: "Quản lý thiết lập website và hệ thống",
};

export default function SettingsPage() {
  return (
    <PermissionGuard permissions={['MANAGE_SETTINGS', 'MANAGE_BANNERS', 'MANAGE_GENERAL_SETTINGS', 'MANAGE_NAVIGATION', 'MANAGE_SEO', 'MANAGE_SMTP', 'MANAGE_POINTS', 'MANAGE_PAYMENT_SETTINGS']}>
      <SettingsClient />
    </PermissionGuard>
  );
}
