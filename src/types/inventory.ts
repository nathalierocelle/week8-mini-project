import type { CartItem } from './cart'
import type { GrindOption } from './product'

/** Bags left for each grind of one product, e.g. { 'Whole Bean': 10, Espresso: 5, ... }. */
export type GrindStock = Record<GrindOption, number>

/** Stock for every product, keyed by product id. */
export type StockLevels = Record<string, GrindStock>

/** The Zustand inventory store: live stock levels and the actions that change them. */
export interface InventoryState {
  stock: StockLevels
  /** Subtracts purchased quantities from each grind's stock (called on checkout). */
  purchase: (items: CartItem[]) => void
  /** Restocks every product, splitting its starting stock across grinds at random again. */
  resetStock: () => void
}
