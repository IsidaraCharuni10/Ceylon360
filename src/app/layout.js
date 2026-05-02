// src/app/layout.js
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import { ceylonSans, ceylonDisplay } from "./font";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";

export const metadata = {
  title: "Ceylon360°",
  description: "Authentic Sri Lankan handicrafts marketplace",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full">
      <body
        className={`${ceylonSans.variable} ${ceylonDisplay.variable} h-full antialiased`}
      >
        <Providers>
          <div className="min-h-full flex flex-col">
            {children}
          </div>
          <LanguageSwitcher />
        </Providers>
      </body>
    </html>
  );
}