"use client";

import { createContext, useContext, useMemo, useState } from "react";

const ArtisansCtx = createContext(null);

export function ArtisansProvider({ children }) {
  const PAGE_SIZE = 6;

  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const resetPagination = () => setVisibleCount(PAGE_SIZE);

  const value = useMemo(
    () => ({
      PAGE_SIZE,
      search,
      setSearch,
      visibleCount,
      setVisibleCount,
      resetPagination,
    }),
    [PAGE_SIZE, search, visibleCount]
  );

  return <ArtisansCtx.Provider value={value}>{children}</ArtisansCtx.Provider>;
}

export function useArtisans() {
  const ctx = useContext(ArtisansCtx);
  if (!ctx) throw new Error("useArtisans must be used within ArtisansProvider");
  return ctx;
}
