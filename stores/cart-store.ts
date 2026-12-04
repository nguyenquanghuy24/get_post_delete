import { create } from "zustand";

export interface CartItem {
  id: number;
  title: string;
  price: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  hydrated: boolean;
  activeUserId: number | null;
  hydrateForUser: (userId: number | null) => void;
  reset: () => void;
  addItem: (item: Omit<CartItem, "quantity">) => void;
  increase: (id: number) => void;
  decrease: (id: number) => void;
  remove: (id: number) => void;
}

const storageKey = (userId: number | null) => `dummyjson-cart-${userId ?? "guest"}`;

export const useCartStore = create<CartState>((set) => ({
      items: [],
      hydrated: false,
      activeUserId: null,
      hydrateForUser: (userId) => {
        if (typeof window === "undefined") return;
        const saved = window.localStorage.getItem(storageKey(userId));
        let items: CartItem[] = [];
        try {
          items = saved ? (JSON.parse(saved) as CartItem[]) : [];
        } catch {
          items = [];
        }
        set({ items, activeUserId: userId, hydrated: true });
      },
      reset: () => set({ items: [], hydrated: true }),
      addItem: (item) => set((state) => {
        const existing = state.items.find((cartItem) => cartItem.id === item.id);
        if (existing) {
          return { items: state.items.map((cartItem) => cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem) };
        }
        return { items: [...state.items, { ...item, quantity: 1 }] };
      }),
      increase: (id) => set((state) => ({
        items: state.items.map((item) => item.id === id ? { ...item, quantity: item.quantity + 1 } : item),
      })),
      decrease: (id) => set((state) => ({
        items: state.items.map((item) => item.id === id ? { ...item, quantity: item.quantity - 1 } : item)
          .filter((item) => item.quantity > 0),
      })),
      remove: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
    }));

useCartStore.subscribe((state) => {
  if (typeof window !== "undefined" && state.hydrated) {
    window.localStorage.setItem(storageKey(state.activeUserId), JSON.stringify(state.items));
  }
});
