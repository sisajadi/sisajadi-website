import { ChevronDown } from "lucide-react";

export default function Select({
  label,
  icon: Icon,
  placeholder,
  options,
  id,
  ...props
}) {
  const selectId = id || props.name;
  return (
    <div className="w-full">
      <label
        htmlFor={selectId}
        className="mb-1.5 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <Icon size={18} aria-hidden="true" />
          </span>
        )}
        <select
          id={selectId}
          className={`w-full appearance-none rounded-lg border border-slate-300 bg-white py-2.5 pr-9 text-sm transition-colors focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15 ${
            Icon ? "pl-10" : "pl-3"
          } ${props.value ? "text-slate-800" : "text-slate-400"}`}
          {...props}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option} value={option} className="text-slate-800">
              {option}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
      </div>
    </div>
  );
}
