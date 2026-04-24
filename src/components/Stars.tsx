export function Stars({
  rating,
  size = "md",
}: {
  rating: number | null;
  size?: "sm" | "md" | "lg";
}) {
  if (rating === null) return <span className="text-paper-dim">—</span>;

  const filled = Math.floor(rating);
  const half = rating - filled >= 0.5;
  const empty = 5 - filled - (half ? 1 : 0);

  const sizeClass =
    size === "lg" ? "text-lg" : size === "sm" ? "text-xs" : "text-sm";

  return (
    <span className={`${sizeClass} text-gold tracking-tight`} aria-label={`${rating} out of 5`}>
      {"★".repeat(filled)}
      {half ? "½" : ""}
      {empty > 0 && (
        <span className="text-paper-dim">{"☆".repeat(empty)}</span>
      )}
    </span>
  );
}
