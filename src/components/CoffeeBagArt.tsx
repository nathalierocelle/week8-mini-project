import { cn } from '@/lib/utils'
import { ROAST_LEVELS } from '@/data/products'
import type { ProductArtwork, RoastLevel } from '@/types'

interface CoffeeBagArtProps {
  artwork: ProductArtwork
  roast: RoastLevel
  /** Accessible description of the image. */
  label: string
  /** Crop to a 4:3 frame instead of a square. */
  wide?: boolean
  className?: string
}

/** Draws a coffee bag illustration from a product's artwork colours. */
export function CoffeeBagArt({ artwork, roast, label, wide = false, className }: CoffeeBagArtProps) {
  const { bagColor, labelColor, accentColor, labelText } = artwork
  const roastIndex = ROAST_LEVELS.indexOf(roast)
  const fontSize = labelText.length > 8 ? 11 : 13
  // 'wide' crops the square drawing to 4:3 so it fills a landscape frame without letterboxing.
  const viewBox = wide ? '-20 30 340 255' : '0 0 300 300'

  return (
    <svg
      viewBox={viewBox}
      role="img"
      aria-label={label}
      className={cn('h-full w-full', className)}
    >
      <rect x="-40" y="-40" width="380" height="380" fill="#fff" />
      <rect x="-40" y="-40" width="380" height="380" fill={accentColor} opacity="0.18" />
      <circle cx="240" cy="60" r="70" fill={accentColor} opacity="0.18" />
      <circle cx="50" cy="260" r="55" fill={bagColor} opacity="0.1" />

      {/* Shadow */}
      <ellipse cx="150" cy="268" rx="78" ry="10" fill="#000" opacity="0.12" />

      {/* Bag body */}
      <path d="M92 78 L208 78 L218 262 L82 262 Z" fill={bagColor} />
      {/* Side gussets */}
      <path d="M92 78 L82 262 L96 262 L102 78 Z" fill="#000" opacity="0.12" />
      <path d="M208 78 L218 262 L204 262 L198 78 Z" fill="#fff" opacity="0.08" />
      {/* Folded top */}
      <path d="M96 44 L204 44 L208 78 L92 78 Z" fill={bagColor} />
      <path d="M96 44 L204 44 L206 58 L94 58 Z" fill="#000" opacity="0.18" />
      {/* Valve */}
      <circle cx="150" cy="98" r="6" fill="#000" opacity="0.2" />

      {/* Label */}
      <rect x="108" y="120" width="84" height="104" rx="6" fill={labelColor} />
      <rect x="108" y="120" width="84" height="8" rx="3" fill={accentColor} />

      {/* Coffee bean */}
      <g transform="translate(150 152) rotate(-25)">
        <ellipse rx="13" ry="18" fill={bagColor} />
        <path d="M0 -16 C -6 -6, 6 6, 0 16" stroke={labelColor} strokeWidth="2.5" fill="none" />
      </g>

      <text
        x="150"
        y="192"
        textAnchor="middle"
        fontFamily="Geist Variable, sans-serif"
        fontWeight="700"
        fontSize={fontSize}
        letterSpacing="1"
        fill={bagColor}
      >
        {labelText}
      </text>

      {/* Roast level dots */}
      {ROAST_LEVELS.map((level, index) => (
        <circle
          key={level}
          cx={132 + index * 12}
          cy="208"
          r="3.5"
          fill={index <= roastIndex ? bagColor : 'none'}
          stroke={bagColor}
          strokeWidth="1.2"
        />
      ))}
    </svg>
  )
}
