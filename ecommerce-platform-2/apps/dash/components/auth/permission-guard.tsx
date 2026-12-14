"use client";

import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PermissionGuardProps {
  children: React.ReactNode;
  permission?: string;
  permissions?: string[];
  requireAll?: boolean;
  fallback?: React.ReactNode;
}

export function PermissionGuard({ 
  children, 
  permission, 
  permissions,
  requireAll,
  fallback 
}: PermissionGuardProps) {
  const { checkPermission, isLoading, data: user } = useAuth();
  const router = useRouter();

  if (isLoading) {
    return (
      <div className="flex h-[400px] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#4880FF]" />
      </div>
    );
  }

  // If not logged in, useAuth usually handles redirect, but let's be safe
  if (!user) {
    return null;
  }

  let hasPermission = true;

  if (permission) {
    hasPermission = checkPermission(permission);
  } else if (permissions && permissions.length > 0) {
    if (requireAll) {
      hasPermission = permissions.every(p => checkPermission(p));
    } else {
      hasPermission = permissions.some(p => checkPermission(p));
    }
  }

  if (!hasPermission) {
    if (fallback) return <>{fallback}</>;

    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] p-8 text-center animate-in fade-in zoom-in duration-300">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-6">
          <ShieldAlert className="w-10 h-10 text-red-500" />
        </div>
        <h1 className="text-2xl font-black text-[#202224] mb-2">Truy cập bị từ chối</h1>
        <p className="text-gray-500 font-medium max-w-md mb-8">
          Bạn không có quyền truy cập vào trang này. Vui lòng liên hệ quản trị viên nếu bạn tin rằng đây là một sai sót.
        </p>
        <Button 
          onClick={() => router.push("/")}
          className="rounded-xl px-8"
        >
          Quay lại trang chủ
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}
