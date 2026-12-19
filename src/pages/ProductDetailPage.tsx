import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Check, Coffee, ShoppingBag, Truck } from 'lucide-react'
import { CoffeeBagArt } from '@/components/CoffeeBagArt'
import { ProductCard } from '@/components/ProductCard'
import { QuantitySelector } from '@/components/QuantitySelector'
import { RatingStars } from '@/components/RatingStars'
import { AspectRatio } from '@/components/ui/aspect-ratio'
import { Badge } from '@/components/ui/badge'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { GRIND_OPTIONS, getProductById, products } from '@/data/products'
import { useAddToCart } from '@/hooks/useAddToCart'
import { formatPeso, formatWeight } from '@/lib/format'
import {
  FREE_SHIPPING_THRESHOLD,
  getLineId,
  selectLineQuantity,
  selectUnitsOfProduct,
  useCartStore,
} from '@/store/cartStore'
import { totalOf, useGrindStock } from '@/store/inventoryStore'
import { NotFoundPage } from '@/pages/NotFoundPage'
import type { GrindOption, Product } from '@/types'

const GRIND_VALUES: string[] = GRIND_OPTIONS
const isGrindOption = (value: string): value is GrindOption => GRIND_VALUES.includes(value)

interface SpecRow {
  label: string
  value: string
}

function getSpecs(product: Product): SpecRow[] {
  return [
    { label: 'Origin', value: `${product.origin.town}, ${product.origin.province}` },
    { label: 'Region', value: product.origin.islandGroup },
    { label: 'Altitude', value: `${product.origin.altitudeMasl.toLocaleString()} masl` },
    { label: 'Variety', value: product.variety },
    { label: 'Process', value: product.process },
    { label: 'Roast', value: product.roast },
    { label: 'Net weight', value: formatWeight(product.weightGrams) },
  ]
}

/** Up to three other coffees, preferring the same roast level. */
function getRelatedProducts(product: Product): Product[] {
  const others = products.filter((other) => other.id !== product.id)
  const sameRoast = others.filter((other) => other.roast === product.roast)
  const rest = others.filter((other) => other.roast !== product.roast)
  return [...sameRoast, ...rest].slice(0, 3)
}

interface ProductDetailProps {
  product: Product
}

function ProductDetail({ product }: ProductDetailProps) {
  const addToCart = useAddToCart()
  const grindStock = useGrindStock(product.id)
  const stock = totalOf(grindStock)
  const inCart = useCartStore(selectUnitsOfProduct(product.id))
  // Start on the first grind that has bags left, so the page never opens on a sold-out grind.
  const [grind, setGrind] = useState<GrindOption>(
    () => GRIND_OPTIONS.find((option) => grindStock[option] > 0) ?? 'Whole Bean',
  )
  const [quantity, setQuantity] = useState(1)

  const grindInCart = useCartStore(selectLineQuantity(getLineId(product.id, grind)))
  const remaining = grindStock[grind] - grindInCart
  const canAdd = remaining > 0
  const safeQuantity = Math.min(quantity, Math.max(remaining, 1))

  const handleAdd = () => {
    addToCart(product, grind, safeQuantity)
    setQuantity(1)
  }

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/">Shop</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{product.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="grid gap-8 md:grid-cols-2 lg:gap-12">
          <Card className="overflow-hidden py-0 md:sticky md:top-24 md:self-start">
            <AspectRatio ratio={1}>
              <CoffeeBagArt
                artwork={product.artwork}
                roast={product.roast}
                label={`${product.name} coffee bag`}
              />
            </AspectRatio>
          </Card>

          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-1.5">
                <Badge>{product.roast} roast</Badge>
                <Badge variant="outline">{product.variety}</Badge>
                <Badge variant="outline">{product.process} process</Badge>
              </div>
              <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
                {product.name}
              </h1>
              <RatingStars rating={product.rating} reviewCount={product.reviewCount} />
              <p className="flex items-baseline gap-2">
                <span className="text-2xl font-semibold">{formatPeso(product.price)}</span>
                <span className="text-sm text-muted-foreground">/ {formatWeight(product.weightGrams)} bag</span>
              </p>
            </div>

            <p className="leading-relaxed text-muted-foreground">{product.description}</p>

            <div className="flex flex-col gap-2">
              <h2 className="text-sm font-medium">Tasting notes</h2>
              <div className="flex flex-wrap gap-2">
                {product.tastingNotes.map((note) => (
                  <Badge key={note} variant="secondary" className="px-3 py-1 text-sm">
                    {note}
                  </Badge>
                ))}
              </div>
            </div>

            <Separator />

            <div className="flex flex-col gap-2">
              <h2 id="grind-label" className="text-sm font-medium">Grind</h2>
              <ToggleGroup
                type="single"
                variant="outline"
                value={grind}
                onValueChange={(value) => isGrindOption(value) && setGrind(value)}
                aria-labelledby="grind-label"
                className="flex-wrap"
              >
                {GRIND_OPTIONS.map((option) => (
                  <ToggleGroupItem
                    key={option}
                    value={option}
                    disabled={grindStock[option] === 0}
                    aria-label={`${option}, ${grindStock[option]} in stock`}
                  >
                    {option}
                    <span className="text-xs text-muted-foreground tabular-nums">
                      ({grindStock[option]})
                    </span>
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>

            <div className="flex flex-col gap-3">
              <h2 className="text-sm font-medium">Quantity</h2>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <QuantitySelector
                  value={safeQuantity}
                  onChange={setQuantity}
                  max={Math.max(remaining, 1)}
                  itemName={product.name}
                  className="self-start"
                />
                <Button size="lg" className="h-10 flex-1" onClick={handleAdd} disabled={!canAdd}>
                  <ShoppingBag data-icon="inline-start" />
                  {stock === 0
                    ? 'Sold out'
                    : canAdd
                      ? `Add to cart · ${formatPeso(product.price * safeQuantity)}`
                      : grindStock[grind] === 0
                        ? `${grind} is sold out`
                        : `All ${grind} stock in your cart`}
                </Button>
              </div>
              <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                {stock === 0 ? (
                  <p>This lot is sold out. Check back after the next harvest.</p>
                ) : (
                  <p>
                    {remaining > 0
                      ? `${remaining} ${grind} ${remaining === 1 ? 'bag' : 'bags'} available`
                      : `No more ${grind} bags available`}
                    {` · ${stock} bags in stock across all grinds`}
                  </p>
                )}
                {inCart > 0 && (
                  <p className="flex items-center gap-1 text-foreground">
                    <Check className="size-4 text-green-600" aria-hidden="true" />
                    {inCart} in your cart ·{' '}
                    <Link to="/cart" className="underline underline-offset-4">View cart</Link>
                  </p>
                )}
                <p className="flex items-center gap-1">
                  <Truck className="size-4" aria-hidden="true" />
                  Free shipping on orders over {formatPeso(FREE_SHIPPING_THRESHOLD)}
                </p>
              </div>
            </div>

            <Tabs defaultValue="details">
              <TabsList>
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="brewing">Brewing</TabsTrigger>
              </TabsList>
              <TabsContent value="details">
                <Card className="py-0">
                  <CardContent className="px-0">
                    <dl className="divide-y">
                      {getSpecs(product).map((spec) => (
                        <div key={spec.label} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
                          <dt className="text-muted-foreground">{spec.label}</dt>
                          <dd className="text-right font-medium">{spec.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="brewing">
                <Card>
                  <CardContent className="flex flex-col gap-3 text-sm">
                    <p className="flex items-center gap-2 text-muted-foreground">
                      <Coffee className="size-4" aria-hidden="true" />
                      Recommended brewing methods for this coffee:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {product.brewMethods.map((method) => (
                        <Badge key={method} variant="outline">{method}</Badge>
                      ))}
                    </div>
                    <p className="text-muted-foreground">
                      Start with 15 g of coffee for every 250 ml of water, then adjust to taste.
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      <section aria-labelledby="related-heading" className="flex flex-col gap-5">
        <h2 id="related-heading" className="font-heading text-2xl font-semibold tracking-tight">
          You might also like
        </h2>
        <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3">
          {getRelatedProducts(product).map((related) => (
            <ProductCard key={related.id} product={related} />
          ))}
        </div>
      </section>
    </div>
  )
}

/** Page 2: full details for one coffee, chosen by the :id in the URL. */
export function ProductDetailPage() {
  const { id = '' } = useParams()
  const product = getProductById(id)

  if (!product) {
    return (
      <NotFoundPage
        title="Coffee not found"
        message="We couldn't find that coffee. It may have been removed or the link may be wrong."
      />
    )
  }

  // The key resets the grind and quantity when moving to a different product.
  return <ProductDetail key={product.id} product={product} />
}
