export function Logo({ className }: { className?: string }) {
  return (
    <svg
      width="100"
      height="100"
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      className={className || "h-8 w-8 text-primary"}
      aria-label="University Logo"
    >
      <path
        fill="currentColor"
        d="M50 10 C 30 10, 10 25, 10 50 C 10 75, 30 90, 50 90 L 50 10 Z"
      />
      <path
        fill="currentColor"
        d="M50 10 C 70 10, 90 25, 90 50 C 90 75, 70 90, 50 90 L 50 10 Z"
        opacity="0.7"
      />
      <circle cx="50" cy="50" r="10" fill="hsl(var(--card))" />
    </svg>
  );
}
