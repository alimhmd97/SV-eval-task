import { AppShell } from '@/components/shell/app-shell'

export default function AppLayout({ children }: React.PropsWithChildren) {
  return <AppShell>{children}</AppShell>
}
