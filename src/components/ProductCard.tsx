import { MapPin, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router'
import { CoffeeBagArt } from '@/components/CoffeeBagArt'
import { RatingStars } from '@/components/RatingStars'
import { AspectRatio } from '@/components/ui/aspect-ratio'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useAddToCart } from '@/hooks/useAddToCart'
import { formatPeso, formatWeight } from '@/lib/format'
import { GRIND_OPTIONS } from '@/data/products'
import { useCartStore } from '@/store/cartStore'
import { totalOf, useGrindStock } from '@/store/inventoryStore'
import type { CartItem, GrindOption, GrindStock, Product } from '@/types'

interface ProductCardProps {
  product: Product
}

/**
 * Grind used by the quick "Add" button: Whole Bean if there are bags left,
 * otherwise the first grind that still has bags not already in the cart.
 */
function pickQuickAddGrind(product: Product, grindStock: GrindStock, items: CartItem[]): GrindOption | undefined {
  const inCart = (grind: GrindOption): number =>
    items.find((item) => item.product.id === product.id && item.grind === grind)?.quantity ?? 0
  return GRIND_OPTIONS.find((grind) => grindStock[grind] - inCart(grind) > 0)
}

/** A product tile for the listing grid, with a quick "add to cart" button. */
export function ProductCard({ product }: ProductCardProps) {
  const addToCart = useAddToCart()
  const grindStock = useGrindStock(product.id)
  const items = useCartStore((state) => state.items)
  const stock = totalOf(grindStock)
  const outOfStock = stock === 0
  const quickAddGrind = pickQuickAddGrind(product, grindStock, items)
  const detailUrl = `/product/${product.id}`

  return (
    <Card className="group h-full gap-0 overflow-hidden pt-0 transition-shadow hover:shadow-md">
      <Link to={detailUrl} className="relative block" tabIndex={-1} aria-hidden="true">
        <AspectRatio ratio={4 / 3}>
          <CoffeeBagArt
            artwork={product.artwork}
            roast={product.roast}
            label=""
            wide
            className="transition-transform duration-300 group-hover:scale-105"
          />
        </AspectRatio>
        <div className="absolute top-3 left-3 flex gap-1.5">
          {product.featured && <Badge>Featured</Badge>}
          {outOfStock && <Badge variant="secondary">Sold out</Badge>}
          {!outOfStock && stock <= 5 && (
            <Badge className="bg-destructive text-white">Only {stock} left</Badge>
          )}
        </div>
      </Link>

      <CardHeader className="pt-4">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="size-3.5" aria-hidden="true" />
          {product.origin.province}, {product.origin.islandGroup}
        </div>
        <CardTitle className="text-base">
          <Link to={detailUrl} className="hover:underline">
            {product.name}
          </Link>
        </CardTitle>
        <CardDescription className="line-clamp-2">{product.shortDescription}</CardDescription>
      </CardHeader>

      <CardContent className="mt-3 flex flex-1 flex-col gap-3">
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="outline">{product.roast} roast</Badge>
          <Badge variant="outline">{product.variety}</Badge>
        </div>
        <RatingStars rating={product.rating} reviewCount={product.reviewCount} />
      </CardContent>

      <CardFooter className="mt-4 flex items-center justify-between gap-2 border-t pt-4">
        <div>
          <p className="text-lg font-semibold">{formatPeso(product.price)}</p>
          <p className="text-xs text-muted-foreground">{formatWeight(product.weightGrams)} bag</p>
        </div>
        <Button
          onClick={() => quickAddGrind && addToCart(product, quickAddGrind)}
          disabled={!quickAddGrind}
          aria-label={`Add ${product.name} to cart`}
        >
          <ShoppingBag data-icon="inline-start" />
          {outOfStock ? 'Sold out' : 'Add'}
        </Button>
      </CardFooter>
    </Card>
  )
}
