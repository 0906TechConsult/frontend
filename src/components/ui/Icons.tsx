import { cn } from "@/lib/cn";

interface IconProps {
  className?: string;
}

export function ArrowRightIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-4 w-4 shrink-0", className)}
    >
      <path d="M4.167 10h11.666" />
      <path d="m10.833 5 5 5-5 5" />
    </svg>
  );
}

export function ArrowLeftIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-4 w-4 shrink-0", className)}
    >
      <path d="M15.833 10H4.167" />
      <path d="m9.167 15-5-5 5-5" />
    </svg>
  );
}

export function PlusIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className={cn("h-4 w-4 shrink-0", className)}
    >
      <path d="M10 4.5v11" />
      <path d="M4.5 10h11" />
    </svg>
  );
}

export function CheckIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-4 w-4 shrink-0", className)}
    >
      <path d="M4.5 10.5 8 14l7.5-7.5" />
    </svg>
  );
}

export function MenuToggleIcon({
  open,
  className,
}: {
  open: boolean;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      className={cn("h-4 w-4 shrink-0", className)}
    >
      <path
        d={open ? "M4.5 4.5 13.5 13.5" : "M3 5.5h12"}
        className="transition-all duration-200 ease-out"
      />
      <path
        d={open ? "M9 9h0" : "M3 9h12"}
        className={cn(
          "transition-opacity duration-150",
          open ? "opacity-0" : "opacity-100"
        )}
      />
      <path
        d={open ? "M4.5 13.5 13.5 4.5" : "M3 12.5h12"}
        className="transition-all duration-200 ease-out"
      />
    </svg>
  );
}
