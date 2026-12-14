// ============================================================
// Shared Type Definitions — aligned with Backend API Contract
// Source: .docs/backend-plans/home-plan.md
// ============================================================

export interface Banner {
  id: number;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  linkUrl: string | null;
  position: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  iconUrl: string | null;
  _count?: {
    products: number;
  };
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  salePrice: number | null;
  stock: number;
  imageUrl: string;
  salesCount: number;
  discountBadge?: string; // derived on frontend from salePrice
}

export interface ProductDetail extends Product {
  shortDescription: string | null;
  longDescription: string | null;
  galleryUrls: string[] | null;
  category?: Category;
}

export interface SearchSuggestProduct {
  id: number;
  name: string;
  slug: string;
  price: number;
  salePrice: number | null;
  imageUrl: string;
  categoryName: string;
}

// ============================================================
// API Response Wrappers
// ============================================================

export interface ApiResponse<T> {
  data: T;
}

export interface ProductsMeta {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
  minPrice?: number;
  maxPrice?: number;
}

export interface PaginatedResponse<T> {
  data: T;
  meta: ProductsMeta;
}

// ============================================================
// Cart Type Definitions
// ============================================================

export interface CartItem {
  id: number;
  productId: number;
  name: string;
  imageUrl: string;
  price: number;
  salePrice: number | null;
  quantity: number;
  subtotal: number;
  stock: number;
}

export interface Cart {
  id: number | null;
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
  shippingFee: number;
}


// ============================================================
// Checkout & Order Types
// ============================================================

export interface ShippingMethod {
  id: number;
  name: string;
  price: number;
  estimatedDays: string;
}

export interface CouponValidationResult {
  isValid: boolean;
  discountAmount: number;
  type: 'FIXED' | 'PERCENTAGE';
  code: string;
}

export interface CreateOrderPayload {
  customerInfo: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
  };
  items: Array<{
    productId: number;
    quantity: number;
  }>;
  shippingMethodId: number;
  couponCode?: string;
  paymentMethod: 'COD' | 'QR_CODE';
  notes?: string;
  usePoints?: boolean;
  pointsToUse?: number;
}

export interface OrderResponse {
  id: number;
  orderCode: string;
  totalAmount: number;
  paymentUrl: string | null;
}

// ============================================================
// Address Types
// ============================================================

export interface Address {
  id: number;
  fullName: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  addressDetail: string;
  isDefault: boolean;
}

export type CreateAddressPayload = Omit<Address, 'id'>;
export type UpdateAddressPayload = Partial<CreateAddressPayload>;

export interface Post {
  id: number;
  title: string;
  slug: string;
  content?: any;
  thumbnail: string | null;
  publishedAt: string | null;
  category: { name: string; slug: string } | null;
  tags: Array<{ name: string; slug: string }>;
  author: { fullName: string } | null;
}

