import type { GrindOption, Product } from './product'

/** One line in the shopping cart: a product in a specific grind. */
export interface CartItem {
  /** Unique line id made from the product id and grind, e.g. "benguet-highland:Whole Bean". */
  id: string
  product: Product
  grind: GrindOption
  quantity: number
}

/** Price breakdown shown in the cart's order summary. */
export interface CartTotals {
  itemCount: number
  subtotal: number
  shipping: number
  total: number
}

/** Data held by the cart store. */
export interface CartData {
  items: CartItem[]
}

/** Actions that change the cart. */
export interface CartActions {
  /** Adds a product to the cart and returns how many units were actually added (limited by that grind's stock). */
  addItem: (product: Product, grind: GrindOption, quantity?: number) => number
  removeItem: (lineId: string) => void
  /** Sets a line's quantity. A quantity of 0 or less removes the line. */
  updateQuantity: (lineId: string, quantity: number) => void
  clearCart: () => void
  /** Places the order: removes the purchased units from stock, then empties the cart. */
  checkout: () => void
}

/** The full Zustand cart store: data plus actions. */
export type CartState = CartData & CartActions
