
import React from "react";
import EcoBadge from "./EcoBadge";
import { formatLocation } from "../../utils/formatters";

const MaterialCard = ({
  material,
  onClick,
}) => {
  return (
    <div
      onClick={() => onClick?.(material)}
      className="cursor-pointer overflow-hidden rounded-2xl border border-gray-200 bg-white transition duration-200 hover:shadow-lg motion-safe:hover:-translate-y-1"
    >
      {/* Gambar Produk */}
      <div className="relative h-48 bg-gray-100">
        {material.image ? (
          <img
            src={material.image}
            alt={material.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl">
            📦
          </div>
        )}

        {/* Badge Kondisi */}
        <span className="absolute left-3 top-3 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
          {material.conditionLabel || "Potongan Rapi"}
        </span>
      </div>

      {/* Informasi Produk */}
      <div className="space-y-2 p-4">
        <h3 className="text-sm font-semibold text-gray-800">
          {material.name}
        </h3>

        <p className="text-lg font-bold text-[#1A5235]">
          Rp {Number(material.price || 0).toLocaleString("id-ID")}
          <span className="text-xs font-normal text-gray-500">
            /{material.unit || "kg"}
          </span>
        </p>

        <p className="text-xs text-gray-500">
          Min. {material.minimumOrder || 1} {material.unit || "kg"}
        </p>

        <p className="text-xs text-gray-500">
          📍 {formatLocation(material)}
        </p>

        <EcoBadge weight={material.wasteSaved || 30} />

        <p className="pt-1 text-xs font-medium text-[#1A5235]">
          Lihat Detail →
        </p>
      </div>
    </div>
  );
};

export default MaterialCard;
