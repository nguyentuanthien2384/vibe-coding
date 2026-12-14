export interface PermissionItem {
  key: string;
  label: string;
}

export interface PermissionGroup {
  name: string;
  items: PermissionItem[];
}

export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    name: "Đơn hàng",
    items: [
      { key: "VIEW_ORDERS", label: "Xem danh sách đơn hàng" },
      { key: "UPDATE_ORDER_STATUS", label: "Cập nhật trạng thái đơn hàng" },
      { key: "MANAGE_PAYMENTS", label: "Quản lý thanh toán" },
      { key: "EXPORT_REPORTS", label: "Xuất báo cáo đơn hàng" },
    ],
  },
  {
    name: "Sản phẩm & Danh mục",
    items: [
      { key: "VIEW_PRODUCTS", label: "Xem sản phẩm" },
      { key: "MANAGE_PRODUCTS", label: "Thêm / Sửa / Xóa sản phẩm" },
      { key: "VIEW_CATEGORIES", label: "Xem danh mục" },
      { key: "MANAGE_CATEGORIES", label: "Quản lý danh mục" },
    ],
  },
  {
    name: "Khách hàng & Nhân sự",
    items: [
      { key: "VIEW_CUSTOMERS", label: "Xem khách hàng" },
      { key: "MANAGE_CUSTOMERS", label: "Quản lý & Khóa khách hàng" },
      { key: "VIEW_STAFF", label: "Xem danh sách nhân viên" },
      { key: "MANAGE_STAFF_PERMISSIONS", label: "Phân quyền nhân viên & Vai trò" },
    ],
  },
  {
    name: "Blog & Tin tức",
    items: [
      { key: "VIEW_POSTS", label: "Xem bài viết blog" },
      { key: "MANAGE_POSTS", label: "Viết / Sửa / Xóa bài viết & Thẻ" },
    ],
  },
  {
    name: "Cấu hình & Hệ thống",
    items: [
      { key: "MANAGE_SETTINGS", label: "Truy cập cấu hình hệ thống" },
      { key: "MANAGE_GENERAL_SETTINGS", label: "Cấu hình chung & Liên hệ" },
      { key: "MANAGE_BANNERS", label: "Quản lý Banner" },
      { key: "MANAGE_NAVIGATION", label: "Quản lý Điều hướng" },
      { key: "MANAGE_SEO", label: "Cấu hình SEO" },
      { key: "MANAGE_SMTP", label: "Cấu hình Email (SMTP)" },
      { key: "MANAGE_POINTS", label: "Quản lý Điểm thưởng" },
      { key: "MANAGE_PAYMENT_SETTINGS", label: "Cấu hình Thanh toán" },
      { key: "MANAGE_COUPONS", label: "Quản lý Mã giảm giá" },
      { key: "MANAGE_SHIPPING", label: "Quản lý Vận chuyển" },
    ],
  },
];

export const ALL_PERMISSION_KEYS = PERMISSION_GROUPS.flatMap((group) =>
  group.items.map((item) => item.key),
);

