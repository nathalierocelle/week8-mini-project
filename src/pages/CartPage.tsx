import { Link, useNavigate } from 'react-router'
import { ArrowLeft, ShoppingBag, Trash2, Truck } from 'lucide-react'
import { toast } from 'sonner'
import { CoffeeBagArt } from '@/components/CoffeeBagArt'
import { QuantitySelector } from '@/components/QuantitySelector'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { formatPeso, formatWeight } from '@/lib/format'
import { FREE_SHIPPING_THRESHOLD, calculateTotals, useCartStore } from '@/store/cartStore'
import { useInventoryStore } from '@/store/inventoryStore'
import type { CartItem, CartTotals } from '@/types'

interface CartLineProps {
  item: CartItem
  /** Most units this line can hold: the stock of its grind. */
  maxQuantity: number
}

function CartLine({ item, maxQuantity }: CartLineProps) {
  const updateQuantity = useCartStore((state) => state.updateQuantity)
  const removeItem = useCartStore((state) => state.removeItem)
  const { product } = item

  const handleRemove = () => {
    removeItem(item.id)
    toast(`Removed ${product.name} from your cart`)
  }

  return (
    <li className="flex gap-4 py-4 first:pt-0 last:pb-0">
      <Link
        to={`/product/${product.id}`}
        className="size-20 shrink-0 overflow-hidden rounded-lg border sm:size-24"
        tabIndex={-1}
        aria-hidden="true"
      >
        <CoffeeBagArt artwork={product.artwork} roast={product.roast} label="" />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Link to={`/product/${product.id}`} className="font-medium hover:underline">
            {product.name}
          </Link>
          <p className="text-sm text-muted-foreground">
            {item.grind} · {product.roast} roast · {formatWeight(product.weightGrams)}
          </p>
          <p className="mt-1 text-sm">{formatPeso(product.price)} each</p>
        </div>

        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
          <p className="order-last font-semibold tabular-nums sm:order-first">
            {formatPeso(product.price * item.quantity)}
          </p>
          <div className="flex items-center gap-2">
            <QuantitySelector
              value={item.quantity}
              onChange={(quantity) => updateQuantity(item.id, quantity)}
              max={maxQuantity}
              itemName={product.name}
              size="sm"
            />
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleRemove}
              aria-label={`Remove ${product.name} (${item.grind}) from cart`}
            >
              <Trash2 />
            </Button>
          </div>
        </div>
      </div>
    </li>
  )
}

interface OrderSummaryProps {
  totals: CartTotals
  onCheckout: () => void
}

function OrderSummary({ totals, onCheckout }: OrderSummaryProps) {
  const toFreeShipping = FREE_SHIPPING_THRESHOLD - totals.subtotal

  return (
    <Card className="lg:sticky lg:top-24">
      <CardHeader>
        <CardTitle>Order summary</CardTitle>
        <CardDescription>
          {totals.itemCount} {totals.itemCount === 1 ? 'bag' : 'bags'} in your cart
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="tabular-nums">{formatPeso(totals.subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Shipping</span>
          <span className="tabular-nums">
            {totals.shipping === 0 ? 'Free' : formatPeso(totals.shipping)}
          </span>
        </div>
        {toFreeShipping > 0 && (
          <p className="flex items-start gap-2 rounded-lg bg-muted p-3 text-muted-foreground">
            <Truck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            Add {formatPeso(toFreeShipping)} more to get free shipping.
          </p>
        )}
        <Separator />
        <div className="flex justify-between text-base font-semibold">
          <span>Total</span>
          <span className="tabular-nums">{formatPeso(totals.total)}</span>
        </div>
      </CardContent>
      <CardFooter className="flex-col gap-2">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button size="lg" className="h-10 w-full">Checkout</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Place your order?</AlertDialogTitle>
              <AlertDialogDescription>
                Your total is {formatPeso(totals.total)}. This is a demo store, so no payment will be
                taken and your cart will be cleared.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep shopping</AlertDialogCancel>
              <AlertDialogAction onClick={onCheckout}>Place order</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Button asChild variant="outline" size="lg" className="h-10 w-full">
          <Link to="/">
            <ArrowLeft data-icon="inline-start" />
            Continue shopping
          </Link>
        </Button>
      </CardFooter>
    </Card>
  )
}

function EmptyCart() {
  return (
    <Card className="w-full">
      <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-muted">
          <ShoppingBag className="size-6 text-muted-foreground" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-heading text-lg font-semibold">Your cart is empty</h2>
          <p className="text-sm text-muted-foreground">
            Find a coffee you love and it will show up here.
          </p>
        </div>
        <Button asChild size="lg">
          <Link to="/">Browse coffees</Link>
        </Button>
      </CardContent>
    </Card>
  )
}

/** Page 3: everything in the cart, with quantity controls and an order summary. */
export function CartPage() {
  const items = useCartStore((state) => state.items)
  const clearCart = useCartStore((state) => state.clearCart)
  const checkout = useCartStore((state) => state.checkout)
  const stock = useInventoryStore((state) => state.stock)
  const navigate = useNavigate()
  const totals = calculateTotals(items)

  /** Most bags a line can hold: the stock of that product's grind. */
  const maxFor = (line: CartItem): number => stock[line.product.id]?.[line.grind] ?? 0

  const handleCheckout = () => {
    checkout()
    toast.success('Order placed. Salamat!', {
      description: 'Your coffee will be roasted and shipped within 2–3 days.',
    })
    navigate('/')
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight">Your cart</h1>
        <p className="text-sm text-muted-foreground">Review your coffee before checking out.</p>
      </div>

      {items.length === 0 ? (
        <EmptyCart />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Items</CardTitle>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-muted-foreground">
                    <Trash2 data-icon="inline-start" />
                    Clear cart
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Clear your cart?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This removes all {totals.itemCount} bags from your cart.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction variant="destructive" onClick={clearCart}>
                      Clear cart
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardHeader>
            <CardContent>
              <ul className="divide-y">
                {items.map((item) => (
                  <CartLine key={item.id} item={item} maxQuantity={maxFor(item)} />
                ))}
              </ul>
            </CardContent>
          </Card>

          <OrderSummary totals={totals} onCheckout={handleCheckout} />
        </div>
      )}
    </div>
  )
}
