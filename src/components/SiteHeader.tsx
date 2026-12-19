import { Coffee, Menu, ShoppingBag } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { selectItemCount, useCartStore } from '@/store/cartStore'

interface NavItem {
  to: string
  label: string
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Shop' },
  { to: '/cart', label: 'Cart' },
]

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-heading text-lg font-bold tracking-tight">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Coffee className="size-4" />
      </span>
      Kape Kultura
    </Link>
  )
}

/** Sticky header with the logo, navigation, a mobile menu and the cart button. */
export function SiteHeader() {
  const itemCount = useCartStore(selectItemCount)
  const cartLabel = `Cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Logo />

        <nav className="hidden items-center gap-1 sm:flex" aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <Button key={item.to} asChild variant="ghost">
              <NavLink
                to={item.to}
                end
                className={({ isActive }) => cn(isActive && 'bg-muted text-foreground')}
              >
                {item.label}
              </NavLink>
            </Button>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Button asChild variant="outline" size="icon-lg" className="relative">
            <Link to="/cart" aria-label={cartLabel}>
              <ShoppingBag />
              {itemCount > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 min-w-5 rounded-full px-1 tabular-nums">
                  {itemCount}
                </Badge>
              )}
            </Link>
          </Button>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon-lg" className="sm:hidden" aria-label="Open menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle>Kape Kultura</SheetTitle>
                <SheetDescription>Filipino specialty coffee</SheetDescription>
              </SheetHeader>
              <Separator />
              <nav className="flex flex-col gap-1 px-4" aria-label="Mobile">
                {NAV_ITEMS.map((item) => (
                  <SheetClose asChild key={item.to}>
                    <Button asChild variant="ghost" size="lg" className="justify-start">
                      <NavLink
                        to={item.to}
                        end
                        className={({ isActive }) => cn(isActive && 'bg-muted text-foreground')}
                      >
                        {item.label}
                        {item.to === '/cart' && itemCount > 0 && (
                          <Badge variant="secondary" className="ml-auto">
                            {itemCount}
                          </Badge>
                        )}
                      </NavLink>
                    </Button>
                  </SheetClose>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
