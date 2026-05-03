"use client";

import { useState, useEffect } from "react";
import { Languages } from "lucide-react";
import { useLanguage } from "@/state/language/LanguageProvider";

export default function LanguageSwitcher() {
  const { language, toggleLanguage } = useLanguage();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Hide on scroll down, show on scroll up
  useEffect(() => {
    const controlNavbar = () => {
      if (typeof window !== 'undefined') {
        if (window.scrollY > lastScrollY && window.scrollY > 100) {
          // Scrolling down & past 100px
          setIsVisible(false);
        } else {
          // Scrolling up
          setIsVisible(true);
        }
        setLastScrollY(window.scrollY);
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('scroll', controlNavbar);
      return () => {
        window.removeEventListener('scroll', controlNavbar);
      };
    }
  }, [lastScrollY]);

  // Don't render anything until mounted to prevent hydration mismatch
  if (!mounted) {
    return null;
  }

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 transition-all duration-300 transform ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'
      }`}
    >
      <button
        onClick={toggleLanguage}
        className="group relative flex items-center gap-2 bg-[#8b2942] hover:bg-[#6d1f35] text-white rounded-full px-4 py-3 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
        aria-label="Switch language"
      >
        <Languages size={20} className="animate-pulse" />
        <span className="font-semibold text-sm">
          {language === "en" ? "සිංහල" : "English"}
        </span>
        
        {/* Tooltip */}
        <span className="absolute bottom-full right-0 mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
          {language === "en" ? "Switch to Sinhala" : "English ට මාරු වන්න"}
        </span>
      </button>

      {/* Decorative dot */}
      <span className="absolute -top-1 -right-1 h-3 w-3">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#d4af37] opacity-75"></span>
        <span className="relative inline-flex rounded-full h-3 w-3 bg-[#d4af37]"></span>
      </span>
    </div>
  );
}