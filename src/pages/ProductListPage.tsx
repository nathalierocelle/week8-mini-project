import { useMemo, useState } from 'react'
import { Search, SearchX } from 'lucide-react'
import { ProductCard } from '@/components/ProductCard'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { ROAST_LEVELS, products } from '@/data/products'
import type { IslandGroup, Product, ProductFilters, RoastLevel, SortOption } from '@/types'

interface Option<T extends string> {
  value: T
  label: string
}

const SORT_OPTIONS: Option<SortOption>[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'name', label: 'Name: A to Z' },
]

const ISLAND_OPTIONS: Option<IslandGroup | 'All'>[] = [
  { value: 'All', label: 'All regions' },
  { value: 'Luzon', label: 'Luzon' },
  { value: 'Visayas', label: 'Visayas' },
  { value: 'Mindanao', label: 'Mindanao' },
]

const DEFAULT_FILTERS: ProductFilters = {
  search: '',
  roast: 'All',
  islandGroup: 'All',
  sort: 'featured',
}

const ROAST_VALUES: string[] = ROAST_LEVELS
const isRoastLevel = (value: string): value is RoastLevel => ROAST_VALUES.includes(value)
const isIslandGroup = (value: string): value is IslandGroup | 'All' =>
  ISLAND_OPTIONS.some((option) => option.value === value)
const isSortOption = (value: string): value is SortOption =>
  SORT_OPTIONS.some((option) => option.value === value)

function compareProducts(sort: SortOption): (a: Product, b: Product) => number {
  switch (sort) {
    case 'price-asc':
      return (a, b) => a.price - b.price
    case 'price-desc':
      return (a, b) => b.price - a.price
    case 'rating':
      return (a, b) => b.rating - a.rating
    case 'name':
      return (a, b) => a.name.localeCompare(b.name)
    case 'featured':
      return (a, b) => Number(b.featured) - Number(a.featured)
  }
}

function filterProducts(list: Product[], filters: ProductFilters): Product[] {
  const query = filters.search.trim().toLowerCase()

  return list
    .filter((product) => filters.roast === 'All' || product.roast === filters.roast)
    .filter((product) => filters.islandGroup === 'All' || product.origin.islandGroup === filters.islandGroup)
    .filter((product) => {
      if (!query) return true
      const haystack = [
        product.name,
        product.origin.province,
        product.origin.town,
        product.variety,
        ...product.tastingNotes,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(query)
    })
    .sort(compareProducts(filters.sort))
}

/** Page 1: grid of all coffees with search, filters and sorting. */
export function ProductListPage() {
  const [filters, setFilters] = useState<ProductFilters>(DEFAULT_FILTERS)
  const visibleProducts = useMemo(() => filterProducts(products, filters), [filters])

  const updateFilter = <K extends keyof ProductFilters>(key: K, value: ProductFilters[K]) => {
    setFilters((current) => ({ ...current, [key]: value }))
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="rounded-2xl bg-primary px-6 py-10 text-primary-foreground sm:px-10 sm:py-14">
        <p className="text-sm font-medium tracking-widest text-primary-foreground/70 uppercase">
          Freshly roasted · Locally sourced
        </p>
        <h1 className="mt-2 max-w-xl font-heading text-3xl font-bold tracking-tight sm:text-5xl">
          Filipino specialty coffee, from farm to cup.
        </h1>
        <p className="mt-4 max-w-lg text-primary-foreground/80">
          From the highlands of Benguet to the slopes of Mt. Apo, discover beans grown by local
          farmers across Luzon, Visayas and Mindanao.
        </p>
      </section>

      <section aria-labelledby="shop-heading" className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 id="shop-heading" className="font-heading text-2xl font-semibold tracking-tight">
            Shop all coffee
          </h2>
          <p className="text-sm text-muted-foreground">
            Showing {visibleProducts.length} of {products.length} coffees
          </p>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              placeholder="Search by name, origin or tasting note..."
              value={filters.search}
              onChange={(event) => updateFilter('search', event.target.value)}
              className="h-9 pl-8"
              aria-label="Search coffees"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:flex">
            <Select
              value={filters.islandGroup}
              onValueChange={(value) => isIslandGroup(value) && updateFilter('islandGroup', value)}
            >
              <SelectTrigger className="w-full sm:w-40" aria-label="Filter by region">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ISLAND_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={filters.sort}
              onValueChange={(value) => isSortOption(value) && updateFilter('sort', value)}
            >
              <SelectTrigger className="w-full sm:w-48" aria-label="Sort products">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <ToggleGroup
          type="single"
          variant="outline"
          value={filters.roast}
          onValueChange={(value) =>
            updateFilter('roast', isRoastLevel(value) ? value : 'All')
          }
          aria-label="Filter by roast level"
          className="flex-wrap"
        >
          <ToggleGroupItem value="All">All roasts</ToggleGroupItem>
          {ROAST_LEVELS.map((roast) => (
            <ToggleGroupItem key={roast} value={roast}>
              {roast}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        {visibleProducts.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <SearchX className="size-10 text-muted-foreground" aria-hidden="true" />
              <div>
                <p className="font-medium">No coffees match your filters</p>
                <p className="text-sm text-muted-foreground">Try a different search or roast level.</p>
              </div>
              <Button variant="outline" onClick={() => setFilters(DEFAULT_FILTERS)}>
                Clear filters
              </Button>
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  )
}
