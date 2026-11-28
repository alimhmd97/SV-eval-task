'use client'

import { useQuery } from '@tanstack/react-query'
import {
  Bell,
  BellRing,
  BookOpen,
  CreditCard,
  MessagesSquare,
  Settings
} from 'lucide-react'
import { useTranslations } from 'next-intl'

import { getMeQuery } from '@/query/me'

import { ListGroup, ListRow } from '@/components/list/list-row'
import { AppLogo } from '@/components/shell/app-logo'
import { RestartAppButton } from '@/components/shell/restart-app-button'
import { Screen } from '@/components/shell/screen'
import { Skeleton } from '@/components/ui/skeleton'

import { ModeToggle } from '../components/mode-toggle'

export function MoreScreen() {
  const t = useTranslations('more')
  const tp = useTranslations('plans')
  const { data: me } = useQuery(getMeQuery())

  return (
    <Screen title={t('title')}>
      <div className="flex flex-col gap-5 px-4 pt-1">
        <div className="flex items-center gap-3 rounded-2xl border bg-card p-4">
          <AppLogo className="size-12" />
          <div className="min-w-0 flex-1">
            {me ? (
              <p className="truncate text-[17px] font-semibold">{me.name}</p>
            ) : (
              <Skeleton className="h-5 w-24" />
            )}
            <p className="text-[13px] text-muted-foreground">{t('about')}</p>
          </div>
        </div>

        <section className="flex flex-col gap-2">
          <h2 className="px-1 text-[13px] font-medium text-muted-foreground">
            {t('mode.label')}
          </h2>
          <ModeToggle />
        </section>

        <ListGroup title={t('sections.app')}>
          <ListRow
            href="/more/settings"
            icon={<Settings />}
            label={t('settings')}
          />
          <ListRow
            href="/advisor"
            icon={<MessagesSquare />}
            label={t('advisor')}
          />
        </ListGroup>

        <ListGroup title={t('sections.ai')}>
          <ListRow
            hint={
              me
                ? `${tp(`${me.plan}.name`)}${me.aiEnabled ? ` · ${tp('aiOn')}` : ''}`
                : undefined
            }
            href="/more/plans"
            icon={<CreditCard />}
            label={t('plan.label')}
          />
        </ListGroup>

        <ListGroup title={t('sections.tools')}>
          <ListRow href="/notifications" icon={<Bell />} label={t('inbox')} />
          <ListRow
            href="/more/notifications-simulator"
            icon={<BellRing />}
            label={t('notificationsSimulator')}
          />
          <ListRow
            href="/overview"
            icon={<BookOpen />}
            label={t('projectOverview')}
          />
        </ListGroup>
        <RestartAppButton className="justify-center rounded-2xl border bg-card text-destructive" />
      </div>
    </Screen>
  )
}
