import { Link, Outlet } from "@tanstack/react-router";

function Particle({ className }: { className?: string }) {
  return (
    <div
      className={`absolute rounded-full bg-glow/20 blur-sm ${className}`}
      style={{ animation: `particle-float ${6 + Math.random() * 8}s ease-in-out infinite ${Math.random() * 4}s` }}
    />
  );
}

export default function AuthLayout() {
  return (
    <div className="aurora-bg relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      {/* Floating particles */}
      <Particle className="left-[10%] top-[20%] h-2 w-2" />
      <Particle className="left-[80%] top-[15%] h-3 w-3" />
      <Particle className="left-[25%] top-[70%] h-1.5 w-1.5" />
      <Particle className="left-[70%] top-[75%] h-2.5 w-2.5" />
      <Particle className="left-[50%] top-[10%] h-2 w-2" />
      <Particle className="left-[15%] top-[85%] h-1.5 w-1.5" />
      <Particle className="left-[90%] top-[50%] h-2 w-2" />

      {/* Grid overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(var(--color-foreground) 1px, transparent 1px), linear-gradient(90deg, var(--color-foreground) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="fade-in-up mb-8 text-center">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/20 pulse-glow">
              <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-primary">
                <path d="M12 2L2 7l10 5 10-5-10-5z" fill="currentColor" fillOpacity="0.3" />
                <path d="M2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span className="text-xl font-bold shimmer-text">AuthFlow</span>
          </Link>
        </div>

        <Outlet />
      </div>
    </div>
  );
}
