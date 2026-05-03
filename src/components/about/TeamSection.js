"use client";

import { useTranslation } from "@/hooks/useTranslation";

const getTeam = (t) => [
  {
    name: "Ruksha Rajapaksa",
    role: t("about.team.role1"),
    desc: t("about.team.desc1"),
    image: "/assets/artisan-2.jpg",
  },
  {
    name: "Nimalini Silva",
    role: t("about.team.role2"),
    desc: t("about.team.desc2"),
    image: "/assets/artisan-1.jpg",
  },
  {
    name: "Chamara Fernando",
    role: t("about.team.role3"),
    desc: t("about.team.desc3"),
    image: "/assets/artisan-2.jpg",
  },
];

export default function TeamSection() {
  const { t } = useTranslation();
  const team = getTeam(t);

  return (
    <section className="bg-[hsl(var(--background))]">
      <div className="mx-auto max-w-6xl px-4 py-14 md:py-16 text-center">
        <div className="mx-auto inline-flex items-center rounded-full bg-[hsl(var(--muted))] px-3 py-1 text-[10px] font-semibold text-[hsl(var(--ceylon-maroon))]">
          {t("about.team.badge")}
        </div>

        <h3 className="mt-5 font-display text-2xl font-bold text-[hsl(var(--foreground))] md:text-3xl">
          {t("about.team.title")}{" "}
          <span className="text-[hsl(var(--ceylon-maroon))]">{t("about.team.titleHighlight")}</span>
        </h3>

        <p className="mx-auto mt-3 max-w-2xl text-xs leading-6 text-muted-foreground md:text-sm">
          {t("about.team.description")}
        </p>

        <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-3">
          {team.map((member) => (
            <div
              key={member.name}
              className="group flex flex-col items-center transition-transform duration-300 hover:-translate-y-1"
            >
              <div className="h-20 w-20 rounded-full overflow-hidden shadow-soft ring-2 ring-white">
                <img
                  src={member.image}
                  alt={member.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              <div className="mt-4 font-display text-sm font-bold text-[hsl(var(--foreground))]">
                {member.name}
              </div>

              <div className="mt-1 text-[10px] font-semibold text-[hsl(var(--ceylon-maroon))]">
                {member.role}
              </div>

              <p className="mt-3 max-w-xs text-[11px] leading-5 text-muted-foreground">
                {member.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}