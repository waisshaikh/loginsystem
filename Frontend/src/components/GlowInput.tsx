import { forwardRef, useState } from "react";
import { cn } from "@/lib/utils";

interface GlowInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ReactNode;
  error?: string;
}

const GlowInput = forwardRef<HTMLInputElement, GlowInputProps>(
  ({ label, icon, error, className, ...props }, ref) => {
    const [focused, setFocused] = useState(false);
    const [hasValue, setHasValue] = useState(false);

    return (
      <div className="relative">
        <div className="relative">
          {icon && (
            <div className={cn(
              "absolute left-3 top-1/2 -translate-y-1/2 transition-colors duration-300",
              focused ? "text-primary" : "text-muted-foreground"
            )}>
              {icon}
            </div>
          )}
          <input
            ref={ref}
            className={cn(
              "glow-input peer h-12 w-full rounded-xl px-4 text-sm text-foreground placeholder-transparent outline-none",
              icon && "pl-10",
              error && "border-destructive focus:border-destructive focus:shadow-[0_0_0_3px_oklch(0.6_0.22_25/15%)]",
              className
            )}
            placeholder={label}
            onFocus={() => setFocused(true)}
            onBlur={(e) => {
              setFocused(false);
              setHasValue(!!e.target.value);
            }}
            onChange={(e) => setHasValue(!!e.target.value)}
            {...props}
          />
          <label
            className={cn(
              "pointer-events-none absolute transition-all duration-200",
              icon ? "left-10" : "left-4",
              (focused || hasValue)
                ? "-top-2 left-3 rounded bg-background px-1 text-[10px] font-medium"
                : "top-1/2 -translate-y-1/2 text-sm",
              focused ? "text-primary" : "text-muted-foreground",
              error && "text-destructive"
            )}
          >
            {label}
          </label>
        </div>
        {error && (
          <p className="mt-1.5 text-xs text-destructive fade-in-up">{error}</p>
        )}
      </div>
    );
  }
);

GlowInput.displayName = "GlowInput";
export default GlowInput;
