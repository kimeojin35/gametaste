type Props = {
  title: string;
  cover: { from: string; to: string };
  cover_image?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const SIZE_CLASS: Record<NonNullable<Props["size"]>, string> = {
  sm: "h-20 w-20 text-base",
  md: "h-40 w-full text-xl",
  lg: "h-56 w-full text-2xl",
};

export default function GameCover({
  title,
  cover,
  cover_image,
  size = "md",
  className = "",
}: Props) {
  const initials = title
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <div
      role="img"
      aria-label={title}
      className={`relative overflow-hidden rounded-xl bg-surface2 ${SIZE_CLASS[size]} ${className}`}
      style={
        cover_image
          ? undefined
          : {
              backgroundImage: `linear-gradient(135deg, ${cover.from} 0%, ${cover.to} 100%)`,
            }
      }
    >
      {cover_image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={cover_image}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      {cover_image ? (
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.18),transparent_55%)]" />
      )}
      <div className="absolute inset-0 flex items-end p-3">
        <div className="font-semibold tracking-tight text-white drop-shadow">
          {!cover_image && (
            <span className="block text-[10px] uppercase tracking-widest opacity-70">
              {initials}
            </span>
          )}
          <span className="line-clamp-2 leading-tight">{title}</span>
        </div>
      </div>
    </div>
  );
}
