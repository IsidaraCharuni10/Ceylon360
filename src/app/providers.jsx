// src/app/providers.jsx
"use client";

import { AuthProvider } from "@/state/auth/AuthProvider";
import { CartProvider } from "@/state/cart/CartProvider";
import { CheckoutProvider } from "@/state/checkout/CheckoutProvider";
import { CraftsProvider } from "@/state/crafts/CraftsProvider";
import { ArtisansProvider } from "@/state/artisans/ArtisansProvider";
import { Toaster } from "sonner";
import { LanguageProvider } from "@/state/language/LanguageProvider";

export default function Providers({ children }) {
  return (
    <AuthProvider>
      <LanguageProvider>
        <CartProvider>
          <CheckoutProvider>
            <CraftsProvider>
              <ArtisansProvider>
                {children}
                <Toaster richColors position="bottom-right" />
              </ArtisansProvider>
            </CraftsProvider>
          </CheckoutProvider>
        </CartProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}