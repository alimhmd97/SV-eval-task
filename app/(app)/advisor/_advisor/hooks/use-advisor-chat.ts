'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { useMutation, useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'

import { askAdvisorMutationOptions, getChatHistoryQuery } from '@/query/advisor'


/**
 * Chat state: saved history (query) + the question being answered and its
 * streamed text. Stop aborts the stream; whatever arrived is kept.
 */
export function useAdvisorChat() {
  const t = useTranslations('advisor.errors')
  const history = useQuery(getChatHistoryQuery())
  const ask = useMutation(askAdvisorMutationOptions)
  const [pending, setPending] = useState<null | string>(null)
  const [streamed, setStreamed] = useState('')
  const [error, setError] = useState<null | string>(null)
  const [aiFallback, setAiFallback] = useState(false)
  const controller = useRef<AbortController | null>(null)

  useEffect(() => () => controller.current?.abort(), [])

  const send = useCallback(
    async (message: string) => {
      const text = message.trim()
      if (!text || ask.isPending) return
      controller.current = new AbortController()
      setError(null)
      setPending(text)
      setStreamed('')
      try {
        const res = await ask.mutateAsync({
          message: text,
          onDelta: (delta) => setStreamed((s) => s + delta),
          signal: controller.current.signal
        })
        setAiFallback(!!res.data?.aiFallback)
        await history.refetch()
      } catch (e) {
        const data = (e as { response?: { data?: API } }).response?.data
        setError(data?.message ?? t('generic'))
      } finally {
        setPending(null)
        setStreamed('')
      }
    },
    [ask, history, t]
  )

  const stop = useCallback(() => controller.current?.abort(), [])

  return {
    aiFallback,
    error,
    history,
    isAnswering: ask.isPending,
    pending,
    send,
    stop,
    streamed
  }
}
