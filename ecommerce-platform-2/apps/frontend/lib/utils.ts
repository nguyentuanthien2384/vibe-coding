export function formatPrice(price: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(price);
}

export function calculateDiscount(price: number, salePrice: number | null): string | null {
  if (!salePrice) return null;
  const discount = Math.round(((price - salePrice) / price) * 100);
  return `-${discount}%`;
}

export function getImageUrl(path: string | null | undefined): string {
  if (!path) return 'https://placehold.co/600x600?text=No+Image';
  
  if (path.startsWith('http')) return path;
  
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.split('/api/v1')[0] || 'http://localhost:3000';
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  
  return `${baseUrl}${cleanPath}`;
}
