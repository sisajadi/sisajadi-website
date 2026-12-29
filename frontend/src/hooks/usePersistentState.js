import { useEffect, useState } from "react";

const read = (key, initial) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? initial;
  } catch {
    return initial;
  }
};

// useState yang tersimpan di browser dan sinkron antar tab.
// Dipakai selama data belum datang dari backend.
export function usePersistentState(key, initial) {
  const [value, setValue] = useState(() => read(key, initial));

  useEffect(() => {
    try {
      const next = JSON.stringify(value);
      if (localStorage.getItem(key) !== next) localStorage.setItem(key, next);
    } catch {
      // Penyimpanan penuh atau diblokir: data tetap ada selama halaman terbuka
    }
  }, [key, value]);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === key) setValue(read(key, initial));
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return [value, setValue];
}
