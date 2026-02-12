import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { LayoutDashboard, FileCheck, Settings, User, Hexagon, LogOut } from "lucide-react";
import { NAV_ITEMS } from "../lib/constants";
import { cn } from "../lib/utils";

export const Sidebar: React.FC = () => {
  const { pathname } = useLocation();
  const { clearAuth } = useAuth();

  const iconMap: Record<string, React.ElementType> = {
    LayoutDashboard,
    FileCheck,
    Settings,
    User,
  };

  return (
    <aside className="w-64 bg-surface border-r border-border flex flex-col h-screen fixed left-0 top-0 z-40">
      <div className="h-16 flex items-center px-6 border-b border-border">
        <Link to="/dashboard" className="flex items-center gap-2 text-primary hover:text-primaryHover transition-colors">
          <Hexagon className="w-6 h-6" strokeWidth={2} />
          <span className="text-lg font-bold tracking-tight text-white">PSAV</span>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = iconMap[item.icon];
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                isActive
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "text-textMuted hover:text-text hover:bg-background/50 border border-transparent"
              )}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <button
          onClick={clearAuth}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-textMuted hover:text-dangerText hover:bg-dangerSurface/30 transition-all group"
        >
          <LogOut className="w-4 h-4 group-hover:text-dangerText" />
          Sign Out
        </button>
      </div>
    </aside>
  );
};