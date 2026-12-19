import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { useCartStore } from '@/store/cartStore'
import type { GrindOption, Product } from '@/types'

/** Returns a function that adds a product to the cart and shows a toast with the result. */
export function useAddToCart(): (product: Product, grind: GrindOption, quantity?: number) => void {
  const addItem = useCartStore((state) => state.addItem)
  const navigate = useNavigate()

  return (product, grind, quantity = 1) => {
    const added = addItem(product, grind, quantity)

    if (added === 0) {
      toast.error(`No more ${product.name} (${grind}) available`, {
        description: 'You already have all our remaining stock of this grind in your cart.',
      })
      return
    }

    const unit = added === 1 ? 'bag' : 'bags'
    toast.success(`Added ${added} ${unit} to your cart`, {
      description: added < quantity
        ? `${product.name} (${grind}). Only ${added} more could be added because of limited stock.`
        : `${product.name} (${grind})`,
      action: { label: 'View cart', onClick: () => navigate('/cart') },
    })
  }
}
