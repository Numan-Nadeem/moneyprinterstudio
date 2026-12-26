"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useChat } from "@ai-sdk/react"
import { chatKey, saveJson } from "@/lib/store/chat-store"
import { getAgentChat } from "@/lib/store/chat-registry"
import { Streamdown } from "streamdown"
import {
  ArrowUpIcon,
  CopyIcon,
  CheckIcon,
  StopIcon,
  WarningCircleIcon,
  SpinnerIcon,
} from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { useAgentProvider } from "@/hooks/use-agent-provider"
import type { AgentDefinition } from "@/lib/agents/registry"
import { toWireProvider } from "@/lib/store/types"
import { cn } from "@/lib/utils"
import { hasMultipleScenes } from "@/lib/pipeline/scene-utils"
import { ScenePromptCards } from "@/components/chat/scene-prompt-cards"

/** Agents whose responses are per-scene prompt lists worth splitting into copy cards. */
const SCENE_CARD_AGENTS = new Set(["image-prompt-extractor", "video-prompt-extractor"])

/** Truthful, agent-aware copy for the "How it runs" card. */
function howItRuns(agent: AgentDefinition): { title: string; detail: string }[] {
  return [
    {
      title: "Persistent session",
      detail: "Each chat keeps its own history and context, saved in this browser.",
    },
    {
      title: "Master prompt verbatim",
      detail: "Every turn runs on this agent's master prompt, loaded unedited.",
    },
    SCENE_CARD_AGENTS.has(agent.id)
      ? {
          title: "Copy-ready scene cards",
          detail: "Multi-scene replies split into one card per scene.",
        }
      : {
          title: "Copy-ready replies",
          detail: "Grab any finished response with one tap.",
        },
  ]
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      type="button"
      variant="ghost"
      size="xs"
      aria-label={copied ? "Copied" : "Copy message"}
      onClick={async () => {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      }}
      className={cn(
        copied && "text-pastel-green-foreground hover:text-pastel-green-foreground",
      )}
    >
      {copied ? (
        <>
          <CheckIcon weight="bold" aria-hidden />
          Copied
        </>
      ) : (
        <>
          <CopyIcon weight="bold" aria-hidden />
          Copy
        </>
      )}
    </Button>
  )
}

export function AgentChat({
  agent,
  sessionId,
  onFirstMessage,
}: {
  agent: AgentDefinition
  sessionId: string
  onFirstMessage?: (text: string) => void
}) {
  const { provider, instructions } = useAgentProvider(agent.id)
  const [input, setInput] = useState("")
  const bottomRef = useRef<HTMLDivElement>(null)
  const hasScrolledInitially = useRef(false)

  // Persistent Chat instance for THIS session only: lives at module scope, so
  // navigating away neither clears the conversation nor aborts an in-flight
  // stream, and each session keeps its own isolated context/memory.
  const { messages, sendMessage, status, stop, error } = useChat({
    chat: getAgentChat(agent.id, sessionId),
  })

  const busy = status === "submitted" || status === "streaming"
  const showIntro = messages.length === 0 && status !== "submitted" && !error

  // Mirror settled conversations to localStorage (covers stop() and edits;
  // onFinish in the registry covers completed streams).
  useEffect(() => {
    if (!busy) saveJson(chatKey(agent.id, sessionId), messages)
  }, [messages, busy, agent.id, sessionId])

  // Jump straight to the bottom when a session first loads its messages
  // (no visible scroll animation from the top); animate smoothly only for
  // messages that arrive afterward, e.g. while streaming a response.
  useEffect(() => {
    if (messages.length === 0) return
    bottomRef.current?.scrollIntoView({ behavior: hasScrolledInitially.current ? "smooth" : "auto" })
    hasScrolledInitially.current = true
  }, [messages])

  function submit() {
    const text = input.trim()
    if (!text || busy || !provider) return
    if (messages.length === 0) onFirstMessage?.(text)
    sendMessage(
      { text },
      {
        body: {
          agentId: agent.id,
          provider: toWireProvider(provider),
          instructions,
        },
      },
    )
    setInput("")
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-background">
      {/* Message list */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div
          className={cn(
            "mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 py-6 sm:px-6 sm:py-8",
            showIntro ? "lg:justify-center" : "gap-7 sm:gap-8",
          )}
        >
          {messages.length === 0 && (
            <section
              aria-label={`${agent.name} introduction`}
              className="mx-auto flex w-full max-w-2xl flex-col"
            >
              <div>
                <h2 className="text-2xl leading-tight font-semibold tracking-tight text-balance text-foreground sm:text-3xl">
                  {agent.openingLine}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-pretty text-muted-foreground sm:text-[15px]">
                  {agent.description}
                </p>
              </div>

              <ol className="mt-8 flex flex-col gap-6">
                {howItRuns(agent).map((item, index) => (
                  <li
                    key={item.title}
                    className="flex animate-in items-start gap-4 fill-mode-both duration-200 ease-ui fade-in-0 slide-in-from-bottom-1 motion-reduce:animate-none"
                    style={{ animationDelay: `${index * 60}ms` }}
                  >
                    <span
                      className="grid size-11 shrink-0 place-items-center rounded-full border border-border bg-secondary text-base font-semibold text-foreground tabular-nums"
                      aria-hidden
                    >
                      {index + 1}
                    </span>
                    <div className="min-w-0 pt-1">
                      <p className="text-[15px] leading-snug font-medium text-foreground">
                        {item.title}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] leading-none text-foreground/90">
                    Enter
                  </kbd>
                  to send
                </span>
                <span className="text-border" aria-hidden>
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] leading-none text-foreground/90">
                    Shift + Enter
                  </kbd>
                  new line
                </span>
              </div>
            </section>
          )}

          {messages.map((message, mi) => {
            const text = message.parts
              .filter((p): p is Extract<typeof p, { type: "text" }> => p.type === "text")
              .map((p) => p.text)
              .join("")
            const isUser = message.role === "user"
            const isStreamingThis = busy && mi === messages.length - 1
            // Once an extractor response has fully streamed in and contains
            // multiple scenes, render it as individual copy-ready scene cards
            // instead of one markdown block (while this message is still
            // streaming, keep Streamdown so partial text shows live).
            const showSceneCards =
              !isUser && SCENE_CARD_AGENTS.has(agent.id) && !isStreamingThis && hasMultipleScenes(text)
            return (
              <div
                key={message.id}
                className={cn(
                  "flex animate-in flex-col duration-150 ease-ui fade-in-0 motion-reduce:animate-none",
                  isUser ? "items-end" : "gap-2",
                )}
              >
                {isUser ? (
                  <div className="max-w-[88%] rounded-2xl rounded-br-md border border-border bg-secondary px-3.5 py-2.5 text-sm leading-relaxed break-words whitespace-pre-wrap text-foreground">
                    {text}
                  </div>
                ) : (
                  <div className="w-full">
                    <div className="flex items-center gap-2">
                      <span className="size-1.5 shrink-0 rounded-full bg-primary/80" aria-hidden />
                      <p className="text-xs font-medium text-muted-foreground">{agent.shortName}</p>
                      {isStreamingThis && status === "streaming" && (
                        <Badge
                          variant="outline"
                          className="gap-1 border-primary/20 bg-primary/10 px-2 py-0.5 text-primary"
                        >
                          <span
                            className="size-1 animate-pulse-dot rounded-full bg-primary"
                            aria-hidden
                          />
                          Live
                        </Badge>
                      )}
                    </div>
                    <div className="mt-2.5 pl-3.5">
                      {showSceneCards ? (
                        <ScenePromptCards text={text} />
                      ) : (
                        <div className="prose-sm max-w-none text-sm leading-relaxed break-words text-foreground/95 [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_code]:font-mono [&_h1]:text-base [&_h1]:font-semibold [&_h1]:tracking-tight [&_h2]:text-base [&_h2]:font-semibold [&_h2]:tracking-tight [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:tracking-tight [&_p]:leading-relaxed [&_pre]:font-mono">
                          <Streamdown>{text}</Streamdown>
                        </div>
                      )}
                      <div className="mt-2.5 flex items-center gap-2">
                        <CopyButton text={text} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}

          {status === "submitted" && (
            <div
              role="status"
              className="inline-flex w-fit animate-in items-center gap-2 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs text-muted-foreground duration-150 ease-ui fade-in-0 motion-reduce:animate-none"
            >
              <SpinnerIcon className="size-3.5 animate-spin" aria-hidden />
              Thinking…
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex animate-in items-start gap-2.5 rounded-lg border border-pastel-red-foreground/20 bg-pastel-red p-3 text-[13px] leading-relaxed text-pastel-red-foreground duration-150 ease-ui fade-in-0 motion-reduce:animate-none"
            >
              <WarningCircleIcon className="mt-0.5 size-4 shrink-0" weight="bold" aria-hidden />
              <span>{error.message || "Something went wrong. Check your provider settings."}</span>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Composer */}
      <div className="shrink-0 border-t border-border bg-background">
        <div className="mx-auto w-full max-w-3xl px-4 py-3 sm:px-6 sm:py-4">
          {!provider ? (
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2.5">
                <WarningCircleIcon
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                  weight="bold"
                  aria-hidden
                />
                <p className="text-sm leading-relaxed text-muted-foreground">
                  No AI provider configured yet. Connect a provider in Settings to start chatting
                  with <span className="font-medium text-foreground">{agent.shortName}</span>.
                </p>
              </div>
              <Button asChild variant="secondary" className="w-full sm:w-auto">
                <Link href="/settings">Open settings</Link>
              </Button>
            </div>
          ) : (
            <>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  submit()
                }}
                className="rounded-xl border border-border bg-card transition-colors duration-150 ease-ui focus-within:border-ring/60"
              >
                <div className="flex items-end gap-2 px-2.5 py-1.5">
                  <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                        e.preventDefault()
                        submit()
                      }
                    }}
                    placeholder={agent.openingLine}
                    aria-label={`Message ${agent.name}`}
                    className="max-h-48 min-h-9 flex-1 resize-none border-0 bg-transparent px-0 py-2 text-sm shadow-none focus-visible:border-transparent focus-visible:ring-0 sm:text-sm"
                    rows={1}
                  />
                  {busy ? (
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="secondary"
                      onClick={() => stop()}
                      aria-label="Stop"
                      className="size-8 rounded-lg"
                    >
                      <StopIcon className="size-4" weight="fill" aria-hidden />
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      size="icon-sm"
                      disabled={!input.trim()}
                      aria-label="Send"
                      className="size-8 rounded-lg"
                    >
                      <ArrowUpIcon className="size-4" weight="bold" aria-hidden />
                    </Button>
                  )}
                </div>
              </form>
              <div className="mt-2 flex justify-center">
                <p className="inline-flex min-w-0 max-w-full items-center gap-1.5 text-[11px] text-muted-foreground">
                  <span
                    className="size-1.5 shrink-0 rounded-full bg-pastel-green-foreground/80"
                    aria-hidden
                  />
                  <span className="truncate">{provider.label}</span>
                  <span aria-hidden>·</span>
                  <span className="truncate font-mono text-[11px] text-muted-foreground/80">
                    {provider.model}
                  </span>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
