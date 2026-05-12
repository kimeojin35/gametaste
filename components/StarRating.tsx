"use client";

type Props = {
  value: number;
  onChange?: (v: 1 | 2 | 3 | 4 | 5) => void;
  size?: "sm" | "md";
  showNumber?: boolean;
};

function Star({ filled, half = false }: { filled: boolean; half?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="half-grad">
          <stop offset="50%" stopColor="#ffb454" />
          <stop offset="50%" stopColor="rgba(255,255,255,0.18)" />
        </linearGradient>
      </defs>
      <path
        d="M12 2.5l3.09 6.26 6.91 1.01-5 4.87 1.18 6.86L12 18.27l-6.18 3.23L7 14.64 2 9.77l6.91-1.01L12 2.5z"
        fill={half ? "url(#half-grad)" : filled ? "#ffb454" : "rgba(255,255,255,0.18)"}
      />
    </svg>
  );
}

export default function StarRating({
  value,
  onChange,
  size = "sm",
  showNumber = false,
}: Props) {
  const interactive = typeof onChange === "function";
  const dim = size === "sm" ? "h-4 w-4" : "h-7 w-7";
  return (
    <div className="inline-flex items-center gap-1">
      <div className={`flex ${size === "sm" ? "gap-0.5" : "gap-1"}`}>
        {[1, 2, 3, 4, 5].map((n) => {
          const filled = value >= n;
          const half = !filled && value > n - 1 && value < n;
          if (interactive) {
            return (
              <button
                key={n}
                type="button"
                aria-label={`${n}점`}
                onClick={() => onChange?.(n as 1 | 2 | 3 | 4 | 5)}
                className={`${dim} cursor-pointer transition-transform hover:scale-110`}
              >
                <Star filled={filled} half={half} />
              </button>
            );
          }
          return (
            <span key={n} className={dim}>
              <Star filled={filled} half={half} />
            </span>
          );
        })}
      </div>
      {showNumber && value > 0 && (
        <span className="text-xs text-muted">{value.toFixed(1)}</span>
      )}
    </div>
  );
}
