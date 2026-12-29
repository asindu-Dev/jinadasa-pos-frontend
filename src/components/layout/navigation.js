import { Settings } from 'lucide-react'

/** `match` keeps a link highlighted on the other pages of its section. */
export const navigation = [
  { to: '/settings', label: 'Settings', icon: Settings, ownerOnly: true, match: ['/settings'] },
]
