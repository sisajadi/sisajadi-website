import React from "react";

const EcoBadge = ({ weight = 30 }) => {
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-sm font-medium text-green-700">
      <span>🌱</span>
      <span>Selamatkan ± {weight} kg limbah</span>
    </div>
  );
};

export default EcoBadge;