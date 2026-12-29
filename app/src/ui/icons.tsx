import type { Status } from "@/engine/types";

/** The small square at the end of the main button. */
export function ArrowIcon({ paper = "bg-marigold" }: { paper?: string }) {
  return (
    <span aria-hidden="true" className={`grid size-9 place-items-center rounded-lg text-ink transition-transform group-hover:-rotate-6 ${paper}`}>
      <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10H16M11 5L16 10L11 15" /></svg>
    </span>
  );
}

const PATHS: Record<Status, string> = { kept: "M4 10.5L8.2 15L16 5.5", changed: "M4 7.5H16M4 12.5H16M13 3L7 17", not_found: "M5 5L15 15M15 5L5 15", not_sure: "M6.5 7a3.5 3.5 0 1 1 5.2 3c-1.2.7-1.7 1.2-1.7 2.5M10 15.8V16" };
export const StatusIcon = ({ status }: { status: Status }) => (
  <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[status]} /></svg>
);
