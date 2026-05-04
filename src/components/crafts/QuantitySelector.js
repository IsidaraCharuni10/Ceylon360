"use client";

export default function QuantitySelector({ value, onChange }) {
  const v = Number(value || 1);

  const dec = () => onChange(Math.max(1, v - 1));
  const inc = () => onChange(v + 1);

  return (
    <div className="h-12 inline-flex items-center rounded-xl border border-border bg-[hsl(var(--background))] overflow-hidden">
      <button
        type="button"
        onClick={dec}
        className="h-12 w-10 text-lg text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))] transition"
        aria-label="Decrease quantity"
      >
        −
      </button>

      <div className="w-12 text-center text-sm font-semibold text-[hsl(var(--foreground))]">
        {v}
      </div>

      <button
        type="button"
        onClick={inc}
        className="h-12 w-10 text-lg text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))] transition"
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}
