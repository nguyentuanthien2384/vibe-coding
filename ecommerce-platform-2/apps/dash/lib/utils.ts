import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getFullImageUrl(url: string | null | undefined) {
  if (!url) return "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80"; // Fallback to a generic product image
  if (url.startsWith("http") || url.startsWith("data:")) return url;

  const backendOrigin = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1').split('/api/v1')[0];

  // Handle path from upload controller: /uploads/filename
  if (url.startsWith("/uploads")) {
    return `${backendOrigin}${url}`;
  }

  // Handle direct filename or other paths
  return `${backendOrigin}/uploads/${url.startsWith("/") ? url.slice(1) : url}`;
}

interface AxiosErrorLike {
  response?: {
    data?: {
      message?: string | string[];
    };
  };
  message?: string;
}

export function getErrorMessage(error: unknown, fallback = "Có lỗi xảy ra"): string {
  const err = error as AxiosErrorLike | null | undefined;
  const msg = err?.response?.data?.message;
  if (Array.isArray(msg)) {
    return msg.filter(Boolean).join(", ") || fallback;
  }
  if (typeof msg === "string" && msg.trim()) {
    return msg;
  }
  if (typeof err?.message === "string" && err.message.trim()) {
    return err.message;
  }
  return fallback;
}
