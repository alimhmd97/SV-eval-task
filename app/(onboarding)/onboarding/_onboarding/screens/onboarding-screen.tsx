'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { useMutation, useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useLocale, useTranslations } from 'next-intl'

import { resetDemoMutationOptions } from '@/query/demo'
import {
  createGoalMutationOptions,
  getGoalsQuery,
  updateGoalMutationOptions
} from '@/query/goals'
import { getMeQuery, updateMeMutationOptions } from '@/query/me'

import { haptic } from '@/hooks/use-haptic'

import { cn, egpToPiastres } from '@/utils'

import { useAppForm } from '@/components/form'
import { AppLogo } from '@/components/shell/app-logo'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

import { ModeChoice } from '../components/mode-choice'
import { StartChoice } from '../components/start-choice'
import {
  onboardingFormOptions,
  onboardingFormSchema,
  STEP_FIELDS
} from '../form-options/onboarding-form-options'

const STEPS = 4
const SWIPE = 60

export function OnboardingScreen() {
  const me = useQuery(getMeQuery())
  const goals = useQuery(getGoalsQuery())

  if (me.isPending || goals.isPending)
    return (
      <div aria-busy className="flex flex-1 flex-col gap-4 p-6 pt-16">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-28 w-full rounded-3xl" />
        <Skeleton className="h-28 w-full rounded-3xl" />
      </div>
    )

  return <OnboardingFlow goal={goals.data?.[0] ?? null} me={me.data} />
}

function OnboardingFlow({
  goal,
  me
}: {
  goal: Parameters<typeof onboardingFormOptions>[1]
  me: Parameters<typeof onboardingFormOptions>[0]
}) {
  const t = useTranslations('onboarding')
  const tg = useTranslations('goals.form')
  const tv = useTranslations('onboarding.validation')
  const tgv = useTranslations('goals.form.validation')
  const rtl = useLocale() === 'ar'
  const reduceMotion = useReducedMotion()
  const router = useRouter()
  const [[step, dir], setStep] = useState<[number, 1 | -1]>([0, 1])
  const updateMe = useMutation({
    ...updateMeMutationOptions,
    meta: { ...updateMeMutationOptions.meta, toastOnSuccess: false }
  })
  const createGoal = useMutation({
    ...createGoalMutationOptions,
    meta: { ...createGoalMutationOptions.meta, toastOnSuccess: false }
  })
  const updateGoal = useMutation({
    ...updateGoalMutationOptions,
    meta: { ...updateGoalMutationOptions.meta, toastOnSuccess: false }
  })
  const reset = useMutation({
    ...resetDemoMutationOptions,
    meta: { ...resetDemoMutationOptions.meta, toastOnSuccess: false }
  })

  const schema = onboardingFormSchema((key) =>
    key === 'budgetRequired' ? tv('budgetRequired') : tgv(key)
  )

  const form = useAppForm({
    ...onboardingFormOptions(me, goal),
    onSubmit: async ({ value }) => {
      const fresh = value.start === 'empty'
      // Swap the demo data for an empty account first (plan + API key are kept)
      if (fresh) await reset.mutateAsync({ data: 'empty' })
      if (value.goalName && value.goalTargetEgp) {
        const body = {
          name: value.goalName,
          targetDate: new Date(`${value.goalDate}T12:00:00Z`).toISOString(),
          targetPiastres: egpToPiastres(value.goalTargetEgp)
        }
        await (goal && !fresh
          ? updateGoal.mutateAsync({ ...body, id: goal.id })
          : createGoal.mutateAsync(body))
      }
      await updateMe.mutateAsync({
        mode: value.mode,
        monthlyBudgetPiastres: egpToPiastres(value.budgetEgp),
        onboarded: true
      })
      haptic()
      router.replace('/home')
    },
    validators: { onChange: schema }
  })

  /** Validate only this step's fields before moving forward. */
  const go = async (to: number) => {
    if (to > step) {
      const fields = STEP_FIELDS[step]
      fields.forEach((f) =>
        form.setFieldMeta(f, (m) => ({ ...m, isTouched: true }))
      )
      await form.validate('change')
      if (fields.some((f) => (form.getFieldMeta(f)?.errors.length ?? 0) > 0))
        return
    }
    if (to >= STEPS) return form.handleSubmit()
    setStep([Math.max(0, to), to > step ? 1 : -1])
  }

  const offset = (d: number) => (reduceMotion ? 0 : (rtl ? -1 : 1) * d * 80)
  const titles = [
    t('start.title'),
    t('mode.title'),
    t('budget.title'),
    t('goal.title')
  ]

  return (
    <form
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(e) => {
        e.preventDefault()
        go(step + 1)
      }}
    >
      <header className="flex items-center gap-3 px-5 pt-[calc(16px+env(safe-area-inset-top))]">
        <AppLogo className="size-9" />
        <div
          aria-label={t('step', { current: step + 1, total: STEPS })}
          className="flex flex-1 gap-1.5"
        >
          {Array.from({ length: STEPS }, (_, i) => (
            <span
              className={cn(
                'h-1.5 flex-1 rounded-full transition',
                i <= step ? 'bg-primary' : 'bg-muted'
              )}
              key={i}
            />
          ))}
        </div>
        {step === 3 && (
          <button
            className="min-h-11 px-2 text-sm font-medium text-muted-foreground"
            onClick={() => {
              form.setFieldValue('goalName', '')
              form.setFieldValue('goalTargetEgp', '')
              form.handleSubmit()
            }}
            type="button"
          >
            {t('skip')}
          </button>
        )}
      </header>

      <div className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <AnimatePresence custom={dir} initial={false} mode="popLayout">
          <motion.div
            animate={{ opacity: 1, x: 0 }}
            className="flex min-h-full touch-pan-y flex-col gap-6 px-5 pt-8 pb-6"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            exit={{ opacity: 0, x: offset(-dir) }}
            initial={{ opacity: 0, x: offset(dir) }}
            key={step}
            onDragEnd={(_, info) => {
              const forward = rtl
                ? info.offset.x > SWIPE
                : info.offset.x < -SWIPE
              const back = rtl ? info.offset.x < -SWIPE : info.offset.x > SWIPE
              if (forward && step < STEPS - 1) go(step + 1)
              else if (back) go(step - 1)
            }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <p className="text-sm text-muted-foreground">
              {t('step', { current: step + 1, total: STEPS })}
            </p>
            <h1 className="-mt-4 text-[26px] leading-tight font-semibold">
              {titles[step]}
            </h1>

            {step === 0 && (
              <form.Field name="start">
                {(field) => (
                  <StartChoice
                    onChange={(start) => {
                      field.handleChange(start)
                      // Empty start: no demo budget / goal prefilled
                      const defaults = onboardingFormOptions(
                        me,
                        goal
                      ).defaultValues
                      const keep = start === 'demo'
                      form.setFieldValue(
                        'budgetEgp',
                        keep ? defaults.budgetEgp : ''
                      )
                      form.setFieldValue(
                        'goalName',
                        keep ? defaults.goalName : ''
                      )
                      form.setFieldValue(
                        'goalTargetEgp',
                        keep ? defaults.goalTargetEgp : ''
                      )
                      form.setFieldValue(
                        'goalDate',
                        keep ? defaults.goalDate : ''
                      )
                    }}
                    value={field.state.value}
                  />
                )}
              </form.Field>
            )}

            {step === 1 && (
              <form.Field name="mode">
                {(field) => (
                  <ModeChoice
                    onChange={(m) => field.handleChange(m)}
                    value={field.state.value}
                  />
                )}
              </form.Field>
            )}

            {step === 2 && (
              <form.AppField name="budgetEgp">
                {(field) => (
                  <field.MoneyInput
                    autoFocus
                    hint={t('budget.hint')}
                    label={t('budget.label')}
                    required
                  />
                )}
              </form.AppField>
            )}

            {step === 3 && (
              <div className="flex flex-col gap-5">
                <form.AppField name="goalName">
                  {(field) => (
                    <field.Input
                      enterKeyHint="next"
                      label={tg('name.label')}
                      maxLength={60}
                      placeholder={tg('name.placeholder')}
                    />
                  )}
                </form.AppField>
                <form.AppField name="goalTargetEgp">
                  {(field) => (
                    <field.MoneyInput
                      enterKeyHint="next"
                      label={tg('target.label')}
                    />
                  )}
                </form.AppField>
                <form.AppField name="goalDate">
                  {(field) => (
                    <field.DateSheetPicker label={tg('date.label')} />
                  )}
                </form.AppField>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="sticky bottom-0 flex gap-2 border-t bg-background/95 px-5 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur">
        {step > 0 && (
          <Button
            className="h-12"
            onClick={() => go(step - 1)}
            size="lg"
            variant="outline"
          >
            {t('back')}
          </Button>
        )}
        <form.Subscribe selector={(s) => s.isSubmitting}>
          {(submitting) => (
            <Button
              className="h-12 flex-1"
              disabled={submitting}
              size="lg"
              type="submit"
            >
              {step === STEPS - 1 ? t('finish') : t('next')}
            </Button>
          )}
        </form.Subscribe>
      </div>
    </form>
  )
}
