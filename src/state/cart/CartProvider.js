"use client";

import React, { createContext, useContext, useMemo, useReducer } from "react";

const CartContext = createContext(null);

function calcTotals(items) {
  const totalItems = items.reduce((sum, it) => sum + (it.qty || 0), 0);
  const subtotal = items.reduce((sum, it) => sum + (it.price || 0) * (it.qty || 0), 0);
  return { totalItems, subtotal };
}

function normalizeItem(payload) {
  return {
    id: String(payload.id),
    name: payload.name || payload.title || "Item",
    price: Number(payload.price || 0),
    image: payload.image || "/placeholder.svg",
    artisan: payload.artisan || payload.maker || "",
    artisanId: payload.artisanId || null,      // ✅ STORE artisanId
    qty: Math.max(1, Number(payload.qty || 1)),
  };
}

function cartReducer(state, action) {
  switch (action.type) {
    case "ADD_ITEM": {
      const incoming = normalizeItem(action.payload);
      const existingIndex = state.items.findIndex((x) => x.id === incoming.id);

      let nextItems;
      if (existingIndex >= 0) {
        nextItems = state.items.map((it, idx) =>
          idx === existingIndex ? { ...it, qty: it.qty + incoming.qty } : it
        );
      } else {
        nextItems = [...state.items, incoming];
      }

      const totals = calcTotals(nextItems);
      return { ...state, items: nextItems, ...totals, isOpen: true };
    }

    case "SET_QTY": {
      const { id, qty } = action.payload;
      const nextItems = state.items
        .map((it) => (it.id === id ? { ...it, qty: Math.max(1, Number(qty || 1)) } : it))
        .filter((it) => it.qty > 0);

      const totals = calcTotals(nextItems);
      return { ...state, items: nextItems, ...totals };
    }

    case "INC": {
      const id = action.payload;
      const nextItems = state.items.map((it) =>
        it.id === id ? { ...it, qty: it.qty + 1 } : it
      );
      const totals = calcTotals(nextItems);
      return { ...state, items: nextItems, ...totals };
    }

    case "DEC": {
      const id = action.payload;
      const nextItems = state.items
        .map((it) => (it.id === id ? { ...it, qty: it.qty - 1 } : it))
        .filter((it) => it.qty > 0);
      const totals = calcTotals(nextItems);
      return { ...state, items: nextItems, ...totals };
    }

    case "REMOVE": {
      const id = action.payload;
      const nextItems = state.items.filter((it) => it.id !== id);
      const totals = calcTotals(nextItems);
      return { ...state, items: nextItems, ...totals };
    }

    case "CLEAR": {
      return { ...state, items: [], totalItems: 0, subtotal: 0 };
    }

    case "OPEN": {
      return { ...state, isOpen: true };
    }

    case "CLOSE": {
      return { ...state, isOpen: false };
    }

    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, {
    items: [],
    totalItems: 0,
    subtotal: 0,
    isOpen: false,
  });

  const api = useMemo(() => {
    return {
      items: state.items,
      totalItems: state.totalItems,
      subtotal: state.subtotal,
      isOpen: state.isOpen,

      openCart: () => dispatch({ type: "OPEN" }),
      closeCart: () => dispatch({ type: "CLOSE" }),

      addItem: (payload) => dispatch({ type: "ADD_ITEM", payload }),
      setQty: (id, qty) => dispatch({ type: "SET_QTY", payload: { id, qty } }),
      inc: (id) => dispatch({ type: "INC", payload: id }),
      dec: (id) => dispatch({ type: "DEC", payload: id }),
      removeItem: (id) => dispatch({ type: "REMOVE", payload: id }),
      clearCart: () => dispatch({ type: "CLEAR" }),
    };
  }, [state]);

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}