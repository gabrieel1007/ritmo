const dots = [
  { cx: 100, cy: 16, primary: true },
  { cx: 159.4, cy: 40.6, primary: false },
  { cx: 184, cy: 100, primary: false },
  { cx: 159.4, cy: 159.4, primary: false },
  { cx: 100, cy: 184, primary: false },
  { cx: 40.6, cy: 159.4, primary: false },
  { cx: 16, cy: 100, primary: false },
  { cx: 40.6, cy: 40.6, primary: false },
];

export function FirstGoalIllustration() {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 200" className="size-48" fill="none">
      <circle
        cx="100"
        cy="100"
        r="84"
        className="stroke-border"
        strokeWidth="1"
        strokeDasharray="2 6"
      />
      {dots.map((dot) => (
        <circle
          key={`${dot.cx}-${dot.cy}`}
          cx={dot.cx}
          cy={dot.cy}
          r={dot.primary ? 5 : 4}
          className={dot.primary ? "fill-primary" : "fill-border-hover"}
        />
      ))}
      <circle cx="100" cy="100" r="48" className="stroke-border" strokeWidth="1" />
      <g transform="translate(76 76) scale(1.714)">
        <path
          d="M17.8 3.7A11 11 0 1 0 25 14"
          className="stroke-primary"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="22.5" cy="5.5" r="2.5" className="fill-primary" />
      </g>
    </svg>
  );
}
