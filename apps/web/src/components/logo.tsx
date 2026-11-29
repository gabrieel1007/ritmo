type LogoProps = {
  iconOnly?: boolean;
};

export function Logo({ iconOnly = false }: LogoProps) {
  return (
    <div className="flex items-center gap-2">
      <svg
        aria-hidden="true"
        viewBox="0 0 28 28"
        className="size-7 text-primary"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      >
        <path d="M17.8 3.7A11 11 0 1 0 25 14" />
        <circle cx="22.5" cy="5.5" r="2.5" fill="currentColor" stroke="none" />
      </svg>
      {iconOnly ? null : <span className="text-title font-medium text-text">ritmo</span>}
    </div>
  );
}
