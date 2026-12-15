"use client";

import React, { useState } from "react";
import {
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Eye,
  Calendar,
  CreditCard,
  Truck,
  MoreHorizontal,
  ArrowRight,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import {
  useOrders,
  Order,
  OrderStatus,
  PaymentStatus,
  ORDER_TRANSITIONS,
  useUpdateOrderStatus,
  useUpdatePaymentStatus,
  exportOrders,
} from "@/hooks/use-orders";
import { useAuth } from "@/hooks/use-auth";
import { useDebounce } from "@/hooks/use-debounce";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export function OrderClient() {
  const { checkPermission } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 500);
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<OrderStatus | "">("");
  const [newPaymentStatus, setNewPaymentStatus] = useState<PaymentStatus | "">("");
  const [updateNote, setUpdateNote] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const updateStatusMutation = useUpdateOrderStatus();
  const updatePaymentStatusMutation = useUpdatePaymentStatus();

  const { data: ordersData, isLoading, isError } = useOrders({
    page,
    limit: 10,
    search: debouncedSearch,
    status: statusFilter === "all" ? undefined : statusFilter,
    paymentStatus: paymentFilter === "all" ? undefined : paymentFilter,
  });

  const orders = ordersData?.data || [];
  const meta = ordersData?.meta || { total: 0, totalPages: 0 };

  const getOrderStatusVariant = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING: return "warning";
      case OrderStatus.CONFIRMED: return "info";
      case OrderStatus.PROCESSING: return "info";
      case OrderStatus.SHIPPING: return "info";
      case OrderStatus.DELIVERED: return "success";
      case OrderStatus.CANCELLED: return "danger";
      case OrderStatus.RETURNED: return "danger";
      default: return "neutral";
    }
  };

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

  const handleOpenStatusModal = (order: Order) => {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setNewPaymentStatus(order.paymentStatus);
    setTrackingNumber(order.trackingNumber || "");
    setUpdateNote("");
    setIsStatusModalOpen(true);
  };

  const handleUpdateStatus = async () => {
    if (!selectedOrder || !newStatus || !newPaymentStatus) return;

    const statusChanged = newStatus !== selectedOrder.status;
    const paymentChanged = newPaymentStatus !== selectedOrder.paymentStatus;
    if (!statusChanged && !paymentChanged) {
      setIsStatusModalOpen(false);
      return;
    }

    try {
      if (statusChanged && checkPermission("UPDATE_ORDER_STATUS")) {
        await updateStatusMutation.mutateAsync({
          id: selectedOrder.id,
          status: newStatus as OrderStatus,
          note: updateNote || undefined,
          trackingNumber: trackingNumber || undefined,
        });
      }

      if (paymentChanged && checkPermission("MANAGE_PAYMENTS")) {
        await updatePaymentStatusMutation.mutateAsync({
          id: selectedOrder.id,
          status: newPaymentStatus as PaymentStatus,
        });
      }

      setIsStatusModalOpen(false);
      setUpdateNote("");
      setTrackingNumber("");
    } catch {
      // Error toast is handled by mutation onError
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportOrders({
        search: debouncedSearch,
        status: statusFilter === "all" ? undefined : statusFilter,
        paymentStatus: paymentFilter === "all" ? undefined : paymentFilter,
      });
      toast.success("Báo cáo đã được tải xuống");
    } catch {
      // Error toast already emitted in exportOrders
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#202224]">Quản lý đơn hàng</h1>
          <p className="text-xs md:text-sm text-gray-500 font-semibold mt-0.5">Theo dõi và cập nhật trạng thái đơn hàng của khách hàng</p>
        </div>
        {checkPermission("EXPORT_REPORTS") && (
          <Button
            className="w-full md:w-auto gap-2"
            onClick={handleExport}
            disabled={isExporting}
          >
            {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calendar className="w-4 h-4" />}
            {isExporting ? "Đang xử lý..." : "Xuất báo cáo"}
          </Button>
        )}
      </div>

      {/* Content Container */}
      <div className="bg-white rounded-2xl border border-[#F1F4F9] shadow-sm overflow-hidden flex flex-col">
        {/* Filter Bar */}
        <div className="p-4 border-b border-[#F1F4F9] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
            <div className="relative w-full md:w-72 group">
              <Input
                placeholder="Tìm mã đơn, tên khách..."
                className="w-full pl-9"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-[#4880FF] transition-colors" />
            </div>
            <div className="relative w-full md:w-44 group">
              <Truck className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-[#4880FF] transition-colors" />
              <select
                className="flex h-10 w-full rounded-xl border border-[#D5D5D5] bg-white pl-10 pr-4 py-2 text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-[#4880FF] focus:border-transparent appearance-none"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">Trạng thái đơn</option>
                {Object.values(OrderStatus).map(status => (
                  <option key={status} value={status}>{getOrderStatusLabel(status)}</option>
                ))}
              </select>
            </div>
            <div className="relative w-full md:w-44 group">
              <CreditCard className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-[#4880FF] transition-colors" />
              <select
                className="flex h-10 w-full rounded-xl border border-[#D5D5D5] bg-white pl-10 pr-4 py-2 text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-[#4880FF] focus:border-transparent appearance-none"
                value={paymentFilter}
                onChange={(e) => {
                  setPaymentFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">Thanh toán</option>
                {Object.values(PaymentStatus).map(status => (
                  <option key={status} value={status}>{getPaymentStatusLabel(status)}</option>
                ))}
              </select>
            </div>
          </div>

          <p className="text-sm text-gray-400 font-bold tracking-wider">
            {meta.total} đơn hàng
          </p>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto min-h-[400px] relative">
          {isLoading && (
            <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 border-4 border-[#4880FF] border-t-transparent rounded-full animate-spin"></div>
                <p className="text-sm font-bold text-[#4880FF]">Đang tải dữ liệu...</p>
              </div>
            </div>
          )}

          {isError && (
            <div className="p-20 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-[#F93C650D] text-[#F93C65] rounded-full flex items-center justify-center mb-4">
                <Filter className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-[#202224]">Có lỗi xảy ra</h3>
              <p className="text-gray-400 font-semibold mt-1">Không thể tải danh sách đơn hàng. Vui lòng thử lại sau.</p>
            </div>
          )}

          {!isLoading && !isError && orders.length === 0 && (
            <div className="p-20 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-[#4880FF0D] text-[#4880FF] rounded-full flex items-center justify-center mb-4">
                <Truck className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-[#202224]">Không tìm thấy đơn hàng</h3>
              <p className="text-gray-400 font-semibold mt-1">Thử thay đổi bộ lọc hoặc tìm kiếm khác.</p>
            </div>
          )}

          {!isError && orders.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mã đơn</TableHead>
                  <TableHead>Khách hàng</TableHead>
                  <TableHead>Tổng tiền</TableHead>
                  <TableHead>Thời gian</TableHead>
                  <TableHead>Thanh toán</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order: Order) => (
                  <TableRow key={order.id} className="group hover:bg-[#F9FAFB]/50">
                    <TableCell>
                      <span className="text-[#4880FF] font-extrabold">{order.orderCode}</span>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm font-bold text-[#202224]">{order.customerName}</p>
                        <p className="text-xs text-gray-400 font-semibold">{order.customerEmail}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-extrabold text-[#202224]">
                        {order.totalAmount.toLocaleString()}đ
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-[#202224]">
                          {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                        </span>
                        <span className="text-xs text-gray-400 font-semibold">
                          {new Date(order.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getPaymentStatusVariant(order.paymentStatus)}>
                        {getPaymentStatusLabel(order.paymentStatus)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getOrderStatusVariant(order.status)}>
                        {getOrderStatusLabel(order.status)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/orders/${order.id}`}>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="hover:text-[#4880FF] hover:bg-[#4880FF0D] rounded-xl font-bold gap-2"
                          >
                            Chi tiết
                            <ArrowRight className="w-4 h-4" />
                          </Button>
                        </Link>
                        {(checkPermission("UPDATE_ORDER_STATUS") || checkPermission("MANAGE_PAYMENTS")) && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="hover:bg-[#F1F4F9] rounded-xl"
                            onClick={() => handleOpenStatusModal(order)}
                          >
                            <MoreHorizontal className="w-4 h-4 text-gray-400" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>

        {/* Pagination */}
        {orders.length > 0 && (
          <div className="px-4 py-3 bg-[#F9F9FB]/30 border-t border-[#F1F4F9] flex items-center justify-between">
            <p className="text-xs md:text-sm text-gray-400 font-bold tracking-wide">
              Hiển thị {(page - 1) * 10 + 1}-{Math.min(page * 10, meta.total)} của {meta.total} đơn hàng
            </p>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="icon"
                className="rounded-xl w-8 h-8"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="primary"
                size="icon"
                className="rounded-xl w-8 h-8"
              >
                {page}
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="rounded-xl w-8 h-8"
                onClick={() => setPage(p => Math.min(meta.totalPages, p + 1))}
                disabled={page === meta.totalPages || meta.totalPages === 0}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Quick Status Update Modal */}
      <Modal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        title="Cập nhật nhanh đơn hàng"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsStatusModalOpen(false)} className="rounded-xl">
              Hủy
            </Button>
            <Button
              onClick={handleUpdateStatus}
              disabled={updateStatusMutation.isPending || updatePaymentStatusMutation.isPending || !newStatus || !newPaymentStatus}
              className="rounded-xl px-8"
            >
              {updateStatusMutation.isPending || updatePaymentStatusMutation.isPending ? "Đang xử lý..." : "Cập nhật"}
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          {selectedOrder && (
            <div className="p-4 bg-[#F1F4F9] rounded-2xl flex items-center gap-4">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-[#4880FF] shadow-sm">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Đơn hàng</p>
                <p className="text-base font-black text-[#202224]">{selectedOrder.orderCode}</p>
                <p className="text-xs text-gray-400 font-semibold">{selectedOrder.customerName}</p>
              </div>
            </div>
          )}

          {selectedOrder?.note && (
            <div className="p-4 bg-[#FFF9EE] rounded-2xl border border-[#FEC53D33] flex gap-3">
              <AlertCircle className="w-5 h-5 text-[#FEC53D] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#856404] font-bold uppercase tracking-wider mb-1">Ghi chú từ khách hàng</p>
                <p className="text-sm text-[#856404] font-semibold leading-relaxed">
                  "{selectedOrder.note}"
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#202224] ml-1">Trạng thái đơn hàng</label>
              <select
                className="w-full h-14 rounded-2xl border-2 border-[#F1F4F9] bg-white px-5 text-base font-bold text-[#202224] appearance-none focus:outline-none focus:border-[#4880FF] transition-all disabled:opacity-50"
                value={newStatus}
                disabled={
                  !checkPermission("UPDATE_ORDER_STATUS") ||
                  !selectedOrder ||
                  ORDER_TRANSITIONS[selectedOrder.status].length === 0
                }
                onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
              >
                {selectedOrder &&
                  [selectedOrder.status, ...(ORDER_TRANSITIONS[selectedOrder.status] || [])].map((status) => (
                    <option key={status} value={status}>
                      {getOrderStatusLabel(status)}
                    </option>
                  ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-[#202224] ml-1">Trạng thái thanh toán</label>
              <select
                className="w-full h-14 rounded-2xl border-2 border-[#F1F4F9] bg-white px-5 text-base font-bold text-[#202224] appearance-none focus:outline-none focus:border-[#4880FF] transition-all disabled:opacity-50"
                value={newPaymentStatus}
                disabled={!checkPermission("MANAGE_PAYMENTS")}
                onChange={(e) => setNewPaymentStatus(e.target.value as PaymentStatus)}
              >
                {Object.values(PaymentStatus).map((status) => (
                  <option key={status} value={status}>
                    {getPaymentStatusLabel(status)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {newStatus === OrderStatus.SHIPPING && (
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
        </div>
      </Modal>
    </div>
  );
}
