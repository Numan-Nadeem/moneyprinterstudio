"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import {
  ArrowUpIcon,
  DownloadSimpleIcon,
  WarningCircleIcon,
  SpinnerIcon,
} from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { useAgentProvider } from "@/hooks/use-agent-provider"
import { useStudioSettings } from "@/hooks/use-studio-settings"
import { useImageLibrary } from "@/hooks/use-image-library"
import { getImage } from "@/lib/store/image-db"
import { imageChatKey, loadJson, saveJson } from "@/lib/store/chat-store"
import type { AgentDefinition } from "@/lib/agents/registry"
import { toWireProvider } from "@/lib/store/types"
import { cn } from "@/lib/utils"

interface Turn {
  id: string
  prompt: string
  status: "generating" | "done" | "error"
  image?: string
  text?: string | null
  error?: string
}

const FRAME_SPECS = [
  {
    title: "9:16 portrait",
    detail: "One cinematic frame per prompt.",
  },
  {
    title: "Continuity switch",
    detail: "Attach references and the previous frame.",
  },
  {
    title: "Auto-saved",
    detail: "Every finished frame lands in the gallery.",
  },
] as const

function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement("a")
  a.href = dataUrl
  a.download = filename
  a.click()
}

function FilmFrame({
  children,
  interactive = false,
}: {
  children: ReactNode
  interactive?: boolean
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-border bg-card transition-colors duration-150 ease-ui",
        interactive && "group-hover:border-foreground/15",
      )}
    >
      {children}
    </div>
  )
}

export function ImageChat({
  agent,
  sessionId,
  onFirstMessage,
}: {
  agent: AgentDefinition
  sessionId: string
  onFirstMessage?: (text: string) => void
}) {
  const { provider, instructions } = useAgentProvider(agent.id, { image: true })
  const { settings } = useStudioSettings()
  const { add } = useImageLibrary()
  const [turns, setTurns] = useState<Turn[]>([])
  const [input, setInput] = useState("")
  const [useContinuity, setUseContinuity] = useState(true)
  const bottomRef = useRef<HTMLDivElement>(null)
  const restored = useRef(false)
  const hasScrolledInitially = useRef(false)

  const busy = turns.some((t) => t.status === "generating")

  // Restore previous turns (metadata from localStorage, images from IndexedDB)
  useEffect(() => {
    let active = true
    async function restore() {
      const saved = loadJson<Omit<Turn, "image">[]>(imageChatKey(agent.id, sessionId))
      if (saved?.length) {
        const hydrated = await Promise.all(
          saved.map(async (t): Promise<Turn> => {
            if (t.status === "generating") {
              return { ...t, status: "error", error: "Generation was interrupted by navigation." }
            }
            if (t.status === "done") {
              const stored = await getImage(t.id)
              return stored
                ? { ...t, image: stored.dataUrl }
                : { ...t, status: "error", error: "Image was removed from the gallery." }
            }
            return t
          }),
        )
        if (active) setTurns(hydrated)
      }
      restored.current = true
    }
    void restore()
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agent.id, sessionId])

  // Persist turn metadata (images live in IndexedDB, keyed by turn id)
  useEffect(() => {
    if (!restored.current) return
    saveJson(
      imageChatKey(agent.id, sessionId),
      turns.map(({ image: _image, ...rest }) => rest),
    )
  }, [turns, agent.id, sessionId])

  // Jump straight to the bottom once restored turns load (no visible scroll
  // animation from the top); animate smoothly only for turns added afterward.
  // Skipped until restore() finishes so the initial empty render doesn't
  // consume the "instant scroll" before the real content arrives.
  useEffect(() => {
    if (!restored.current || turns.length === 0) return
    bottomRef.current?.scrollIntoView({ behavior: hasScrolledInitially.current ? "smooth" : "auto" })
    hasScrolledInitially.current = true
  }, [turns])

  async function submit() {
    const prompt = input.trim()
    if (!prompt || busy || !provider) return
    if (turns.length === 0) onFirstMessage?.(prompt)
    setInput("")

    const id = crypto.randomUUID()
    setTurns((prev) => [...prev, { id, prompt, status: "generating" }])

    // Continuity inputs: character references + the previous generated image
    const previous = useContinuity
      ? [...turns].reverse().find((t) => t.status === "done" && t.image)?.image
      : undefined
    const referenceImages = [
      ...(useContinuity ? settings.referenceImages.map((r) => r.dataUrl) : []),
      ...(previous ? [previous] : []),
    ].slice(0, 8)

    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          provider: toWireProvider(provider),
          instructions,
          referenceImages,
        }),
      })
      const data = (await res.json()) as { image?: string; text?: string | null; error?: string }
      if (!res.ok || !data.image) {
        throw new Error(data.error || "Image generation failed")
      }
      setTurns((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status: "done", image: data.image, text: data.text } : t)),
      )
      await add({
        id,
        dataUrl: data.image,
        prompt,
        sceneIndex: null,
        sceneTitle: null,
        model: provider.model,
        createdAt: Date.now(),
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : "Image generation failed"
      setTurns((prev) => prev.map((t) => (t.id === id ? { ...t, status: "error", error: message } : t)))
    }
  }

  const showIntro = turns.length === 0 && !busy

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-background">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div
          className={cn(
            "mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 py-6 sm:px-6 sm:py-8",
            showIntro ? "lg:justify-center" : "gap-8",
          )}
        >
          {turns.length === 0 && (
            <section
              aria-label={`${agent.name} introduction`}
              className="mx-auto flex w-full max-w-2xl flex-col"
            >
              <div>
                <h2 className="text-2xl leading-tight font-semibold tracking-tight text-balance text-foreground sm:text-3xl">
                  {agent.openingLine}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-pretty text-muted-foreground sm:text-[15px]">
                  One prompt in, one cinematic 9:16 image out.{" "}
                  {settings.referenceImages.length > 0
                    ? `${settings.referenceImages.length} character reference ${
                        settings.referenceImages.length === 1 ? "image is" : "images are"
                      } attached for continuity.`
                    : "Add character references in Settings for stronger continuity."}
                </p>
              </div>

              <ol className="mt-8 flex flex-col gap-6">
                {FRAME_SPECS.map((item, index) => (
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
                  to generate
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

          {turns.map((turn, i) => (
            <div
              key={turn.id}
              className="flex animate-in flex-col gap-3 duration-150 ease-ui fade-in-0 motion-reduce:animate-none"
            >
              <div className="flex flex-col items-end">
                <div className="max-w-[88%] rounded-2xl rounded-br-md border border-border bg-secondary px-3.5 py-2.5 text-sm leading-relaxed break-words whitespace-pre-wrap text-foreground">
                  {turn.prompt}
                </div>
              </div>

              {turn.status === "generating" && (
                <div className="w-60 max-w-full sm:w-64" aria-busy="true">
                  <FilmFrame>
                    <div className="flex aspect-[9/16] w-full flex-col items-center justify-center gap-3 bg-secondary/40">
                      <SpinnerIcon className="size-5 animate-spin text-primary" aria-hidden />
                      <p className="px-4 text-center text-xs text-muted-foreground" role="status">
                        Generating scene {i + 1}…
                      </p>
                    </div>
                  </FilmFrame>
                </div>
              )}

              {turn.status === "error" && (
                <div
                  role="alert"
                  className="flex max-w-xl animate-in items-start gap-2.5 rounded-lg border border-pastel-red-foreground/20 bg-pastel-red p-3 text-[13px] leading-relaxed text-pastel-red-foreground duration-150 ease-ui fade-in-0 motion-reduce:animate-none"
                >
                  <WarningCircleIcon className="mt-0.5 size-4 shrink-0" weight="bold" aria-hidden />
                  <span>{turn.error}</span>
                </div>
              )}

              {turn.status === "done" && turn.image && (
                <div className="flex animate-in flex-col items-start gap-3 duration-200 ease-ui fade-in-0 motion-reduce:animate-none">
                  <div className="group w-60 max-w-full sm:w-64">
                    <FilmFrame interactive>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={turn.image}
                        alt={`Generated scene ${i + 1}: ${turn.prompt.slice(0, 80)}`}
                        className="aspect-[9/16] w-full object-cover transition-transform duration-200 ease-ui group-hover:scale-[1.015]"
                      />
                    </FilmFrame>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => downloadDataUrl(turn.image!, `scene-${i + 1}.png`)}
                      aria-label={`Download scene ${i + 1}`}
                    >
                      <DownloadSimpleIcon className="size-3.5" weight="bold" aria-hidden />
                      Download
                    </Button>
                    <Badge
                      variant="outline"
                      className="gap-1.5 border-pastel-green-foreground/20 bg-pastel-green px-2 py-1 text-pastel-green-foreground"
                    >
                      <span
                        className="size-1.5 rounded-full bg-pastel-green-foreground/80"
                        aria-hidden
                      />
                      Saved to gallery
                    </Badge>
                  </div>
                  {turn.text && (
                    <p className="max-w-lg text-xs leading-relaxed text-pretty break-words text-muted-foreground">
                      {turn.text}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}

          <div ref={bottomRef} />
        </div>
      </div>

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
                  No AI provider configured yet. Connect a provider with an image-capable model in
                  Settings to start generating frames.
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
                    aria-label={`Prompt for ${agent.name}`}
                    className="max-h-48 min-h-9 flex-1 resize-none border-0 bg-transparent px-0 py-2 text-sm shadow-none focus-visible:border-transparent focus-visible:ring-0 sm:text-sm"
                    rows={1}
                    disabled={busy}
                  />
                  <Button
                    type="submit"
                    size="icon-sm"
                    disabled={!input.trim() || busy}
                    aria-label="Generate image"
                    className="size-8 rounded-lg"
                  >
                    {busy ? (
                      <SpinnerIcon className="size-4 animate-spin" aria-hidden />
                    ) : (
                      <ArrowUpIcon className="size-4" weight="bold" aria-hidden />
                    )}
                  </Button>
                </div>
              </form>
              <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <Switch
                    id="continuity"
                    checked={useContinuity}
                    onCheckedChange={setUseContinuity}
                  />
                  <Label
                    htmlFor="continuity"
                    className="min-w-0 text-xs leading-relaxed font-normal text-muted-foreground"
                  >
                    Attach references + previous scene for continuity
                  </Label>
                </div>
                <p className="inline-flex min-w-0 max-w-full items-center gap-1.5 self-start text-[11px] text-muted-foreground sm:self-auto">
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
