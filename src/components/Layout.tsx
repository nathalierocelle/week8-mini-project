import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { toast } from 'sonner'
import { SiteHeader } from '@/components/SiteHeader'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Toaster } from '@/components/ui/sonner'
import { useInventoryStore } from '@/store/inventoryStore'

/** Scrolls back to the top whenever the page changes. */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

/** Shared page frame: header, page content and footer. */
export function Layout() {
  const resetStock = useInventoryStore((state) => state.resetStock)

  const handleResetStock = () => {
    resetStock()
    toast.success('Demo stock has been reset')
  }

  return (
    <div className="flex min-h-svh flex-col">
      <ScrollToTop />
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-10">
        <Outlet />
      </main>
      <footer className="mt-10">
        <Separator />
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:justify-between">
          <p>© 2026 Kape Kultura. Freshly roasted Filipino coffee.</p>
          <div className="flex items-center gap-3">
            <p>Mini Project 2 · AIM-FSDAI</p>
            <Button variant="link" size="sm" className="h-auto p-0 text-muted-foreground" onClick={handleResetStock}>
              Reset demo stock
            </Button>
          </div>
        </div>
      </footer>
      <Toaster position="bottom-right" richColors closeButton />
    </div>
  )
}
