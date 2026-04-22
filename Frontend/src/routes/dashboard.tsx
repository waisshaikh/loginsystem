import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import GlowButton from "@/components/GlowButton";
import { getProfile, logoutUser } from "@/lib/auth-api";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — AuthFlow" },
      { name: "description", content: "Your dashboard" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProfile().then((res) => {
      if (res.success && res.data) {
        setUser(res.data);
      } else {
        navigate({ to: "/login" });
      }
      setLoading(false);
    });
  }, []);

  const handleLogout = async () => {
    await logoutUser();
    navigate({ to: "/login" });
  };

  if (loading) {
    return (
      <div className="aurora-bg flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div className="aurora-bg relative min-h-screen overflow-hidden">
      {/* Grid overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(var(--color-foreground) 1px, transparent 1px), linear-gradient(90deg, var(--color-foreground) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      <div className="relative z-10 mx-auto max-w-4xl px-4 py-12">
        {/* Header */}
        <div className="flex items-center justify-between fade-in-up">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/20 pulse-glow">
              <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-primary">
                <path d="M12 2L2 7l10 5 10-5-10-5z" fill="currentColor" fillOpacity="0.3" />
                <path d="M2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span className="text-xl font-bold shimmer-text">AuthFlow</span>
          </div>
          <GlowButton variant="ghost" onClick={handleLogout} className="w-auto px-4">
            Sign Out
          </GlowButton>
        </div>

        {/* Welcome card */}
        <div className="mt-12 glass-card rounded-2xl p-8 fade-in-up fade-in-up-delay-1">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/20 text-2xl font-bold text-primary">
              {user?.username?.[0]?.toUpperCase() || "U"}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Welcome back, <span className="shimmer-text">{user?.username || "User"}</span>
              </h1>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3 fade-in-up fade-in-up-delay-2">
          {[
            { label: "Status", value: "Verified", icon: "✓", color: "text-success" },
            { label: "Security", value: "Strong", icon: "🛡️", color: "text-accent" },
            { label: "Session", value: "Active", icon: "⚡", color: "text-primary" },
          ].map((stat) => (
            <div key={stat.label} className="glass-card rounded-xl p-5">
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-lg">{stat.icon}</span>
                <span className={`text-lg font-semibold ${stat.color}`}>{stat.value}</span>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-muted-foreground fade-in-up fade-in-up-delay-3">
          Your authentication system is working perfectly. 🎉
        </p>
      </div>
    </div>
  );
}
