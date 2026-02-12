import React from "react";
import { cn } from "../../lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-xs font-medium text-textMuted mb-1.5">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={cn(
            "w-full px-4 py-2.5 bg-background border border-border rounded-lg text-text text-sm focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none placeholder:text-textMuted/40",
            error && "border-danger text-danger",
            className
          )}
          {...props}
        />
        {error && <p className="mt-1 text-xs text-dangerText">{error}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;