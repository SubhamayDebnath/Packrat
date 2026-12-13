import Link from "next/link";
import { Rat } from "lucide-react";
import { APP_NAME } from "@/lib/constants";

export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      prefetch={false}
      aria-label={`${APP_NAME} home`}
      className={className}
    >
      <span className="flex size-8 items-center justify-center rounded-md text-foreground transition-transform hover:animate-wiggle active:scale-90">
        <Rat className="size-5" strokeWidth={1.75} />
      </span>
    </Link>
  );
}
