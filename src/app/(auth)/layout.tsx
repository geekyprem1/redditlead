import Link from "next/link";
import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Form side */}
      <div className="flex flex-col px-6 py-8">
        <header className="flex items-center justify-between">
          <Logo />
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
            ← Back home
          </Link>
        </header>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </div>

      {/* Brand side */}
      <div className="relative hidden overflow-hidden bg-neutral-950 lg:block">
        <div className="absolute inset-0 amber-glow opacity-60" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <div className="text-sm font-medium text-white/60">ReddiLead</div>
          <div className="space-y-6">
            <blockquote className="text-2xl font-medium leading-snug">
              &ldquo;We found 14 high-intent leads in our first afternoon. ReddiLead
              turned Reddit from noise into a pipeline.&rdquo;
            </blockquote>
            <div className="text-sm text-white/60">
              — Indie founder, on a $0 marketing budget
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            {[
              ["10k+", "posts analyzed"],
              ["92", "avg top score"],
              ["3 min", "to first lead"],
            ].map(([stat, label]) => (
              <div key={label}>
                <div className="text-2xl font-semibold text-primary">{stat}</div>
                <div className="text-xs text-white/50">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
