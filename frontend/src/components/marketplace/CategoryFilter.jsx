import React from "react";

const categories = [
  { name: "Semua", icon: "🏪" },
  { name: "Kain Konveksi", icon: "🧵" },
  { name: "Kertas Percetakan", icon: "📄" },
  { name: "Akrilik", icon: "🪟" },
  { name: "Kayu", icon: "🪵" },
  { name: "Logam", icon: "🔩" },
];

const CategoryFilter = ({
  selectedCategory = "Semua",
  onCategoryChange = () => {},
}) => {
  return (
    <div className="flex gap-3 overflow-x-auto py-2">
      {categories.map((category) => (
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
          <span>{category.icon}</span>
          <span>{category.name}</span>
        </button>
      ))}
    </div>
  );
};

export default CategoryFilter;