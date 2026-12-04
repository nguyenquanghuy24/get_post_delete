"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { authRequest } from "@/services/api";
import { useAuthStore, type AuthUser } from "@/stores/auth-store";
import { useCartStore } from "@/stores/cart-store";

export default function Providers({ children }: { children: ReactNode }) {
  const setUser = useAuthStore((state) => state.setUser);
  const hydrateForUser = useCartStore((state) => state.hydrateForUser);

  useEffect(() => {
    void authRequest<AuthUser>("/api/auth/me")
      .then((user) => {
        setUser(user);
        hydrateForUser(user.id);
      })
      .catch(() => {
        setUser(null);
        hydrateForUser(null);
      });
  }, [hydrateForUser, setUser]);

  return <>{children}</>;
}
