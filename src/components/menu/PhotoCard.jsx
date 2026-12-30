import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PhotoEditor } from './PhotoEditor'

/** The photo of a dish, and of each variant when the variant is chosen in the order. Photos are saved separately from the form. */
export function PhotoCard({ item, showVariants }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{showVariants ? 'Photos' : 'Photo'}</CardTitle>
        <p className="text-sm text-muted-foreground">
          Shown on the order screen. After choosing a photo, you can move, zoom and crop it.
        </p>
      </CardHeader>
      <CardContent className="grid gap-6">
        <PhotoEditor kind="items" item={item} name={item.name} />
        {showVariants && (
          <section className="grid gap-4 border-t pt-4" aria-label="Variant photos">
            <p className="text-sm text-muted-foreground">These appear in the order after the variant is chosen.</p>
            <ul className="grid gap-4 md:grid-cols-2">
              {item.variants.map((v) => (
                <li key={v.id} className="grid gap-2">
                  <h3 className="font-medium">{v.name}</h3>
                  <PhotoEditor kind="variants" item={v} name={v.name} className="w-40" />
                </li>
              ))}
            </ul>
          </section>
        )}
      </CardContent>
    </Card>
  )
}
