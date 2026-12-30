import { UtensilsCrossed } from 'lucide-react'
import { usePhoto } from '@/hooks/usePhoto'
import { cn } from '@/lib/utils'

/** The photo of a dish, or of a variant with kind "variants", or of the hotel with kind "settings", in the 8:5 shape it was cropped to, or an icon when there is none. The name is always beside it, so the photo needs no text. */
export function ItemPhoto({ item, kind = 'items', className }) {
  const url = usePhoto(kind, item.id, item.imageVersion)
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
