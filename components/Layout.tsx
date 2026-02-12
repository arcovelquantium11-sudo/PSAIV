import React from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { ToastProvider } from "../hooks/use-toast";
import { NAV_ITEMS } from "../lib/constants";

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { auth } = useAuth();
  const location = useLocation();

  // Determine if we should show the dashboard layout (Sidebar + Header)
  // Public routes: / and /login
  const isPublicRoute = ["/", "/login"].includes(location.pathname);
  const showDashboardLayout = auth && !isPublicRoute;

  // Find page title
  const currentNav = NAV_ITEMS.find(item => item.href === location.pathname);
  const pageTitle = currentNav?.label;

  return (
    <ToastProvider>
      <div className="min-h-screen bg-background text-text font-sans selection:bg-primary/30">
        {showDashboardLayout ? (
          <div className="flex">
            <Sidebar />
            <div className="flex-1 ml-64 flex flex-col min-h-screen">
              <Header title={pageTitle} />
              <main className="flex-1 p-8 animate-fade-in max-w-7xl mx-auto w-full">
                {children}
              </main>
            </div>
          </div>
        ) : (
          <div className="animate-fade-in">
            {children}
          </div>
        )}
      </div>
    </ToastProvider>
  );
};

export default Layout;