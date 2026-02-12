import React from "react";
import { cn } from "../../lib/utils";

interface BadgeProps {
  variant?: "default" | "outline" | "secondary" | "success" | "warning" | "danger";
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ variant = "default", children, className }) => {
  const variants = {
    default: "bg-primary/20 text-primary border-primary/20",
    outline: "border border-border text-textMuted",
    secondary: "bg-border/50 text-textMuted",
    success: "bg-green-900/20 text-green-400 border-green-900/30",
    warning: "bg-yellow-900/20 text-yellow-400 border-yellow-900/30",
    danger: "bg-red-900/20 text-red-400 border-red-900/30",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-medium border uppercase tracking-wider",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
};