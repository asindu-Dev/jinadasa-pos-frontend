import { UtensilsCrossed } from 'lucide-react'
import { useItemImage } from '@/hooks/useItemImage'
import { cn } from '@/lib/utils'

/** A dish photo in the 8:5 shape it was cropped to, or an icon when there is none. The name is always beside it, so the photo needs no text. */
export function ItemPhoto({ item, className }) {
  const url = useItemImage(item.id, item.imageVersion)
  return (
    <div className={cn('grid shrink-0 place-items-center overflow-hidden bg-muted aspect-8/5', className)}>
      {url ? (
        <img src={url} alt="" draggable={false} className="size-full object-cover" />
      ) : (
        <UtensilsCrossed className="size-6 text-muted-foreground/50" aria-hidden />
      )}
    </div>
  )
}
