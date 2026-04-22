import { cn } from "@/lib/utils";

interface GlowButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  variant?: "primary" | "secondary" | "ghost";
}

export default function GlowButton({
  children,
  loading,
  variant = "primary",
  className,
  disabled,
  ...props
}: GlowButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        "relative flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold tracking-wide transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed",
        variant === "primary" && "glow-button",
        variant === "secondary" && "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        variant === "ghost" && "text-muted-foreground hover:text-foreground hover:bg-secondary/50",
        className
      )}
      {...props}
    >
      {loading ? (
        <div className="flex items-center gap-2">
          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span>Please wait...</span>
        </div>
      ) : (
        children
      )}
    </button>
  );
}
