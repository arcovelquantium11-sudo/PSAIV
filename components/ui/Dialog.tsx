import React, { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";
import Button from "./Button";

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

const Dialog: React.FC<DialogProps> = ({ isOpen, onClose, title, description, children, footer, className }) => {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div
        className={cn(
          "relative w-full max-w-lg bg-surface border border-border rounded-xl shadow-2xl animate-fade-in-up",
          className
        )}
        role="dialog"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-textMuted hover:text-text transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {(title || description) && (
          <div className="p-6 border-b border-border/50">
            {title && <h3 className="text-lg font-semibold text-text">{title}</h3>}
            {description && <p className="text-sm text-textMuted mt-1">{description}</p>}
          </div>
        )}

        <div className="p-6">{children}</div>

        {footer && (
          <div className="p-6 border-t border-border/50 bg-background/30 flex justify-end gap-3 rounded-b-xl">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dialog;