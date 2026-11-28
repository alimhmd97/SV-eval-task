'use client'

import { useEffect, useRef, useState } from 'react'

import { useMutation } from '@tanstack/react-query'
import { Bot, SendHorizontal, Square, Trash2 } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { clearChatMutationOptions } from '@/query/advisor'

import { useCloseOnHide } from '@/hooks/use-close-on-hide'

import { ConfirmSheet } from '@/components/sheets/confirm-sheet'
import { Screen } from '@/components/shell/screen'
import { Skeleton } from '@/components/ui/skeleton'

import { ChatBubble } from '../components/chat-bubble'
import { ChatLocked } from '../components/chat-locked'
import { useAdvisorChat } from '../hooks/use-advisor-chat'

const SUGGESTIONS = ['0', '1', '2', '3'] as const

/**
 * Full-screen advisor chat: streamed answers (AI, or built from the user's
 * numbers when AI is unavailable), usage meter in the header, plan / mode
 * locks, suggestion chips.
 */
export function AdvisorScreen() {
  const t = useTranslations('advisor')
  const chat = useAdvisorChat()
  const clear = useMutation(clearChatMutationOptions)
  const [input, setInput] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  useCloseOnHide(() => setConfirmClear(false))

  const data = chat.history.data
  const messages = data?.messages ?? []
  const lock = data?.lock ?? null
  const usage = data?.usage

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length, chat.pending, chat.streamed, chat.error])

  const submit = (text: string) => {
    if (!text.trim() || chat.isAnswering || lock) return
    setInput('')
    chat.send(text)
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Screen
        actions={
          <>
            {usage && !lock && (
              <span className="rounded-full bg-muted px-2.5 py-1 text-[12px] font-medium text-muted-foreground tabular-nums">
                {usage.cap
                  ? t('usage', { cap: usage.cap, used: usage.used })
                  : t('usageNoCap', { used: usage.used })}
              </span>
            )}
            {messages.length > 0 && (
              <button
                aria-label={t('clear')}
                className="flex size-11 items-center justify-center rounded-full transition hover:bg-muted active:bg-muted"
                onClick={() => setConfirmClear(true)}
                type="button"
              >
                <Trash2 className="size-5" />
              </button>
            )}
          </>
        }
        backHref="/home"
        title={t('title')}
        transition="push"
      >
        <div className="flex flex-col gap-3 px-4 pt-2">
          {chat.history.isPending ? (
            <div aria-busy className="flex flex-col gap-3">
              <Skeleton className="h-14 w-3/4 rounded-3xl" />
              <Skeleton className="ms-auto h-10 w-1/2 rounded-3xl" />
              <Skeleton className="h-20 w-4/5 rounded-3xl" />
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
                <Bot className="size-4" />
                {t('title')}
              </div>
              <ChatBubble>{t('intro')}</ChatBubble>

              {lock && <ChatLocked lock={lock} />}

              {messages.map((m) => (
                <ChatBubble
                  key={m.id}
                  mine={m.role === 'user'}
                  source={m.source}
                >
                  {m.text}
                </ChatBubble>
              ))}

              {chat.pending && (
                <>
                  <ChatBubble mine>{chat.pending}</ChatBubble>
                  <ChatBubble streaming>
                    {chat.streamed || (
                      <span className="text-muted-foreground">
                        {t('thinking')}
                      </span>
                    )}
                  </ChatBubble>
                </>
              )}

              {chat.aiFallback && !chat.pending && (
                <p className="mx-auto rounded-full bg-muted px-3 py-1.5 text-center text-[12px] text-muted-foreground">
                  {t('aiFallback')}
                </p>
              )}

              {chat.error && (
                <p
                  className="rounded-2xl bg-danger/10 px-4 py-3 text-[14px] text-danger"
                  role="alert"
                >
                  {chat.error}
                </p>
              )}

              {!lock && !messages.length && !chat.pending && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {SUGGESTIONS.map((key) => (
                    <button
                      className="min-h-11 rounded-full border bg-card px-4 py-2 text-start text-[14px] transition hover:bg-muted active:scale-[0.98] active:bg-muted"
                      key={key}
                      onClick={() => submit(t(`suggestions.${key}`))}
                      type="button"
                    >
                      {t(`suggestions.${key}`)}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
          <div ref={endRef} />
        </div>
      </Screen>

      <form
        className="flex shrink-0 items-center gap-2 border-t bg-background/95 px-3 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] backdrop-blur lg:px-[max(1rem,calc((100%-48rem)/2+1rem))] lg:py-4"
        onSubmit={(e) => {
          e.preventDefault()
          submit(input)
        }}
      >
        <input
          aria-label={t('placeholder')}
          className="h-12 min-w-0 flex-1 rounded-full bg-muted px-4 text-base outline-none placeholder:text-muted-foreground disabled:opacity-60"
          dir="auto"
          disabled={!!lock || chat.history.isPending}
          enterKeyHint="send"
          maxLength={500}
          onChange={(e) => setInput(e.target.value)}
          onFocus={(e) =>
            e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'end' })
          }
          placeholder={t('placeholder')}
          value={input}
        />
        {chat.isAnswering ? (
          <button
            aria-label={t('stop')}
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-foreground text-background"
            onClick={chat.stop}
            type="button"
          >
            <Square className="size-4 fill-current" />
          </button>
        ) : (
          <button
            aria-label={t('send')}
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-50"
            disabled={!!lock || !input.trim()}
            type="submit"
          >
            <SendHorizontal className="size-5 rtl:rotate-180" />
          </button>
        )}
      </form>

      <ConfirmSheet
        confirmLabel={t('clearConfirm.confirm')}
        description={t('clearConfirm.description')}
        onConfirm={() => clear.mutate()}
        onOpenChange={setConfirmClear}
        open={confirmClear}
        title={t('clearConfirm.title')}
        tone="danger"
      />
    </div>
  )
}
