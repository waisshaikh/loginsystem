import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AuthFlow — Beautiful Authentication" },
      { name: "description", content: "A stunning authentication system with cosmic design" },
      { property: "og:title", content: "AuthFlow — Beautiful Authentication" },
      { property: "og:description", content: "A stunning authentication system with cosmic design" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="aurora-bg relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4">
      {/* Grid overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(var(--color-foreground) 1px, transparent 1px), linear-gradient(90deg, var(--color-foreground) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      <div className="relative z-10 max-w-2xl text-center">
        {/* Logo */}
        <div className="fade-in-up mb-6 flex items-center justify-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/20 pulse-glow">
            <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7 text-primary">
              <path d="M12 2L2 7l10 5 10-5-10-5z" fill="currentColor" fillOpacity="0.3" />
              <path d="M2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        <h1 className="fade-in-up fade-in-up-delay-1 text-5xl font-bold leading-tight tracking-tight sm:text-6xl">
          <span className="shimmer-text">AuthFlow</span>
        </h1>

        <p className="fade-in-up fade-in-up-delay-2 mt-4 text-lg text-muted-foreground">
          A beautifully crafted authentication system with cosmic-inspired design. Register, verify, and sign in — all with a stunning experience.
        </p>

        <div className="fade-in-up fade-in-up-delay-3 mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Link to="/register">
            <button className="glow-button h-12 rounded-xl px-8 text-sm font-semibold tracking-wide">
              Get Started
            </button>
          </Link>
          <Link to="/login">
            <button className="h-12 rounded-xl border border-border bg-secondary/50 px-8 text-sm font-semibold text-foreground transition-all hover:bg-secondary hover:border-primary/30">
              Sign In
            </button>
          </Link>
        </div>

        <div className="fade-in-up fade-in-up-delay-4 mt-12 flex items-center justify-center gap-8 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-success" /> JWT Auth
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Email Verification
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" /> Secure Cookies
          </span>
        </div>
      </div>
    </div>
  );
}
