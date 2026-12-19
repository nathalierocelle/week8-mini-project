import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { getGrindStock, useInventoryStore } from '@/store/inventoryStore'
import type { CartItem, CartState, CartTotals, GrindOption } from '@/types'

/** Orders at or above this subtotal ship for free. */
export const FREE_SHIPPING_THRESHOLD = 1500
export const SHIPPING_FEE = 120

/** Builds the unique id for a cart line from a product id and grind. */
export function getLineId(productId: string, grind: GrindOption): string {
  return `${productId}:${grind}`
}

/** Total units of one product in the cart, across every grind. */
function unitsOfProduct(items: CartItem[], productId: string): number {
  return items
    .filter((item) => item.product.id === productId)
    .reduce((sum, item) => sum + item.quantity, 0)
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, grind, quantity = 1) => {
        const { items } = get()
        const lineId = getLineId(product.id, grind)
        const existing = items.find((item) => item.id === lineId)

        // Each grind has its own stock, so only this grind's line counts against it.
        const available = getGrindStock(product.id, grind) - (existing?.quantity ?? 0)
        const toAdd = Math.min(Math.max(quantity, 0), available)
        if (toAdd <= 0) return 0

        set({
          items: existing
            ? items.map((item) =>
                item.id === lineId ? { ...item, quantity: item.quantity + toAdd } : item,
              )
            : [...items, { id: lineId, product, grind, quantity: toAdd }],
        })
        return toAdd
      },

      removeItem: (lineId) => {
        set({ items: get().items.filter((item) => item.id !== lineId) })
      },

      updateQuantity: (lineId, quantity) => {
        const { items } = get()
        const line = items.find((item) => item.id === lineId)
        if (!line) return

        if (quantity <= 0) {
          set({ items: items.filter((item) => item.id !== lineId) })
          return
        }

        const maxForLine = getGrindStock(line.product.id, line.grind)
        const nextQuantity = Math.min(Math.floor(quantity), maxForLine)

        set({
          items: items.map((item) =>
            item.id === lineId ? { ...item, quantity: nextQuantity } : item,
          ),
        })
      },

      clearCart: () => set({ items: [] }),

      checkout: () => {
        useInventoryStore.getState().purchase(get().items)
        set({ items: [] })
      },
    }),
    {
      name: 'kape-kultura-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    },
  ),
)

/** Calculates the order summary for a list of cart items. */
export function calculateTotals(items: CartItem[]): CartTotals {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
  return { itemCount, subtotal, shipping, total: subtotal + shipping }
}

/** Selector: total number of units in the cart (used by the header badge). */
export const selectItemCount = (state: CartState): number =>
  state.items.reduce((sum, item) => sum + item.quantity, 0)

/** Selector: quantity of one cart line (a product in a specific grind), or 0 if not in the cart. */
export const selectLineQuantity =
  (lineId: string) =>
  (state: CartState): number =>
    state.items.find((item) => item.id === lineId)?.quantity ?? 0

/** Selector: units of a product already in the cart, across all grinds. */
export const selectUnitsOfProduct =
  (productId: string) =>
  (state: CartState): number =>
    unitsOfProduct(state.items, productId)
