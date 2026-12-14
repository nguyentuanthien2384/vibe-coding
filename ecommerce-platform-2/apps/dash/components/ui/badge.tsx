import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "success" | "danger" | "warning" | "info" | "neutral";
}

function Badge({ className, variant = "neutral", ...props }: BadgeProps) {
  const variants = {
    success: "bg-[#00B69B1A] text-[#00B69B]",
    danger: "bg-[#F93C651A] text-[#F93C65]",
    warning: "bg-[#FEC53D1A] text-[#FEC53D]",
    info: "bg-[#4880FF1A] text-[#4880FF]",
    neutral: "bg-[#F1F4F9] text-[#202224]",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-lg px-2.5 py-1 text-[12px] font-bold transition-colors",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}

export { Badge };
