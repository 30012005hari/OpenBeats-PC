/** Classic 12-spoke Apple-style activity spinner matching OpenBeats Android. */
export function AppleActivitySpinner({ size = 18, className = '' }: { size?: number; className?: string }) {
  const spokes = Array.from({ length: 12 }, (_, i) => i);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={`animate-spin text-secondary ${className}`}
      style={{ animationTimingFunction: 'steps(12, end)', animationDuration: '0.96s' }}
      aria-hidden="true"
    >
      {spokes.map((i) => (
        <rect
          key={i}
          x="11"
          y="2"
          width="2"
          height="5.5"
          rx="1"
          fill="currentColor"
          opacity={Math.max(0.18, (i + 1) / 12)}
          transform={`rotate(${i * 30} 12 12)`}
        />
      ))}
    </svg>
  );
}
