import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getFullImageUrl(url: string | null | undefined) {
  if (!url) return "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80"; // Fallback to a generic product image
  if (url.startsWith("http")) return url;
  
  const backendOrigin = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1').split('/api/v1')[0];
  
  // Handle path from upload controller: /uploads/filename
  if (url.startsWith("/uploads")) {
    return `${backendOrigin}${url}`;
  }
  
  // Handle direct filename or other paths
  return `${backendOrigin}/uploads/${url.startsWith("/") ? url.slice(1) : url}`;
}
