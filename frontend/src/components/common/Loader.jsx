export default function Loader({
  fullScreen = false,
  text = "Memuat...",
  size = "md",
}) {
  const sizeClass =
    size === "sm" ? "h-5 w-5 border-2" : size === "lg" ? "h-12 w-12 border-4" : "h-8 w-8 border-[3px]";

  const content = (
    <div className="flex flex-col items-center justify-center gap-3" role="status" aria-live="polite">
      <span
        className={`inline-block animate-spin rounded-full border-forest/20 border-t-forest ${sizeClass}`}
      />
      {text ? <p className="text-sm font-medium text-slate-600">{text}</p> : null}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80">
        {content}
      </div>
    );
  }

  return <div className="flex w-full items-center justify-center py-10">{content}</div>;
}
