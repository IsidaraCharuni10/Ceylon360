"use client";

import { createContext, useContext, useMemo, useState } from "react";

const CraftsContext = createContext(null);

export function CraftsProvider({ children }) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeRegion, setActiveRegion] = useState("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured"); // featured | rating | price-asc | price-desc
  const [view, setView] = useState("grid"); // grid | list
  const [filtersOpen, setFiltersOpen] = useState(false);

  // pagination: "load more"
  const PAGE_SIZE = 9;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const value = useMemo(
    () => ({
      activeCategory,
      setActiveCategory,
      activeRegion,
      setActiveRegion,
      search,
      setSearch,
      sort,
      setSort,
      view,
      setView,
      filtersOpen,
      setFiltersOpen,
      PAGE_SIZE,
      visibleCount,
      setVisibleCount,
    }),
    [
      activeCategory,
      activeRegion,
      search,
      sort,
      view,
      filtersOpen,
      visibleCount,
    ]
  );

  return (
    <CraftsContext.Provider value={value}>{children}</CraftsContext.Provider>
  );
}

export function useCrafts() {
  const ctx = useContext(CraftsContext);
  if (!ctx) throw new Error("useCrafts must be used inside CraftsProvider");
  return ctx;
}
