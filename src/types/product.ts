/** Roast levels offered by the store, from lightest to darkest. */
export type RoastLevel = 'Light' | 'Medium' | 'Medium-Dark' | 'Dark'

/** The four coffee species grown commercially in the Philippines. */
export type CoffeeVariety = 'Arabica' | 'Robusta' | 'Liberica' | 'Excelsa'

/** Post-harvest processing method used at the farm. */
export type ProcessMethod = 'Washed' | 'Natural' | 'Honey'

/** Major island groups of the Philippines. */
export type IslandGroup = 'Luzon' | 'Visayas' | 'Mindanao'

/** Brewing methods a coffee is recommended for. */
export type BrewMethod = 'Espresso' | 'Pour Over' | 'French Press' | 'Moka Pot' | 'Cold Brew' | 'Drip'

/** How the beans are ground before shipping. */
export type GrindOption = 'Whole Bean' | 'Espresso' | 'Drip' | 'French Press'

/** Where a coffee is grown. */
export interface CoffeeOrigin {
  province: string
  town: string
  islandGroup: IslandGroup
  /** Altitude in metres above sea level. */
  altitudeMasl: number
}

/** Colours used to draw the product's bag illustration. */
export interface ProductArtwork {
  bagColor: string
  labelColor: string
  accentColor: string
  /** Short text printed on the bag label, e.g. "BENGUET". */
  labelText: string
}

/** A coffee product sold in the store. */
export interface Product {
  id: string
  name: string
  shortDescription: string
  description: string
  variety: CoffeeVariety
  roast: RoastLevel
  process: ProcessMethod
  origin: CoffeeOrigin
  tastingNotes: string[]
  brewMethods: BrewMethod[]
  /** Price in Philippine pesos for one bag. */
  price: number
  weightGrams: number
  /** Total starting stock. The inventory store splits it randomly across the grinds and tracks it live. */
  stock: number
  /** Average customer rating from 0 to 5. */
  rating: number
  reviewCount: number
  featured: boolean
  artwork: ProductArtwork
}

/** Sort options available on the product listing page. */
export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name' | 'rating'

/** Filter values chosen on the product listing page. */
export interface ProductFilters {
  search: string
  roast: RoastLevel | 'All'
  islandGroup: IslandGroup | 'All'
  sort: SortOption
}
