"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  Printer,
  Download,
  Package,
  User,
  MapPin,
  CreditCard,
  CheckCircle2,
  Clock,
  Truck,
  AlertCircle,
  ChevronDown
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
import { Modal } from "@/components/ui/modal";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  useOrder,
  OrderStatus,
  PaymentStatus,
  ORDER_TRANSITIONS,
  useUpdateOrderStatus,
  useUpdatePaymentStatus,
} from "@/hooks/use-orders";
import { cn, getFullImageUrl } from "@/lib/utils";
import { Input } from "../ui/input";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";

interface PublicSettingsData {
  general?: { site_name?: string };
  info_seo?: { address?: string; hotline?: string; email?: string };
}

export function OrderDetailClient() {
  const { id } = useParams();
  const { checkPermission } = useAuth();
  const { data: order, isLoading, isError } = useOrder(id as string);
  const { data: publicSettings } = useQuery<PublicSettingsData>({
    queryKey: ["public-settings"],
    queryFn: async () => {
      const res = await api.get("/public/settings");
      return res.data?.data ?? res.data;
    },
  });
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | "">("");
  const [updateNote, setUpdateNote] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const updateStatusMutation = useUpdateOrderStatus();

  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState<PaymentStatus | "">("");
  const updatePaymentStatusMutation = useUpdatePaymentStatus();

  const handlePrint = () => {
    window.print();
  };

  const handleUpdateStatus = async () => {
    if (!selectedStatus || !id || !order || selectedStatus === order.status) return;
    try {
      await updateStatusMutation.mutateAsync({
        id: id as string,
        status: selectedStatus as OrderStatus,
        note: updateNote || undefined,
        trackingNumber: trackingNumber || undefined,
      });
      setIsStatusModalOpen(false);
      setUpdateNote("");
      setTrackingNumber("");
    } catch {
      // Error toast is handled by mutation onError
    }
  };

  const handleUpdatePaymentStatus = async () => {
    if (!selectedPaymentStatus || !id) return;
    try {
      await updatePaymentStatusMutation.mutateAsync({
        id: id as string,
        status: selectedPaymentStatus as PaymentStatus,
      });
      setIsPaymentModalOpen(false);
    } catch {
      // Error toast is handled by mutation onError
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#4880FF] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-bold text-[#4880FF]">Đang tải chi tiết đơn hàng...</p>
        </div>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="p-20 flex flex-col items-center justify-center text-center bg-white rounded-[24px]">
        <div className="w-16 h-16 bg-[#F93C650D] text-[#F93C65] rounded-full flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-[#202224]">Không tìm thấy đơn hàng</h3>
        <p className="text-gray-400 font-semibold mt-1">Đơn hàng không tồn tại hoặc có lỗi xảy ra.</p>
        <Link href="/orders">
          <Button variant="outline" className="mt-6">Quay lại danh sách</Button>
        </Link>
      </div>
    );
  }

  const getOrderStatusLabel = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING: return "Chờ xác nhận";
      case OrderStatus.CONFIRMED: return "Đã xác nhận";
      case OrderStatus.PROCESSING: return "Đang xử lý";
      case OrderStatus.SHIPPING: return "Đang giao";
      case OrderStatus.DELIVERED: return "Đã giao";
      case OrderStatus.CANCELLED: return "Đã hủy";
      case OrderStatus.RETURNED: return "Trả hàng";
      default: return status;
    }
  };

  const getPaymentStatusLabel = (status: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.PAID: return "Đã thanh toán";
      case PaymentStatus.UNPAID: return "Chưa thanh toán";
      case PaymentStatus.PENDING: return "Đang xử lý";
      case PaymentStatus.FAILED: return "Thất bại";
      case PaymentStatus.REFUNDED: return "Hoàn tiền";
      default: return status;
    }
  };

  const getPaymentStatusVariant = (status: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.PAID: return "success";
      case PaymentStatus.UNPAID: return "warning";
      case PaymentStatus.PENDING: return "info";
      case PaymentStatus.FAILED: return "danger";
      case PaymentStatus.REFUNDED: return "danger";
      default: return "neutral";
    }
  };

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING: return <Clock className="w-5 h-5" />;
      case OrderStatus.SHIPPING: return <Truck className="w-5 h-5" />;
      case OrderStatus.DELIVERED: return <CheckCircle2 className="w-5 h-5" />;
      default: return <Package className="w-5 h-5" />;
    }
  };

  const steps = [
    { status: OrderStatus.PENDING, label: "Đã đặt hàng" },
    { status: OrderStatus.CONFIRMED, label: "Đã xác nhận" },
    { status: OrderStatus.PROCESSING, label: "Đang xử lý" },
    { status: OrderStatus.SHIPPING, label: "Đang giao" },
    { status: OrderStatus.DELIVERED, label: "Hoàn thành" },
  ];

  const currentStepIndex = steps.findIndex(s => s.status === order.status);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-4">
          <Link href="/orders">
            <Button variant="ghost" size="icon" className="bg-white border border-[#F1F4F9] rounded-xl shadow-sm">
              <ArrowLeft className="w-5 h-5 text-[#202224]" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#202224]">Chi tiết đơn hàng {order.orderCode}</h1>
            <p className="text-sm text-gray-500 font-semibold mt-0.5">Đặt ngày {new Date(order.createdAt).toLocaleDateString('vi-VN')}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            className="gap-2 bg-white border-[#F1F4F9] rounded-xl shadow-sm font-bold"
            onClick={handlePrint}
          >
            <Printer className="w-4 h-4" />
            In hóa đơn
          </Button>
          {checkPermission('UPDATE_ORDER_STATUS') && (ORDER_TRANSITIONS[order.status]?.length ?? 0) > 0 && (
            <Button
              className="gap-2 rounded-xl shadow-lg shadow-[#4880FF20] font-bold"
              onClick={() => {
                setSelectedStatus(ORDER_TRANSITIONS[order.status]?.[0] || order.status);
                setTrackingNumber(order.trackingNumber || "");
                setIsStatusModalOpen(true);
              }}
            >
              Cập nhật trạng thái
            </Button>
          )}
        </div>
      </div>

      {/* Invoice Layout for Printing */}
      <div className="invoice-container bg-white p-0 md:p-8 rounded-[24px] border border-[#F1F4F9] shadow-sm overflow-hidden">
        {/* Print Only Header */}
        <div className="hidden print:block mb-10 border-b-2 border-gray-100 pb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-black text-[#4880FF] mb-2 pl-1">
                {publicSettings?.general?.site_name || "TECHBITE SHOP"}
              </h1>
              <p className="text-sm text-gray-500 font-semibold">
                {publicSettings?.info_seo?.address || "123 Đường ABC, Quận 1, TP. HCM"}
              </p>
              <p className="text-sm text-gray-500 font-semibold">
                Hotline: {publicSettings?.info_seo?.hotline || "1900 1234"} | Email:{" "}
                {publicSettings?.info_seo?.email || "support@techbite.vn"}
              </p>
            </div>
            <div className="text-right">
              <h2 className="text-2xl font-bold text-[#202224] mb-1">HÓA ĐƠN BÁN HÀNG</h2>
              <p className="text-base font-extrabold text-[#4880FF]">#{order.orderCode}</p>
              <p className="text-sm text-gray-500 font-semibold mt-1">Ngày: {new Date(order.createdAt).toLocaleDateString('vi-VN')}</p>
            </div>
          </div>
        </div>

        {/* Journey Timeline - Hidden on print */}
        <div className="no-print mb-8">
          <div className="relative flex justify-between items-center max-w-4xl mx-auto">
            {/* Progress Line */}
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-[#F1F4F9] z-0"></div>
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-[#4880FF] z-0 transition-all duration-1000"
              style={{ width: `${(Math.max(0, currentStepIndex) / (steps.length - 1)) * 100}%` }}
            ></div>

            {/* Steps */}
            {steps.map((step, idx) => {
              const isCompleted = idx <= currentStepIndex;
              const isCurrent = idx === currentStepIndex;

              return (
                <div key={step.status} className="relative z-10 flex flex-col items-center gap-3">
                  <div className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500",
                    isCompleted ? "bg-[#4880FF] text-white shadow-lg shadow-[#4880FF40]" : "bg-white border-2 border-[#F1F4F9] text-gray-300"
                  )}>
                    {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : (idx + 1)}
                  </div>
                  <div className="text-center">
                    <p className={cn(
                      "text-[13px] font-bold",
                      isCompleted ? "text-[#202224]" : "text-gray-400"
                    )}>{step.label}</p>
                    {isCurrent && (
                      <span className="text-[10px] text-[#4880FF] font-extrabold uppercase tracking-tighter">Hiện tại</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Products List */}
            <div className="bg-white rounded-[24px] md:border border-[#F1F4F9] shadow-none md:shadow-sm overflow-hidden">
              <div className="p-6 border-b border-[#F1F4F9]">
                <h3 className="text-lg font-extrabold text-[#202224]">Danh sách sản phẩm</h3>
              </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sản phẩm</TableHead>
                  <TableHead>Đơn giá</TableHead>
                  <TableHead>Số lượng</TableHead>
                  <TableHead className="text-right">Thành tiền</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items.length > 0 ? order.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#F5F6FA] rounded-xl border border-[#E0E0E0] overflow-hidden">
                          {item.productImage && (
                            <img src={getFullImageUrl(item.productImage)} alt={item.productName} className="w-full h-full object-cover" />
                          )}
                        </div>
                        <p className="font-bold text-[#202224]">{item.productName}</p>
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold">{item.unitPrice.toLocaleString()}đ</TableCell>
                    <TableCell className="font-semibold text-center">{item.quantity}</TableCell>
                    <TableCell className="text-right font-extrabold text-[#202224]">{item.totalPrice.toLocaleString()}đ</TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-10 text-gray-400 font-semibold italic">Không có thông tin sản phẩm</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>

            <div className="p-6 border-t border-[#F1F4F9] bg-[#FAFBFC] print:bg-white">
              <div className="flex flex-col gap-3 max-w-xs ml-auto">
                <div className="flex justify-between items-center text-gray-500 font-semibold text-sm">
                  <span>Tạm tính:</span>
                  <span className="text-[#202224]">{order.subTotal.toLocaleString()}đ</span>
                </div>
                <div className="flex justify-between items-center text-gray-500 font-semibold text-sm">
                  <span>Phí giao hàng:</span>
                  <span className="text-[#202224] font-bold">+{order.shippingFee.toLocaleString()}đ</span>
                </div>
                {Number(order.discountAmount) > 0 && (
                  <div className="flex justify-between items-center text-[#F93C65] font-bold text-sm">
                    <span>Mã giảm giá:</span>
                    <span>-{Number(order.discountAmount).toLocaleString()}đ</span>
                  </div>
                )}
                {Number(order.pointsDiscount) > 0 && (
                  <div className="flex justify-between items-center text-[#F93C65] font-bold text-sm">
                    <span>Trừ điểm ({order.pointsSpent} điểm):</span>
                    <span>-{Number(order.pointsDiscount).toLocaleString()}đ</span>
                  </div>
                )}
                <div className="pt-4 mt-2 border-t border-[#F1F4F9] flex justify-between items-end">
                  <span className="font-extrabold text-[#202224]">Tổng cộng:</span>
                  <div className="text-right">
                    <span className="block text-2xl font-black text-[#4880FF] leading-none">{order.totalAmount.toLocaleString()}đ</span>
                  </div>
                </div>
              </div>
            </div>

            </div>

            {/* Detailed Status History Log */}
            {order.timeline && order.timeline.length > 0 && (
              <div className="bg-white p-6 rounded-[24px] border border-[#F1F4F9] shadow-none md:shadow-sm space-y-4 no-print">
                <h3 className="text-lg font-extrabold text-[#202224]">Lịch sử trạng thái</h3>
                <div className="space-y-3">
                  {order.timeline.map((entry, idx) => (
                    <div
                      key={`${entry.status}-${idx}`}
                      className="flex items-start justify-between gap-4 py-2 border-b last:border-b-0 border-[#F1F4F9]"
                    >
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-[#4880FF]">
                          {getOrderStatusLabel(entry.status)}
                        </span>
                        <p className="text-sm font-medium text-[#202224] mt-0.5">{entry.description}</p>
                      </div>
                      <span className="text-xs text-gray-400 whitespace-nowrap">
                        {new Date(entry.createdAt).toLocaleString("vi-VN")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Side Info */}
          <div className="space-y-8">
            {/* Note Card */}
            {order.note && (
              <div className="bg-[#FFF9EE] p-6 rounded-[24px] border border-[#FEC53D33] space-y-3 print:bg-white print:border-gray-200">
                <div className="flex items-center gap-3 text-[#FEC53D] print:text-gray-700">
                  <AlertCircle className="w-5 h-5" />
                  <h3 className="text-lg font-extrabold text-[#856404] print:text-gray-900">Ghi chú đơn hàng</h3>
                </div>
                <p className="text-sm text-[#856404] font-semibold leading-relaxed italic print:text-gray-600">
                  "{order.note}"
                </p>
              </div>
            )}

            {/* Customer Card */}
            <div className="bg-white p-6 rounded-[24px] border border-[#F1F4F9] shadow-none md:shadow-sm space-y-4">
              <div className="flex items-center gap-3 text-[#4880FF] no-print">
                <div className="w-10 h-10 bg-[#4880FF1A] rounded-xl flex items-center justify-center">
                  <User className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-extrabold text-[#202224]">Khách hàng</h3>
              </div>
              <div className="hidden print:block">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-3">Thông tin khách hàng</h3>
              </div>
              <div className="space-y-1">
                <p className="font-bold text-[#202224]">{order.customerName}</p>
                <p className="text-sm text-gray-500 font-semibold">{order.customerEmail}</p>
                <p className="text-sm text-gray-500 font-semibold">{order.customerPhone}</p>
              </div>
            </div>

            {/* Shipping Card */}
            <div className="bg-white p-6 rounded-[24px] border border-[#F1F4F9] shadow-none md:shadow-sm space-y-4">
              <div className="flex items-center gap-3 text-[#00B69B] no-print">
                <div className="w-10 h-10 bg-[#00B69B1A] rounded-xl flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-extrabold text-[#202224]">Vận chuyển</h3>
              </div>
              <div className="hidden print:block">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-3">Thông tin vận chuyển</h3>
              </div>
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Phương thức</p>
                  <p className="text-sm font-bold text-[#202224]">{order.shippingMethod}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Địa chỉ</p>
                  <p className="text-sm font-bold text-[#202224] leading-relaxed">{order.shippingAddress}</p>
                </div>
                {order.trackingNumber && (
                  <div>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Mã vận đơn</p>
                    <Badge variant="info" className="font-black tracking-widest uppercase">
                      {order.trackingNumber}
                    </Badge>
                  </div>
                )}
              </div>
            </div>

            {/* Payment Card */}
            <div className="bg-white p-6 rounded-[24px] border border-[#F1F4F9] shadow-none md:shadow-sm space-y-4">
              <div className="flex items-center gap-3 text-[#FEC53D] no-print">
                <div className="w-10 h-10 bg-[#FEC53D1A] rounded-xl flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-extrabold text-[#202224]">Thanh toán</h3>
              </div>
              <div className="hidden print:block">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-3">Thông tin thanh toán</h3>
              </div>
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Phương thức</p>
                  <p className="text-sm font-bold text-[#202224]">{order.paymentMethod}</p>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Trạng thái</p>
                    <Badge variant={getPaymentStatusVariant(order.paymentStatus)}>
                      {getPaymentStatusLabel(order.paymentStatus)}
                    </Badge>
                  </div>
                  {checkPermission('MANAGE_PAYMENTS') && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-[#4880FF] font-bold hover:bg-[#4880FF0D] rounded-xl no-print"
                      onClick={() => {
                        setSelectedPaymentStatus(order.paymentStatus);
                        setIsPaymentModalOpen(true);
                      }}
                    >
                      Thay đổi
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

      {/* Print Only Footer */}
        <div className="hidden print:block mt-20 border-t border-gray-100 pt-8 text-center">
          <p className="text-sm text-gray-400 font-semibold italic">Cảm ơn quý khách đã mua sắm tại TechBite Shop!</p>
          <div className="mt-10 flex justify-around">
            <div className="text-center">
              <p className="font-bold text-gray-900">Người lập phiếu</p>
              <p className="text-xs text-gray-400 mt-1">(Ký và ghi rõ họ tên)</p>
            </div>
            <div className="text-center">
              <p className="font-bold text-gray-900">Khách hàng</p>
              <p className="text-xs text-gray-400 mt-1">(Ký và ghi rõ họ tên)</p>
            </div>
          </div>
        </div>
      </div>

      {/* Status Update Modal */}
      <Modal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        title="Cập nhật trạng thái đơn hàng"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsStatusModalOpen(false)} className="rounded-xl">
              Hủy
            </Button>
            <Button
              onClick={handleUpdateStatus}
              disabled={updateStatusMutation.isPending || !selectedStatus || selectedStatus === order.status}
              className="rounded-xl px-8"
            >
              {updateStatusMutation.isPending ? "Đang cập nhật..." : "Xác nhận"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="p-4 bg-[#F1F4F9] rounded-2xl flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-[#4880FF] shadow-sm">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Đang cập nhật cho đơn hàng</p>
              <p className="text-base font-black text-[#202224]">{order.orderCode}</p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224] ml-1">Chọn trạng thái mới</label>
            <div className="relative group">
              <select
                className="w-full h-14 rounded-2xl border-2 border-[#F1F4F9] bg-white px-5 text-base font-bold text-[#202224] appearance-none focus:outline-none focus:border-[#4880FF] transition-all"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as OrderStatus)}
              >
                <option value="" disabled>-- Chọn trạng thái --</option>
                {(ORDER_TRANSITIONS[order.status] || []).map((status) => (
                  <option key={status} value={status}>
                    {getOrderStatusLabel(status)}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none group-focus-within:text-[#4880FF] transition-colors" />
            </div>
          </div>

          {selectedStatus === OrderStatus.SHIPPING && (
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#202224] ml-1">Mã vận đơn (Nếu có)</label>
              <Input
                placeholder="Nhập mã vận đơn..."
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                className="h-14 rounded-2xl"
              />
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224] ml-1">Ghi chú cập nhật</label>
            <textarea
              className="w-full min-h-[100px] rounded-2xl border-2 border-[#F1F4F9] bg-white px-5 py-4 text-base font-medium text-[#202224] focus:outline-none focus:border-[#4880FF] transition-all"
              placeholder="Nhập lý do hoặc thông tin bổ sung cho khách hàng..."
              value={updateNote}
              onChange={(e) => setUpdateNote(e.target.value)}
            />
          </div>

          <div className="p-4 bg-[#FFF9EE] rounded-2xl border border-[#FEC53D33] flex gap-3">
            <AlertCircle className="w-5 h-5 text-[#FEC53D] shrink-0 mt-0.5" />
            <p className="text-sm text-[#856404] font-medium leading-relaxed">
              Việc cập nhật trạng thái sẽ gửi thông báo email đến khách hàng. Hãy chắc chắn thông tin là chính xác.
            </p>
          </div>
        </div>
      </Modal>

      {/* Payment Status Update Modal */}
      <Modal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        title="Cập nhật thanh toán"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsPaymentModalOpen(false)} className="rounded-xl">
              Hủy
            </Button>
            <Button
              onClick={handleUpdatePaymentStatus}
              disabled={updatePaymentStatusMutation.isPending || !selectedPaymentStatus}
              className="rounded-xl px-8"
            >
              {updatePaymentStatusMutation.isPending ? "Đang cập nhật..." : "Xác nhận"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="p-4 bg-[#F1F4F9] rounded-2xl flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-[#FEC53D] shadow-sm">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Cập nhật thanh toán cho</p>
              <p className="text-base font-black text-[#202224]">{order.orderCode}</p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224] ml-1">Chọn trạng thái thanh toán</label>
            <div className="relative group">
              <select
                className="w-full h-14 rounded-2xl border-2 border-[#F1F4F9] bg-white px-5 text-base font-bold text-[#202224] appearance-none focus:outline-none focus:border-[#4880FF] transition-all"
                value={selectedPaymentStatus}
                onChange={(e) => setSelectedPaymentStatus(e.target.value as PaymentStatus)}
              >
                <option value="" disabled>-- Chọn trạng thái --</option>
                {Object.values(PaymentStatus).map((status) => (
                  <option key={status} value={status}>
                    {getPaymentStatusLabel(status)}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none group-focus-within:text-[#4880FF] transition-colors" />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
