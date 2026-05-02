"use client";

import { useLanguage } from "@/state/language/LanguageProvider";

export function useTranslation() {
  const { t } = useLanguage();
  return { t };
}