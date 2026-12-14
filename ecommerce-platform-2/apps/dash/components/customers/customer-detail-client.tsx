"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  MapPin,
  ShoppingBag,
  User,
  Calendar,
  DollarSign,
  Package,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  CheckCircle2,
  Phone,
  FileText,
  X,
  Star
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell
} from "@/components/ui/table";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";
import { CustomerForm } from "./customer-form";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";

import {
  useCustomer,
  useUpdateCustomerStatus,
  useUpdateCustomer,
  useAddAddress,
  useAdjustCustomerPoints,
} from "@/hooks/use-customers";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, AlertCircle } from "lucide-react";

interface PointTransaction {
  id: number;
  type: "EARN" | "SPEND" | "REFUND" | "ADMIN_ADJ";
  points: number;
  balance: number;
  description: string;
  createdAt: string;
}

interface CustomerDetailClientProps {
  customerId: string;
}

export function CustomerDetailClient({ customerId }: CustomerDetailClientProps) {
  const { checkPermission } = useAuth();
  const { data, isLoading, isError } = useCustomer(customerId);
  const statusMutation = useUpdateCustomerStatus();
  const adjustPointsMutation = useAdjustCustomerPoints();

  const customer = data;

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPointsModalOpen, setIsPointsModalOpen] = useState(false);
  const [pointsDelta, setPointsDelta] = useState("");
  const [pointsReason, setPointsReason] = useState("");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    status: "ACTIVE",
    role: "CUSTOMER",
    avatar: "",
    internalNotes: ""
  });

  // Update formData when customer data is loaded
  React.useEffect(() => {
    if (customer) {
      setFormData({
        fullName: customer.profile.fullName,
        email: customer.profile.email,
        phone: customer.profile.phone,
        status: customer.profile.isActive ? "ACTIVE" : "INACTIVE",
        role: customer.profile.role,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(customer.profile.fullName)}&background=random&color=fff`,
        internalNotes: customer.profile.internalNotes || ""
      });
    }
  }, [customer]);

  const getOrderStatusVariant = (status: string) => {
    switch (status) {
      case "PENDING": return "warning";
      case "SHIPPING": return "info";
      case "DELIVERED": return "success";
      case "CANCELLED": return "danger";
      default: return "neutral";
    }
  };

  const getOrderStatusLabel = (status: string) => {
    switch (status) {
      case "PENDING": return "Chờ xác nhận";
      case "SHIPPING": return "Đang giao";
      case "DELIVERED": return "Đã giao";
      case "CANCELLED": return "Đã hủy";
      default: return status;
    }
  };

  const updateMutation = useUpdateCustomer();
  const addressMutation = useAddAddress();

  const [addressModalOpen, setAddressModalOpen] = React.useState(false);
  const [addressData, setAddressData] = React.useState({
    fullName: "",
    phone: "",
    province: "",
    district: "",
    ward: "",
    addressDetail: "",
    isDefault: false,
  });

  const handleSubmit = async () => {
    try {
      await updateMutation.mutateAsync({
        id: customer.profile.id,
        data: {
          fullName: formData.fullName,
          phone: formData.phone,
          email: formData.email,
          internalNotes: formData.internalNotes,
          isActive: formData.status === "ACTIVE",
        },
      });
      toast.success("Cập nhật thông tin thành công");
      setIsModalOpen(false);
    } catch {
      // Error toast is handled by mutation onError
    }
  };

  const handleAddAddress = async () => {
    try {
      await addressMutation.mutateAsync({
        customerId: customer.profile.id,
        data: addressData,
      });
      toast.success("Thêm địa chỉ thành công");
      setAddressModalOpen(false);
      setAddressData({
        fullName: "",
        phone: "",
        province: "",
        district: "",
        ward: "",
        addressDetail: "",
        isDefault: false,
      });
    } catch {
      // Error toast is handled by mutation onError
    }
  };

  const handleToggleStatus = async () => {
    if (!customer) return;
    try {
      const newStatus = !customer.profile.isActive;
      await statusMutation.mutateAsync({ id: customer.profile.id, isActive: newStatus });
    } catch {
      // Error toast is handled by mutation onError
    }
  };

  const handleAdjustPoints = async () => {
    if (!customer) return;
    const parsedPoints = parseInt(pointsDelta, 10);
    if (!Number.isInteger(parsedPoints) || parsedPoints === 0) {
      toast.error("Vui lòng nhập số điểm nguyên khác 0 (ví dụ: 500 hoặc -200)");
      return;
    }
    if (!pointsReason.trim()) {
      toast.error("Vui lòng nhập lý do điều chỉnh điểm");
      return;
    }
    try {
      await adjustPointsMutation.mutateAsync({
        userId: Number(customer.profile.id),
        points: parsedPoints,
        description: pointsReason.trim(),
      });
      setIsPointsModalOpen(false);
      setPointsDelta("");
      setPointsReason("");
    } catch {
      // Error toast is handled by mutation onError
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-8 p-8">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Skeleton className="lg:col-span-2 h-[400px] rounded-3xl" />
          <Skeleton className="h-[400px] rounded-3xl" />
        </div>
      </div>
    );
  }

  if (isError || !customer) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-[#202224]">Không tìm thấy khách hàng</h2>
        <p className="text-gray-500 mt-2">Dữ liệu khách hàng không tồn tại hoặc có lỗi xảy ra.</p>
        <Link href="/customers" className="mt-6">
          <Button variant="outline" className="rounded-xl">Quay lại danh sách</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/customers">
            <Button variant="outline" size="icon" className="rounded-xl border-[#F1F4F9] hover:bg-[#F1F4F9]">
              <ArrowLeft className="w-5 h-5 text-gray-500" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-extrabold tracking-tight text-[#202224]">{customer.profile.fullName}</h1>
              <Badge variant={customer.profile.isActive ? "success" : "danger"}>
                {customer.profile.isActive ? "Hoạt động" : "Bị khóa"}
              </Badge>
            </div>
            <p className="text-sm text-gray-500 font-semibold mt-1">ID Khách hàng: #{customer.profile.id}</p>
          </div>
        </div>
        {checkPermission("MANAGE_CUSTOMERS") && customer.profile.role !== "GUEST" && (
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              className="rounded-xl border-[#F1F4F9] hover:bg-[#4880FF0D] hover:text-[#4880FF] transition-all font-bold gap-2"
              onClick={() => setIsModalOpen(true)}
            >
              <Edit2 className="w-4 h-4" />
              Chỉnh sửa
            </Button>
            <Button 
              className={cn(
                "rounded-xl gap-2",
                customer.profile.isActive ? "bg-[#F93C65] hover:bg-[#F93C65]/90" : "bg-[#4AD991] hover:bg-[#4AD991]/90"
              )}
              onClick={handleToggleStatus}
              disabled={statusMutation.isPending}
            >
              {statusMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : customer.profile.isActive ? (
                <Trash2 className="w-4 h-4" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              {customer.profile.isActive ? "Khóa tài khoản" : "Mở khóa tài khoản"}
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Address List Card */}
          <div className="bg-white rounded-[24px] border border-[#F1F4F9] shadow-sm overflow-hidden">
            <div className="p-6 border-b border-[#F1F4F9] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#4880FF]" />
                <h3 className="text-lg font-bold text-[#202224]">Sổ địa chỉ</h3>
              </div>
              {checkPermission("MANAGE_CUSTOMERS") && customer.profile.role !== "GUEST" && (
                <Button 
                  variant="ghost" 
                  className="text-[#4880FF] font-bold hover:bg-[#4880FF0D]"
                  onClick={() => setAddressModalOpen(true)}
                >
                  Thêm địa chỉ mới
                </Button>
              )}
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {customer.addresses.length > 0 ? customer.addresses.map((address: any) => (
                <div
                  key={address.id}
                  className={cn(
                    "p-5 rounded-2xl border transition-all relative group",
                    address.isDefault ? "border-[#4880FF] bg-[#4880FF05]" : "border-[#F1F4F9] hover:border-gray-200"
                  )}
                >
                  {address.isDefault && (
                    <Badge className="absolute top-4 right-4 bg-[#4880FF] text-white text-[10px]">Mặc định</Badge>
                  )}
                  <div className="space-y-3">
                    <p className="font-bold text-[#202224]">{address.fullName}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                      <Phone className="w-4 h-4" />
                      {address.phone}
                    </div>
                    <div className="flex gap-2 text-sm text-gray-500 font-medium leading-relaxed">
                      <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{address.addressDetail}, {address.ward}, {address.district}, {address.province}</span>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="col-span-full py-10 text-center text-gray-400 font-semibold">
                  Chưa có địa chỉ nào được lưu.
                </div>
              )}
            </div>
          </div>

          {/* Order History Card */}
          <div className="bg-white rounded-[24px] border border-[#F1F4F9] shadow-sm overflow-hidden">
            <div className="p-6 border-b border-[#F1F4F9] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#4880FF]" />
                <h3 className="text-lg font-bold text-[#202224]">Lịch sử đơn hàng</h3>
              </div>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mã đơn</TableHead>
                    <TableHead>Tổng tiền</TableHead>
                    <TableHead>Thời gian</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead className="text-right">Hành động</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customer.orders.data.length > 0 ? customer.orders.data.map((order: any) => (
                    <TableRow key={order.id} className="hover:bg-[#F9FAFB]/50">
                      <TableCell className="font-bold text-[#4880FF]">{order.orderCode}</TableCell>
                      <TableCell className="font-bold text-[#202224]">{Number(order.totalAmount).toLocaleString()}đ</TableCell>
                      <TableCell className="text-gray-500 font-medium">
                        {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getOrderStatusVariant(order.orderStatus)}>
                          {getOrderStatusLabel(order.orderStatus)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/orders/${order.id}`}>
                          <Button variant="ghost" size="sm" className="font-bold text-[#4880FF] hover:bg-[#4880FF0D]">
                            Xem đơn
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={5} className="py-10 text-center text-gray-400 font-semibold">
                        Chưa có đơn hàng nào.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            <div className="p-6 bg-[#F9F9FB]/30 border-t border-[#F1F4F9] flex items-center justify-between">
              <p className="text-xs text-gray-400 font-bold tracking-wide">
                Hiển thị {customer.orders.data.length} trên {customer.orders.meta.total} đơn hàng
              </p>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" className="rounded-lg w-8 h-8 disabled:opacity-30" disabled>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="icon" className="rounded-lg w-8 h-8 disabled:opacity-30" disabled>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Side Column */}
        <div className="space-y-8">
          {/* Profile Summary Card */}
          <div className="bg-white rounded-[24px] border border-[#F1F4F9] shadow-sm overflow-hidden">
            <div className="p-8 flex flex-col items-center text-center border-b border-[#F1F4F9]">
              <div className="relative mb-4">
                <div className="w-24 h-24 rounded-full border-4 border-white shadow-lg bg-gradient-to-br from-[#4880FF] to-[#00B69B] flex items-center justify-center text-white text-2xl font-black">
                  {(customer.profile.fullName || "KH")
                    .split(" ")
                    .map((n: string) => n[0])
                    .join("")
                    .substring(0, 2)
                    .toUpperCase()}
                </div>
                <div
                  className={cn(
                    "absolute bottom-1 right-1 w-6 h-6 border-4 border-white rounded-full",
                    customer.profile.isActive ? "bg-[#4AD991]" : "bg-[#F93C65]"
                  )}
                ></div>
              </div>
              <h3 className="text-xl font-black text-[#202224]">{customer.profile.fullName}</h3>
              <p className="text-xs text-gray-500 font-semibold mt-1">{customer.profile.email}</p>
              <p className="text-xs text-gray-400 font-bold mt-1 uppercase tracking-wider">
                {customer.profile.role === "CUSTOMER" ? "Khách hàng thành viên" : "Khách vãng lai"}
              </p>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between p-4 bg-[#F1F4F9]/50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-[#4880FF] shadow-sm">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Tổng chi tiêu</p>
                    <p className="text-base font-black text-[#202224]">{customer.stats.totalSpent.toLocaleString()}đ</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between p-4 bg-[#F1F4F9]/50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-[#FEC53D] shadow-sm">
                    <Package className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Số đơn hàng</p>
                    <p className="text-base font-black text-[#202224]">{customer.orders.meta.total} đơn</p>
                  </div>
                </div>
              </div>
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-3 text-sm font-semibold text-[#202224]">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span>Tham gia: {new Date(customer.profile.createdAt).toLocaleDateString('vi-VN')}</span>
                </div>
                <div className="flex items-center gap-3 text-sm font-semibold text-[#202224]">
                  <User className="w-4 h-4 text-gray-400" />
                  <span>Vai trò: {customer.profile.role === 'CUSTOMER' ? 'Khách hàng' : 'Khách vãng lai'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Points Card */}
          {customer.profile.role !== "GUEST" && (
            <div className="bg-white rounded-[24px] border border-[#F1F4F9] shadow-sm overflow-hidden">
              <div className="p-6 border-b border-[#F1F4F9] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-[#FEC53D]" />
                  <h3 className="text-lg font-bold text-[#202224]">Điểm thưởng</h3>
                </div>
                {checkPermission("MANAGE_POINTS") && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-[#4880FF] font-bold hover:bg-[#4880FF0D]"
                    onClick={() => setIsPointsModalOpen(true)}
                  >
                    Điều chỉnh điểm
                  </Button>
                )}
              </div>
              <div className="p-6 space-y-4">
                <div className="p-4 bg-[#FFF9EE] border border-[#FEC53D33] rounded-2xl flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#856404]">
                    Số dư hiện tại
                  </span>
                  <span className="text-2xl font-black text-[#202224]">
                    {(customer.profile.points ?? 0).toLocaleString("vi-VN")} điểm
                  </span>
                </div>
                {Array.isArray(customer.pointTransactions) && customer.pointTransactions.length > 0 ? (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {(customer.pointTransactions as PointTransaction[]).map((tx) => {
                      const isPositive =
                        tx.type === "EARN" || tx.type === "REFUND" || (tx.type === "ADMIN_ADJ" && tx.points > 0);
                      return (
                        <div
                          key={tx.id}
                          className="flex items-start justify-between gap-3 p-3 rounded-xl bg-[#F9FAFB] border border-[#F1F4F9]"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#202224] truncate">{tx.description}</p>
                            <p className="text-[11px] text-gray-400">
                              {new Date(tx.createdAt).toLocaleDateString("vi-VN")}
                            </p>
                          </div>
                          <span
                            className={cn(
                              "text-xs font-extrabold whitespace-nowrap",
                              isPositive ? "text-[#00B69B]" : "text-[#F93C65]"
                            )}
                          >
                            {isPositive ? "+" : "-"}
                            {Math.abs(tx.points).toLocaleString("vi-VN")}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-center py-2 text-xs text-gray-400 font-semibold italic">
                    Chưa có giao dịch điểm thưởng.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Internal Notes Card */}
          {customer.profile.role !== "GUEST" && (
            <div className="bg-white rounded-[24px] border border-[#F1F4F9] shadow-sm overflow-hidden">
              <div className="p-6 border-b border-[#F1F4F9]">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#4880FF]" />
                  <h3 className="text-lg font-bold text-[#202224]">Ghi chú nội bộ</h3>
                </div>
              </div>
              <div className="p-6">
                {customer.profile.internalNotes ? (
                  <div className="p-4 bg-yellow-50/50 border border-yellow-100 rounded-2xl text-sm text-yellow-800 font-medium whitespace-pre-wrap leading-relaxed italic">
                    "{customer.profile.internalNotes}"
                  </div>
                ) : (
                  <p className="text-center py-4 text-gray-400 font-semibold text-sm italic">
                    Chưa có ghi chú nội bộ cho khách hàng này.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Edit Customer Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Chỉnh sửa thông tin khách hàng"
        footer={
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setIsModalOpen(false)} className="rounded-xl">
              Hủy
            </Button>
            <Button
              onClick={handleSubmit}
              className="rounded-xl px-8"
              disabled={updateMutation.isPending}
            >
              {updateMutation.isPending ? "Đang lưu..." : "Cập nhật"}
            </Button>
          </div>
        }
      >
        <CustomerForm formData={formData} setFormData={setFormData} isEdit={true} />
      </Modal>

      {/* Add Address Modal */}
      <Modal
        isOpen={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        title="Thêm địa chỉ mới"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#202224]">Họ tên người nhận</label>
              <Input
                placeholder="Nguyễn Văn A"
                value={addressData.fullName}
                onChange={(e) => setAddressData({ ...addressData, fullName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#202224]">Số điện thoại</label>
              <Input
                placeholder="09xx xxx xxx"
                value={addressData.phone}
                onChange={(e) => setAddressData({ ...addressData, phone: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#202224]">Tỉnh/Thành</label>
              <Input
                placeholder="Hà Nội"
                value={addressData.province}
                onChange={(e) => setAddressData({ ...addressData, province: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#202224]">Quận/Huyện</label>
              <Input
                placeholder="Cầu Giấy"
                value={addressData.district}
                onChange={(e) => setAddressData({ ...addressData, district: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#202224]">Phường/Xã</label>
              <Input
                placeholder="Dịch Vọng"
                value={addressData.ward}
                onChange={(e) => setAddressData({ ...addressData, ward: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">Địa chỉ chi tiết</label>
            <Input
              placeholder="Số nhà, tên đường..."
              value={addressData.addressDetail}
              onChange={(e) => setAddressData({ ...addressData, addressDetail: e.target.value })}
            />
          </div>
          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="isDefault"
              checked={addressData.isDefault}
              onChange={(e) => setAddressData({ ...addressData, isDefault: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 text-[#4880FF] focus:ring-[#4880FF]"
            />
            <label htmlFor="isDefault" className="text-sm font-medium text-gray-600">Đặt làm địa chỉ mặc định</label>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => setAddressModalOpen(false)}>Hủy</Button>
            <Button onClick={handleAddAddress} disabled={addressMutation.isPending}>
              {addressMutation.isPending ? "Đang lưu..." : "Lưu địa chỉ"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Adjust Points Modal */}
      <Modal
        isOpen={isPointsModalOpen}
        onClose={() => setIsPointsModalOpen(false)}
        title="Điều chỉnh điểm thưởng"
        footer={
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setIsPointsModalOpen(false)} className="rounded-xl">
              Hủy
            </Button>
            <Button
              onClick={handleAdjustPoints}
              disabled={adjustPointsMutation.isPending}
              className="rounded-xl px-8"
            >
              {adjustPointsMutation.isPending ? "Đang xử lý..." : "Xác nhận"}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="p-4 bg-[#F1F4F9] rounded-2xl flex items-center justify-between">
            <span className="text-sm font-bold text-gray-600">Điểm hiện có của {customer.profile.fullName}</span>
            <span className="text-lg font-black text-[#4880FF]">
              {(customer.profile.points ?? 0).toLocaleString("vi-VN")} điểm
            </span>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">
              Số điểm điều chỉnh (dương để cộng, âm để trừ)
            </label>
            <Input
              type="number"
              placeholder="VD: 500 hoặc -200"
              value={pointsDelta}
              onChange={(e) => setPointsDelta(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">Lý do điều chỉnh</label>
            <Input
              placeholder="VD: Bù điểm đơn hàng, thưởng CSKH..."
              value={pointsReason}
              onChange={(e) => setPointsReason(e.target.value)}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}

