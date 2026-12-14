import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useEffect } from "react";

export const useAuth = () => {
  const query = useQuery({
    queryKey: ["auth-me"],
    queryFn: async () => {
      const { data } = await api.get("/auth/me");
      return data.data;
    },
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  useEffect(() => {
    if (query.isError) {
      // If error fetching profile, redirect to login
      const status = (query.error as { response?: { status?: number } })?.response?.status;
      if (status === 401) {
        const frontendUrl = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:4000';
        window.location.href = `${frontendUrl}/login?callbackUrl=${encodeURIComponent(window.location.href)}`;
      }
    }
  }, [query.isError, query.error]);

  const checkPermission = (permission: string) => {
    if (!query.data) return false;
    const userPermissions = query.data.permissions || [];
    if (userPermissions.includes('ALL')) return true;
    return userPermissions.includes(permission);
  };

  return { ...query, checkPermission };
};
