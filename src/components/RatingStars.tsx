import { Star } from 'lucide-react'

interface RatingStarsProps {
  rating: number
  reviewCount: number
}

/** Shows a star icon with the average rating and number of reviews. */
export function RatingStars({ rating, reviewCount }: RatingStarsProps) {
  return (
    <div className="flex items-center gap-1 text-sm text-muted-foreground">
      <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden="true" />
      <span className="font-medium text-foreground">{rating.toFixed(1)}</span>
      <span>({reviewCount} reviews)</span>
    </div>
  )
}
