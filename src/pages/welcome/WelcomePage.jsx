import { ArrowDown, Clock, MapPin, Pencil, Phone, ShoppingBag, ShoppingCart } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router'
import { listItems } from '@/api/itemsApi'
import { getSettings } from '@/api/settingsApi'
import { AsyncContent } from '@/components/common/AsyncContent'
import { ItemPhoto } from '@/components/menu/ItemPhoto'
import { Button } from '@/components/ui/button'
import { DishBowl, MAX_DISHES } from '@/components/welcome/DishBowl'
import { useApi } from '@/hooks/useApi'
import { useAuth } from '@/hooks/useAuth'
import { forSale } from '@/lib/cart'
import { featuredDishes, menuSections, priceLabel } from '@/lib/menu'

const loadWelcome = () => Promise.all([getSettings(), listItems()]).then(([hotel, items]) => ({ hotel, dishes: forSale(items) }))
const list = new Intl.ListFormat('en', { type: 'conjunction' })

/** Introduces the hotel. Everything comes from the settings and the menu, so it is always up to date. */
export default function WelcomePage() {
  const page = useApi(loadWelcome)
  return <AsyncContent result={page}>{({ hotel, dishes }) => <Welcome hotel={hotel} dishes={dishes} />}</AsyncContent>
}

function Welcome({ hotel, dishes }) {
  const { isOwner } = useAuth()
  const menu = useRef(null)
  const sections = menuSections(dishes)
  const served = list.format(sections.map((s) => s.name.toLowerCase()))
  const details = [
    { icon: MapPin, label: 'Find us', value: hotel.address },
    { icon: Phone, label: 'Call us', value: hotel.phone },
    { icon: Clock, label: 'Opening hours', value: hotel.openingHours },
    { icon: ShoppingBag, label: 'How we serve', value: 'Dine-in and takeaway' },
  ].filter((d) => d.value)

  return (
    <>
      <section className="flex min-h-screen flex-col overflow-hidden bg-sidebar bg-[radial-gradient(ellipse_at_75%_40%,oklch(0.36_0.065_152),transparent_60%)] text-sidebar-foreground">
        <div className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-8 px-8 py-6 md:grid-cols-[1fr_1.05fr] lg:px-12">
          <div>
            <p className="welcome-rise text-lg font-medium text-[oklch(0.8_0.12_60)]" style={{ '--delay': '0.1s' }}>
              Welcome to
            </p>
            <h1
              className="welcome-rise mt-2 text-5xl leading-[1.05] font-bold tracking-tight text-balance text-sidebar-primary xl:text-7xl"
              style={{ '--delay': '0.2s' }}
            >
              {hotel.hotelName}
            </h1>
            {served && (
              <p className="welcome-rise mt-5 max-w-md text-lg leading-relaxed text-pretty" style={{ '--delay': '0.35s' }}>
                Come hungry. We serve {served}.
              </p>
            )}
            <div className="welcome-rise mt-8 flex flex-wrap gap-3" style={{ '--delay': '0.5s' }}>
              <Button asChild className="h-13 px-6 text-base">
                <Link to="/orders/new">
                  <ShoppingCart /> Start an order
                </Link>
              </Button>
              {sections.length > 0 && (
                <Button
                  variant="ghost"
                  className="h-13 border border-sidebar-foreground/35 px-6 text-base hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  onClick={() => menu.current.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
                >
                  See the menu <ArrowDown />
                </Button>
              )}
            </div>
          </div>
          <DishBowl dishes={featuredDishes(dishes, MAX_DISHES)} hotelName={hotel.hotelName} />
        </div>

        <div className="welcome-rise border-t border-sidebar-border bg-black/15" style={{ '--delay': '1.1s' }}>
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-10 gap-y-4 px-8 py-5 lg:px-12">
            <dl className="contents">
              {details.map(({ icon: Icon, label, value }) => (
                <div key={label} className="grid grid-cols-[auto_1fr] items-center gap-x-3">
                  <Icon className="row-span-2 size-6 text-[oklch(0.8_0.12_60)]" aria-hidden />
                  <dt className="text-sm opacity-80">{label}</dt>
                  <dd className="font-semibold text-sidebar-primary">{value}</dd>
                </div>
              ))}
            </dl>
            {isOwner && (
              <Button asChild variant="ghost" className="ml-auto h-11 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
                <Link to="/settings">
                  <Pencil /> Edit details
                </Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      {(hotel.imageVersion || hotel.foundedYear) && (
        <section className="bg-sidebar-primary text-sidebar-primary-foreground" aria-label="About us">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-8 py-14 md:auto-cols-fr md:grid-flow-col lg:px-12">
            {hotel.imageVersion && (
              <ItemPhoto kind="settings" item={hotel} className="w-full rounded-tl-[5rem] rounded-br-[5rem] shadow-xl shadow-black/20" />
            )}
            {hotel.foundedYear && (
              <div>
                <h2 className="text-6xl leading-none font-bold tracking-tight text-primary lg:text-7xl">Since {hotel.foundedYear}</h2>
                <p className="mt-5 max-w-md text-xl leading-relaxed text-pretty">
                  {hotel.hotelName} has been serving its customers since {hotel.foundedYear}. Sit down with us, or take your meal home.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {sections.length > 0 && (
        <section ref={menu} className="mx-auto max-w-6xl px-8 py-14 lg:px-12" aria-labelledby="menu-title">
          <h2 id="menu-title" className="text-4xl font-bold tracking-tight">
            Our menu
          </h2>
          <div className="mt-8 gap-14 md:columns-2">
            {sections.map((s) => (
              <section key={s.id} className="mb-9 break-inside-avoid" aria-label={s.name}>
                <h3 className="border-b-2 border-primary pb-2 text-lg font-semibold text-accent-foreground">{s.name}</h3>
                <ul>
                  {s.items.map((i) => (
                    <li key={i.id} className="flex items-baseline gap-3 pt-3">
                      <span className="font-medium">{i.name}</span>
                      <span className="min-w-4 flex-1 border-b-2 border-dotted" aria-hidden />
                      <span className="tabular-nums">{priceLabel(i.variants)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          {hotel.footerMessage && <p className="mt-6 text-center text-xl font-semibold text-primary">{hotel.footerMessage}</p>}
        </section>
      )}
    </>
  )
}
