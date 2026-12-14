import { cn } from "@/lib/utils";

/** The Soren mark: a single line that dips once and comes back, with the dot
 * of the Evidence at the end. Drawn with the signature tokens so it follows
 * the light and dark themes; the side is 64 units wide so the trace stays
 * sharp at 16px (the favicon uses the same geometry). */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("grid size-8 shrink-0 place-items-center overflow-hidden rounded-md bg-accent text-accent-foreground", className)}>
      <svg viewBox="0 0 64 64" className="size-full" fill="none">
        <path d="M10 42h12l10-20 10 20h12" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="32" cy="22" r="5" fill="currentColor" />
      </svg>
    </span>
  );
}
