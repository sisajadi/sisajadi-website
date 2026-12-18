const variants = {
  primary: "bg-forest text-white hover:bg-[#15442c] focus:ring-forest/30",
  secondary: "bg-orange text-white hover:bg-[#c45f20] focus:ring-orange/30",
  outline:
    "border border-forest text-forest bg-transparent hover:bg-forest/5 focus:ring-forest/20",
  ghost: "text-forest bg-transparent hover:bg-forest/5 focus:ring-forest/20",
  danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-200",
};

const sizes = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

export default function Button({
  children,
  type = "button",
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  ...props
}) {
  const isDisabled = disabled || loading;
  return (
    <button
      type={type}
      disabled={isDisabled}
      className={[
        "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors duration-150",
        "focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant] || variants.primary,
        sizes[size] || sizes.md,
        className,
      ].join(" ")}
      {...props}
    >
      {loading && (
        <span
          className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
