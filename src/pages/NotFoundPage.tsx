import { Link } from 'react-router'
import { Coffee } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

interface NotFoundPageProps {
  title?: string
  message?: string
}

/** Shown for unknown URLs and for product ids that don't exist. */
export function NotFoundPage({
  title = 'Page not found',
  message = "The page you're looking for doesn't exist.",
}: NotFoundPageProps) {
  return (
    <Card className="mx-auto w-full max-w-md">
      <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-muted">
          <Coffee className="size-6 text-muted-foreground" aria-hidden="true" />
        </span>
        <div>
          <h1 className="font-heading text-xl font-semibold">{title}</h1>
          <p className="text-sm text-muted-foreground">{message}</p>
        </div>
        <Button asChild size="lg">
          <Link to="/">Back to shop</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
