"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { Search, Package, ShoppingBag, Users, Loader2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDebounce } from "@/hooks/use-debounce";
import api from "@/lib/axios";
import { cn, getFullImageUrl } from "@/lib/utils";
import axios from "axios";

interface SearchOrderItem {
  id: number;
  orderCode: string;
  fullName: string;
  phone: string;
  totalAmount: number | string;
  orderStatus: string;
}

interface SearchProductItem {
  id: number;
  name: string;
  imageUrl?: string | null;
  price: number | string;
}

interface SearchUserItem {
  id: number;
  fullName: string;
  email: string;
  phone?: string | null;
  role: string;
}

interface SearchResults {
  orders: SearchOrderItem[];
  products: SearchProductItem[];
  users: SearchUserItem[];
}

export const GlobalSearch = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 400);
  const [results, setResults] = useState<SearchResults>({ orders: [], products: [], users: [] });
  const [isLoading, setIsLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const flatItems = useMemo(() => {
    const items: string[] = [];
    results.orders?.forEach((o) => items.push(`/orders/${o.id}`));
    results.products?.forEach((p) => items.push(`/products/${p.id}/edit`));
    results.users?.forEach((u) =>
      items.push(u.role === "CUSTOMER" ? `/customers/${u.id}` : `/staff/${u.id}`),
    );
    return items;
  }, [results]);

  // Focus input cleanly when dropdown opens
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    } else {
      setActiveIndex(-1);
    }
  }, [isOpen]);

  // Handle keyboard shortcut (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen(true);
      }
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  // Fetch search results with AbortController
  useEffect(() => {
    if (!isOpen) return;
    if (!debouncedQuery.trim()) {
      setResults({ orders: [], products: [], users: [] });
      setActiveIndex(-1);
      return;
    }

    const controller = new AbortController();
    const fetchResults = async () => {
      setIsLoading(true);
      try {
        const res = await api.get(`/search?q=${encodeURIComponent(debouncedQuery.trim())}`, {
          signal: controller.signal,
        });
        setResults(res.data?.data || { orders: [], products: [], users: [] });
        setActiveIndex(-1);
      } catch (error) {
        if (!axios.isCancel(error)) {
          console.error("Search error:", error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchResults();
    return () => controller.abort();
  }, [debouncedQuery, isOpen]);

  const handleNavigate = (path: string) => {
    setIsOpen(false);
    setQuery("");
    setActiveIndex(-1);
    router.push(path);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (flatItems.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? flatItems.length - 1 : prev - 1));
    } else if (e.key === "Enter" && activeIndex >= 0 && flatItems[activeIndex]) {
      e.preventDefault();
      handleNavigate(flatItems[activeIndex]);
    }
  };

  const isDebouncing = query.trim().length > 0 && query.trim() !== debouncedQuery.trim();
  const showLoading = isLoading || isDebouncing;
  const hasResults = results.orders.length > 0 || results.products.length > 0 || results.users.length > 0;

  return (
    <div className="relative w-full max-w-[480px] hidden sm:block" ref={containerRef}>
      {/* Search Input Trigger */}
      <div 
        className="relative flex items-center cursor-text"
        onClick={() => {
          setIsOpen(true);
        }}
      >
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#202224] opacity-40 w-4 h-4" />
        <div className="w-full h-9 bg-[#F5F6FA] border border-[#D5D5D5] rounded-full pl-10 pr-14 flex items-center text-[13px] text-gray-500 hover:border-[#4880FF] transition-colors">
          <span className="flex-1 truncate">{query || "Tìm kiếm... (Cmd+K)"}</span>
        </div>
        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <kbd className="hidden md:inline-flex items-center gap-1 bg-white border border-[#D5D5D5] rounded px-1.5 py-0.5 text-[10px] font-medium text-gray-500">
            <span className="text-[12px]">⌘</span>K
          </kbd>
        </div>
      </div>

      {/* Search Dropdown Modal */}
      {isOpen && (
        <div className="absolute top-0 left-0 w-full min-w-[500px] bg-white border border-[#E0E0E0] rounded-2xl shadow-2xl z-50 overflow-hidden transform transition-all">
          <div className="flex items-center p-3 border-b border-[#F1F4F9]">
            <Search className="w-5 h-5 text-gray-400 ml-2" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Nhập mã đơn, tên khách hàng, tên sản phẩm..."
              className="flex-1 bg-transparent border-none focus:outline-none focus:ring-0 px-4 text-[15px]"
            />
            {query && (
              <button 
                onClick={() => setQuery("")}
                className="p-1 hover:bg-gray-100 rounded-full mr-1 text-gray-400"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <kbd className="hidden md:inline-flex items-center gap-1 bg-gray-100 border border-gray-200 rounded px-2 py-1 text-[11px] font-medium text-gray-500 mr-2">
              ESC
            </kbd>
          </div>

          <div className="max-h-[60vh] overflow-y-auto bg-[#F8FAFC]">
            {!query ? (
              <div className="p-6 text-center text-sm text-gray-500">
                <Search className="w-10 h-10 mx-auto text-gray-300 mb-3" />
                <p>Gõ phím để tìm kiếm dữ liệu trên toàn hệ thống.</p>
                <div className="flex justify-center gap-2 mt-4">
                  <span className="text-xs bg-white border px-2 py-1 rounded shadow-sm text-gray-600">Đơn hàng</span>
                  <span className="text-xs bg-white border px-2 py-1 rounded shadow-sm text-gray-600">Sản phẩm</span>
                  <span className="text-xs bg-white border px-2 py-1 rounded shadow-sm text-gray-600">Khách hàng</span>
                </div>
              </div>
            ) : showLoading ? (
              <div className="p-8 text-center flex flex-col items-center justify-center">
                <Loader2 className="w-8 h-8 text-[#4880FF] animate-spin mb-3" />
                <p className="text-sm text-gray-500">Đang tìm kiếm...</p>
              </div>
            ) : !hasResults ? (
              <div className="p-8 text-center">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Search className="w-6 h-6 text-gray-400" />
                </div>
                <p className="text-sm font-medium text-gray-700">Không tìm thấy kết quả</p>
                <p className="text-xs text-gray-500 mt-1">Vui lòng thử lại với từ khoá khác.</p>
              </div>
            ) : (
              <div className="p-3 space-y-4">
                
                {/* Orders Section */}
                {results.orders?.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-2 flex items-center gap-2">
                      <ShoppingBag className="w-3.5 h-3.5" /> Đơn hàng
                    </h3>
                    <ul className="space-y-1">
                      {results.orders.map((order, idx) => {
                        const isSelected = activeIndex === idx;
                        return (
                        <li key={order.id}>
                          <button
                            onClick={() => handleNavigate(`/orders/${order.id}`)}
                            className={cn(
                              "w-full flex items-center justify-between p-2.5 hover:bg-white hover:shadow-sm rounded-lg transition-all text-left border border-transparent hover:border-gray-200 group",
                              isSelected && "bg-white shadow-sm border-[#4880FF]/40"
                            )}
                          >
                            <div>
                              <p className="text-[14px] font-medium text-gray-900 group-hover:text-[#4880FF] transition-colors">
                                {order.orderCode} <span className="text-gray-400 font-normal ml-1">- {order.fullName}</span>
                              </p>
                              <p className="text-[12px] text-gray-500 mt-0.5">{order.phone} • {Number(order.totalAmount).toLocaleString('vi-VN')} đ</p>
                            </div>
                            <span className={cn(
                              "text-[10px] px-2 py-1 rounded-full font-medium",
                              order.orderStatus === "PENDING" ? "bg-yellow-100 text-yellow-700" :
                              order.orderStatus === "DELIVERED" ? "bg-green-100 text-green-700" :
                              "bg-blue-100 text-blue-700"
                            )}>
                              {order.orderStatus}
                            </span>
                          </button>
                        </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {/* Products Section */}
                {results.products?.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-2 flex items-center gap-2 mt-4">
                      <Package className="w-3.5 h-3.5" /> Sản phẩm
                    </h3>
                    <ul className="space-y-1">
                      {results.products.map((product, idx) => {
                        const isSelected = activeIndex === (results.orders?.length || 0) + idx;
                        return (
                        <li key={product.id}>
                          <button
                            onClick={() => handleNavigate(`/products/${product.id}/edit`)}
                            className={cn(
                              "w-full flex items-center gap-3 p-2.5 hover:bg-white hover:shadow-sm rounded-lg transition-all text-left border border-transparent hover:border-gray-200 group",
                              isSelected && "bg-white shadow-sm border-[#4880FF]/40"
                            )}
                          >
                            <div className="w-10 h-10 rounded bg-gray-100 overflow-hidden flex-shrink-0">
                              <img 
                                src={getFullImageUrl(product.imageUrl)} 
                                alt={product.name} 
                                className="object-cover w-full h-full"
                                onError={(e) => {
                                  e.currentTarget.src = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80";
                                }}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[14px] font-medium text-gray-900 truncate group-hover:text-[#4880FF] transition-colors">
                                {product.name}
                              </p>
                              <p className="text-[12px] text-gray-500 mt-0.5">{Number(product.price).toLocaleString('vi-VN')} đ</p>
                            </div>
                          </button>
                        </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {/* Users Section */}
                {results.users?.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-2 flex items-center gap-2 mt-4">
                      <Users className="w-3.5 h-3.5" /> Người dùng
                    </h3>
                    <ul className="space-y-1">
                      {results.users.map((user, idx) => {
                        const isSelected =
                          activeIndex ===
                          (results.orders?.length || 0) + (results.products?.length || 0) + idx;
                        return (
                        <li key={user.id}>
                          <button
                            onClick={() => handleNavigate(user.role === 'CUSTOMER' ? `/customers/${user.id}` : `/staff/${user.id}`)}
                            className={cn(
                              "w-full flex items-center gap-3 p-2.5 hover:bg-white hover:shadow-sm rounded-lg transition-all text-left border border-transparent hover:border-gray-200 group",
                              isSelected && "bg-white shadow-sm border-[#4880FF]/40"
                            )}
                          >
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#4880FF] to-[#00B69B] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                              {user.fullName.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[14px] font-medium text-gray-900 truncate group-hover:text-[#4880FF] transition-colors">
                                {user.fullName} <span className="text-[11px] font-normal px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 ml-2">{user.role}</span>
                              </p>
                              <p className="text-[12px] text-gray-500 mt-0.5">{user.email} {user.phone ? `• ${user.phone}` : ''}</p>
                            </div>
                          </button>
                        </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

              </div>
            )}
          </div>
          
          {/* Footer of modal */}
          {query && hasResults && (
            <div className="p-2 border-t border-[#F1F4F9] bg-white text-center">
              <span className="text-[11px] text-gray-400">
                Hiển thị kết quả tìm kiếm tốt nhất. Nhấn <kbd className="bg-gray-100 border px-1 rounded mx-1">↑</kbd> <kbd className="bg-gray-100 border px-1 rounded mx-1">↓</kbd> để điều hướng.
              </span>
            </div>
          )}
        </div>
      )}

      {/* Overlay behind modal but scoped to screen */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/20 z-40" onClick={() => setIsOpen(false)} />
      )}
    </div>
  );
};
