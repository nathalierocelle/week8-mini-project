import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface QuantitySelectorProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max: number
  /** Used in the buttons' accessible labels, e.g. "Sagada Mountain Arabica". */
  itemName?: string
  size?: 'sm' | 'default'
  className?: string
}

/** A minus / value / plus control for choosing a quantity. */
export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max,
  itemName,
  size = 'default',
  className,
}: QuantitySelectorProps) {
  const suffix = itemName ? ` of ${itemName}` : ''
  const buttonSize = size === 'sm' ? 'icon-sm' : 'icon'

  return (
    <div className={cn('inline-flex items-center rounded-lg border bg-background', className)}>
      <Button
        type="button"
        variant="ghost"
        size={buttonSize}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={`Decrease quantity${suffix}`}
      >
        <Minus />
      </Button>
      <span
        className={cn('text-center font-medium tabular-nums', size === 'sm' ? 'w-7 text-sm' : 'w-9')}
        aria-live="polite"
      >
        {value}
      </span>
      <Button
        type="button"
        variant="ghost"
        size={buttonSize}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={`Increase quantity${suffix}`}
      >
        <Plus />
      </Button>
    </div>
  )
}
