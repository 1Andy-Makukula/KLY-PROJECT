import * as React from "react";

import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline" | "ghost" | "brand" | "indigo" | "success" | "whatsapp" | "danger-outline";
  size?: "default" | "lg" | "icon";
};

export function Button({
  className,
  variant = "default",
  size = "default",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center rounded-2xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.99]",
        variant === "default" && "bg-slate-900 text-white hover:bg-slate-800",
        variant === "outline" && "border border-slate-200 bg-white text-slate-900 shadow-sm hover:bg-slate-50",
        variant === "ghost" && "bg-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-900",
        variant === "brand" && "bg-brand-gradient text-white shadow-soft hover:brightness-110",
        variant === "indigo" && "bg-analytics-indigo text-white shadow-soft hover:brightness-110",
        variant === "success" && "bg-emerald-600 text-white shadow-soft hover:bg-emerald-700",
        variant === "whatsapp" && "bg-[#25D366] text-white shadow-soft hover:bg-[#20bd5a]",
        variant === "danger-outline" &&
          "border border-rose-200 bg-white text-rose-600 shadow-sm hover:border-rose-300 hover:bg-rose-50",
        size === "default" && "h-11 px-5",
        size === "lg" && "h-14 px-6 text-base",
        size === "icon" && "h-11 w-11",
        className
      )}
      {...props}
    />
  );
}
