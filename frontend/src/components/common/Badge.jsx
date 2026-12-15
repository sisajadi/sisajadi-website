const variants = {
  green: "bg-green-100 text-green-800",
  orange: "bg-orange/15 text-orange",
  gray: "bg-slate-100 text-slate-700",
  red: "bg-red-100 text-red-700",
  blue: "bg-blue-100 text-blue-700",
};

export default function Badge({
  children,
  variant = "gray",
  className = "",
}) {
  return (
    <span
      className={[
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        variants[variant] || variants.gray,
        className,
      ].join(" ")}
    >
      {children}
    </span>
  );
}
