import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "success";
  size?: "default" | "sm" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "default", ...props }, ref) => {
    const baseStyles = "inline-flex items-center justify-center rounded-xl text-sm font-bold transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none";
    
    const variants = {
      primary: "bg-[#4880FF] text-white hover:bg-[#3d70e0] shadow-lg shadow-blue-200",
      secondary: "bg-[#F1F4F9] text-[#202224] hover:bg-[#E2E7F0]",
      outline: "bg-transparent border border-[#E0E0E0] text-[#202224] hover:bg-[#F1F4F9]",
      ghost: "bg-transparent text-[#202224] hover:bg-[#F1F4F9]",
      danger: "bg-[#F93C65] text-white hover:bg-[#e0355a] shadow-lg shadow-red-100",
      success: "bg-[#00B69B] text-white hover:bg-[#00a38b] shadow-lg shadow-teal-100",
    };

    const sizes = {
      default: "h-10 px-4",
      sm: "h-8 px-3 text-xs",
      lg: "h-11 px-6 text-sm",
      icon: "h-9 w-9",
    };

    return (
      <button
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
