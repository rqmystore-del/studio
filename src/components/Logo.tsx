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
      <g fill="currentColor">
        <path d="M50,10A40,40,0,0,0,10,50A40,40,0,0,0,50,90V10Z" />
        <path d="M50,10A40,40,0,0,1,90,50A40,40,0,0,1,50,90V10Z" opacity="0.75"/>
      </g>
      <circle cx="50" cy="50" r="12" fill="hsl(var(--background))" />
      <circle cx="50" cy="50" r="7" fill="currentColor" />
    </svg>
  );
}
