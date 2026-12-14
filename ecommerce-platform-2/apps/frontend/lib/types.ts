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
  parentId?: number | null;
  children?: Category[];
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
  salesCount?: number;
  discountBadge?: string;
}

export interface ProductDetail extends Product {
  shortDescription: string | Record<string, unknown> | null;
  longDescription: string | Record<string, unknown> | null;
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

export interface PostsMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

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

export interface PointTransactionItem {
  id: string;
  type: 'EARN' | 'SPEND' | 'REFUND' | 'ADMIN_ADJ';
  points: number;
  balance: number;
  description: string;
  createdAt: string;
}

export interface UserPointsInfo {
  currentPoints: number;
  balanceInCurrency: number;
  exchangeRate: number;
  earnRate: number;
  maxUsagePercentage: number;
  history: PointTransactionItem[];
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  content?: Record<string, unknown> | string;
  thumbnail: string | null;
  publishedAt: string | null;
  category: { name: string; slug: string } | null;
  tags: Array<{ name: string; slug: string }>;
  author: { fullName: string } | null;
}
