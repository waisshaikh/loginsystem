import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import GlowInput from "@/components/GlowInput";
import GlowButton from "@/components/GlowButton";
import { resendVerification } from "@/lib/auth-api";

export const Route = createFileRoute("/_auth/resend-verification")({
  head: () => ({
    meta: [
      { title: "Resend Verification — AuthFlow" },
      { name: "description", content: "Resend your verification email" },
    ],
  }),
  component: ResendVerificationPage,
});

function ResendVerificationPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await resendVerification(email);
    setLoading(false);
    if (res.success) {
      setSent(true);
    } else {
      setError(res.message);
    }
  };

  if (sent) {
    return (
      <div className="glass-card rounded-2xl p-8 text-center fade-in-up float-animation">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/20 pulse-glow">
          <svg className="h-8 w-8 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-foreground">Email sent!</h2>
        <p className="mt-2 text-sm text-muted-foreground">Check your inbox for the verification link.</p>
        <div className="mt-6">
          <Link to="/login">
            <GlowButton variant="secondary">Back to Sign In</GlowButton>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl p-8 fade-in-up float-animation">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold text-foreground">Resend verification</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter your email and we'll send a new link
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive fade-in-up">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <GlowInput
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
            </svg>
          }
        />
        <GlowButton type="submit" loading={loading}>
          Resend Email
        </GlowButton>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        <Link to="/login" className="font-medium text-primary hover:text-primary/80 transition-colors">
          ← Back to Sign In
        </Link>
      </p>
    </div>
  );
}
