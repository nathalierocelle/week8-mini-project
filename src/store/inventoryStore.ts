import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { GRIND_OPTIONS, products } from '@/data/products'
import type { GrindOption, GrindStock, InventoryState, StockLevels } from '@/types'

/** A GrindStock with every grind set to 0. */
function emptyGrindStock(): GrindStock {
  return { 'Whole Bean': 0, Espresso: 0, Drip: 0, 'French Press': 0 }
}

/**
 * Splits a total number of bags across the four grinds at random.
 * Each grind gets a random weight, then the bags are shared out by weight,
 * so the split varies (e.g. 40 → 7 / 14 / 3 / 16) and always adds up to the total.
 */
export function randomGrindSplit(total: number): GrindStock {
  const split = emptyGrindStock()
  if (total <= 0) return split

  const weights = GRIND_OPTIONS.map(() => Math.random() + 0.05)
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0)

  let assigned = 0
  GRIND_OPTIONS.forEach((grind, index) => {
    const share = Math.floor((total * weights[index]) / weightSum)
    split[grind] = share
    assigned += share
  })

  // Hand out the bags lost to rounding down, one at a time, to random grinds.
  for (let left = total - assigned; left > 0; left--) {
    const grind = GRIND_OPTIONS[Math.floor(Math.random() * GRIND_OPTIONS.length)]
    split[grind] += 1
  }
  return split
}

/** Fresh stock for every product: its starting stock split randomly across grinds. */
function initialStock(): StockLevels {
  return Object.fromEntries(products.map((product) => [product.id, randomGrindSplit(product.stock)]))
}

/** Checks that a saved value really is a GrindStock (older saves stored a single number). */
function isGrindStock(value: unknown): value is GrindStock {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return GRIND_OPTIONS.every((grind) => typeof record[grind] === 'number')
}

export const useInventoryStore = create<InventoryState>()(
  persist(
    (set, get) => ({
      stock: initialStock(),

      purchase: (items) => {
        const next: StockLevels = { ...get().stock }
        for (const item of items) {
          const current = next[item.product.id] ?? emptyGrindStock()
          next[item.product.id] = {
            ...current,
            [item.grind]: Math.max(current[item.grind] - item.quantity, 0),
          }
        }
        set({ stock: next })
      },

      resetStock: () => set({ stock: initialStock() }),
    }),
    {
      name: 'kape-kultura-inventory',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ stock: state.stock }),
      // Keep valid saved stock; anything missing or in an old format gets a fresh random split.
      merge: (persisted, current) => {
        const saved: unknown =
          typeof persisted === 'object' && persisted !== null && 'stock' in persisted
            ? persisted.stock
            : undefined
        const savedRecord: Record<string, unknown> =
          typeof saved === 'object' && saved !== null ? { ...saved } : {}

        const stock: StockLevels = {}
        for (const [productId, fresh] of Object.entries(current.stock)) {
          const entry = savedRecord[productId]
          stock[productId] = isGrindStock(entry) ? entry : fresh
        }
        return { ...current, stock }
      },
    },
  ),
)

// Zustand only saves when state changes, so a freshly generated random split would be
// re-rolled on every reload. Saving once right after loading keeps the split fixed.
useInventoryStore.setState({ stock: useInventoryStore.getState().stock })

/** Reads one grind's current stock outside React (used by the cart store). */
export function getGrindStock(productId: string, grind: GrindOption): number {
  return useInventoryStore.getState().stock[productId]?.[grind] ?? 0
}

/** Adds up every grind's stock. */
export function totalOf(grindStock: GrindStock | undefined): number {
  if (!grindStock) return 0
  return GRIND_OPTIONS.reduce((sum, grind) => sum + grindStock[grind], 0)
}

const EMPTY_GRIND_STOCK: GrindStock = emptyGrindStock()

/** Hook: the per-grind stock of one product, re-rendering when it changes. */
export function useGrindStock(productId: string): GrindStock {
  return useInventoryStore((state) => state.stock[productId] ?? EMPTY_GRIND_STOCK)
}
