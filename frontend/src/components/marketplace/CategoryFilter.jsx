import React from "react";

const ICONS = {
  Semua: "🏪",
  "Kain Konveksi": "🧵",
  "Kertas Percetakan": "📄",
  Akrilik: "🪟",
  Kayu: "🪵",
  Logam: "🔩",
  "Plastik & Kemasan": "♻️",
};

const CategoryFilter = ({
  categories = [],
  selectedCategory = "Semua",
  onCategoryChange = () => {},
}) => {
  return (
    <div className="flex gap-3 overflow-x-auto py-2">
      {[{ name: "Semua" }, ...categories].map((category) => (
        <button
          key={category.name}
          type="button"
          onClick={() => onCategoryChange(category.name)}
          className={`flex shrink-0 items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium transition-colors ${
            selectedCategory === category.name
              ? "border-[#1A5235] bg-[#1A5235] text-white"
              : "border-gray-200 bg-white text-gray-700 hover:border-[#1A5235] hover:text-[#1A5235]"
          }`}
          aria-pressed={selectedCategory === category.name}
        >
          <span>{ICONS[category.name] || "📦"}</span>
          <span>{category.name}</span>
        </button>
      ))}
    </div>
  );
};

export default CategoryFilter;