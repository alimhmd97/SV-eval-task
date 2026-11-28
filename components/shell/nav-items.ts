import {
  ChartPie,
  House,
  LayoutGrid,
  type LucideIcon,
  MessagesSquare,
  ReceiptText,
  Target
} from 'lucide-react'

export type NavItem = {
  detailedOnly?: boolean
  href: string
  icon: LucideIcon
  key: 'activity' | 'advisor' | 'goals' | 'home' | 'insights' | 'more'
  /** Shown in the desktop sidebar only (on mobile it's a full-screen flow). */
  sidebarOnly?: boolean
}

export const NAV_ITEMS: NavItem[] = [
  { href: '/home', icon: House, key: 'home' },
  { detailedOnly: true, href: '/activity', icon: ReceiptText, key: 'activity' },
  { href: '/insights', icon: ChartPie, key: 'insights' },
  { href: '/goals', icon: Target, key: 'goals' },
  { href: '/advisor', icon: MessagesSquare, key: 'advisor', sidebarOnly: true },
  { href: '/more', icon: LayoutGrid, key: 'more' }
]

export const isNavActive = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`)
