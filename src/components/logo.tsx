import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("flex items-center gap-2 font-semibold", className)}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M12 2c-1.1 3.2-3.4 4.5-6 5 2.6.5 4.9 1.8 6 5 1.1-3.2 3.4-4.5 6-5-2.6-.5-4.9-1.8-6-5Z"
            fill="currentColor"
          />
          <circle cx="6" cy="17" r="2.5" fill="currentColor" opacity="0.7" />
          <circle cx="17.5" cy="18" r="1.8" fill="currentColor" opacity="0.5" />
        </svg>
      </span>
      <span className="text-lg tracking-tight">
        Reddi<span className="text-primary">Lead</span>
      </span>
    </Link>
  );
}
