import React from "react";
import { useAuth } from "../lib/auth";
import { UserCircle } from "lucide-react";

export const Header: React.FC<{ title?: string }> = ({ title }) => {
  const { auth } = useAuth();

  return (
    <header className="h-16 bg-background/80 backdrop-blur-sm border-b border-border sticky top-0 z-30 px-8 flex items-center justify-between">
      <h2 className="text-lg font-semibold text-text">{title || "Dashboard"}</h2>
      
      <div className="flex items-center gap-4">
        <div className="flex flex-col items-end">
          <span className="text-sm font-medium text-text">{auth?.oidcSub || "User"}</span>
          <span className="text-[10px] text-textMuted font-mono">ID: {auth?.userId.slice(0, 8)}...</span>
        </div>
        <div className="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-textMuted">
          <UserCircle className="w-5 h-5" />
        </div>
      </div>
    </header>
  );
};