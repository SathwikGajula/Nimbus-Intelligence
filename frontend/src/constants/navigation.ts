import {
  LayoutGrid,
  LibraryBig,
  ChartNoAxesCombined,
  Settings,
} from 'lucide-react'

export const navigationItems = [
  {
    label: 'Workspace',
    path: '/',
    icon: LayoutGrid,
  },
  {
    label: 'Library',
    path: '/knowledge',
    icon: LibraryBig,
  },
  {
    label: 'Insights',
    path: '/insights',
    icon: ChartNoAxesCombined,
  },
]

export const settingsNavigation = {
  label: 'Settings',
  path: '/settings',
  icon: Settings,
}
