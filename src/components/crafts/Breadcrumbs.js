import Link from "next/link";
import { useTranslation } from "@/hooks/useTranslation";

export default function Breadcrumbs({ items = [] }) {
  const { t } = useTranslation();
  
  return (
    <div className="pt-6 text-xs text-muted-foreground">
      <div className="flex flex-wrap items-center gap-2">
        {items.map((it, idx) => (
          <div key={it.href || it.label} className="flex items-center gap-2">
            {idx !== 0 && <span className="opacity-60">/</span>}
            {idx !== items.length - 1 ? (
              <Link href={it.href} className="hover:text-[hsl(var(--foreground))]">
                {it.label === "Home" ? t("breadcrumbs.home") : 
                 it.label === "Crafts" ? t("breadcrumbs.crafts") : it.label}
              </Link>
            ) : (
              <span className="text-[hsl(var(--foreground))]">{it.label}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}