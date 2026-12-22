import { cn } from "@/lib/cn";

interface IconProps {
  className?: string;
}

export function OverviewIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-4.5 w-4.5 shrink-0", className)}
    >
      <rect x="3" y="3" width="6" height="6" rx="1.5" />
      <rect x="11" y="3" width="6" height="4" rx="1.5" />
      <rect x="11" y="9" width="6" height="8" rx="1.5" />
      <rect x="3" y="11" width="6" height="6" rx="1.5" />
    </svg>
  );
}

export function InboxIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-4.5 w-4.5 shrink-0", className)}
    >
      <path d="M3 12.5 5 5h10l2 7.5v3a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 15.5v-3Z" />
      <path d="M3 12.5h4l1.5 2h3l1.5-2h4" />
    </svg>
  );
}

export function OnboardingIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-4.5 w-4.5 shrink-0", className)}
    >
      <path d="M12.5 17v-1.5a3 3 0 0 0-3-3h-4a3 3 0 0 0-3 3V17" />
      <circle cx="7.5" cy="6.5" r="3" />
      <path d="M15.5 7.5v4M13.5 9.5h4" />
    </svg>
  );
}

export function MarketingIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-4.5 w-4.5 shrink-0", className)}
    >
      <rect x="2.5" y="4.5" width="15" height="11" rx="2" />
      <path d="m3.5 6 6.5 4.5L16.5 6" />
    </svg>
  );
}

export function CmsIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-4.5 w-4.5 shrink-0", className)}
    >
      <path d="M4 4.5h12M4 9.5h8M4 14.5h10" />
    </svg>
  );
}

export function UsersIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-4.5 w-4.5 shrink-0", className)}
    >
      <circle cx="7.5" cy="6.5" r="2.75" />
      <path d="M2.5 16.5v-1a3.5 3.5 0 0 1 3.5-3.5h3a3.5 3.5 0 0 1 3.5 3.5v1" />
      <circle cx="14" cy="7.5" r="2" />
      <path d="M14.5 12a3 3 0 0 1 3 3v1.5" />
    </svg>
  );
}

export function AuditIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-4.5 w-4.5 shrink-0", className)}
    >
      <path d="M10 2.5 4 5v4.5c0 4 2.6 6.7 6 8 3.4-1.3 6-4 6-8V5l-6-2.5Z" />
      <path d="m7.5 10 1.8 1.8 3.5-3.5" />
    </svg>
  );
}

export function AppearanceIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-4.5 w-4.5 shrink-0", className)}
    >
      <circle cx="10" cy="10" r="3.5" />
      <path d="M10 2.5v1.5M10 16v1.5M2.5 10H4M16 10h1.5M4.7 4.7l1.1 1.1M14.2 14.2l1.1 1.1M15.3 4.7l-1.1 1.1M5.8 14.2l-1.1 1.1" />
    </svg>
  );
}

export function FinancialsIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-4.5 w-4.5 shrink-0", className)}
    >
      <rect x="2.5" y="4.5" width="15" height="11" rx="2" />
      <path d="M2.5 8.5h15" />
      <path d="M6 12.5h3" />
    </svg>
  );
}

export function ReportsIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-4.5 w-4.5 shrink-0", className)}
    >
      <path d="M3.5 16.5h13" />
      <path d="M6 13.5V9.5" />
      <path d="M10 13.5V5.5" />
      <path d="M14 13.5V7.5" />
    </svg>
  );
}

export function SupportChatIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-4.5 w-4.5 shrink-0", className)}
    >
      <path d="M3.5 5.5A2 2 0 0 1 5.5 3.5h9a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H8l-4 3v-3a2 2 0 0 1-.5-1.35Z" />
      <path d="M7 8.5h6" />
      <path d="M7 11.2h4" />
    </svg>
  );
}
