"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import {
  ArrowCounterClockwiseIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  CheckIcon,
  CopyIcon,
  CursorClickIcon,
  DownloadSimpleIcon,
  ImageSquareIcon,
  ListChecksIcon,
  SparkleIcon,
  SpinnerIcon,
  TagIcon,
  VideoCameraIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { PageHeader, PageShell } from "@/components/page-header"
import { Textarea } from "@/components/ui/textarea"
import { usePipeline, type PipelineScene, type PipelineStage } from "@/hooks/use-pipeline"
import { stripMarkdown, splitIntoScenes } from "@/lib/pipeline/scene-utils"
import { ScenePromptCard } from "@/components/chat/scene-prompt-cards"
import { cn } from "@/lib/utils"

function downloadText(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement("a")
  a.href = dataUrl
  a.download = filename
  a.click()
}

const STAGE_LABELS: Record<PipelineStage, string> = {
  idle: "Awaiting storyboard",
  extracting: "Extracting scene prompts",
  review: "Review scenes",
  generating: "Rendering scene images",
  "awaiting-confirmation": "Awaiting confirmation",
  "video-extraction": "Extracting video prompts",
  "post-processing": "Compiling upload metadata",
  complete: "Complete",
  error: "Needs attention",
}

const ACTIVE_STAGES: PipelineStage[] = [
  "extracting",
  "generating",
  "video-extraction",
  "post-processing",
]

const NEXT_STEPS = [
  {
    label: "Storyboard",
    detail: "Your finished script is parsed into ordered scenes.",
  },
  {
    label: "Scene prompts",
    detail: "Each scene becomes a ready-to-send image prompt.",
  },
  {
    label: "9:16 frames",
    detail: "Frames render in sequence with continuity between scenes.",
  },
  {
    label: "Video prompts",
    detail: "Prompts, dialogue, sound, camera, and transitions per scene.",
  },
  {
    label: "Upload metadata",
    detail: "Title, description, tags, and filename for upload.",
  },
] as const

export function PipelineBoard() {
  const { state, start, runImages, runVideoStage, retryScene, reset } = usePipeline()
  const [storyboardInput, setStoryboardInput] = useState("")

  const doneCount = state.scenes.filter((s) => s.status === "done").length
  const allImagesDone = state.scenes.length > 0 && doneCount === state.scenes.length
  const failedScene = state.scenes.findIndex((s) => s.status === "error")
  const progress = state.scenes.length > 0 ? doneCount / state.scenes.length : 0

  return (
    <PageShell>
      <PageHeader
        title="Pipeline"
        description="Paste a finished storyboard. The pipeline extracts each scene prompt, renders frames in sequence, then drafts the video prompts and upload metadata."
        actions={
          state.stage !== "idle" ? (
            <Button variant="outline" onClick={reset} className="w-full sm:w-auto">
              <ArrowCounterClockwiseIcon weight="bold" aria-hidden />
              Reset run
            </Button>
          ) : undefined
        }
      />

      <div className="flex flex-col gap-6">
        {/* Sticky stage / progress rail — only while a run is active */}
        {state.stage !== "idle" && (
          <div className="sticky top-2 z-20 sm:top-3" aria-live="polite">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 rounded-xl border border-border bg-card/95 px-4 py-3 backdrop-blur-sm">
              <StagePill stage={state.stage} />
              {state.scenes.length > 0 && (
                <div className="flex items-center gap-2.5">
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {doneCount}/{state.scenes.length} scenes
                  </span>
                  <span
                    role="progressbar"
                    aria-label="Scenes rendered"
                    aria-valuemin={0}
                    aria-valuemax={state.scenes.length}
                    aria-valuenow={doneCount}
                    className="relative h-1.5 w-16 overflow-hidden rounded-full bg-secondary sm:w-24"
                  >
                    <span
                      className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-primary transition-transform duration-300 ease-ui"
                      style={{ transform: `scaleX(${progress})` }}
                    />
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {state.error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-pastel-red-foreground/25 bg-pastel-red px-4 py-3 text-sm text-pastel-red-foreground motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200 motion-safe:ease-ui"
          >
            <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-pastel-red-foreground/15">
              <WarningCircleIcon className="size-4" weight="fill" aria-hidden />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-xs font-medium">Needs attention</p>
              <span className="leading-relaxed break-words">{state.error}</span>
            </div>
          </div>
        )}

        {/* Stage: idle — storyboard input + numbered overview of the run */}
        {state.stage === "idle" && (
          <section
            aria-label="Start a pipeline run"
            className="flex flex-col gap-8 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200 motion-safe:ease-ui"
          >
            <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="storyboard" className="text-sm font-medium text-foreground">
                  Storyboard
                </label>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {storyboardInput.length.toLocaleString()} chars
                </span>
              </div>

              <Textarea
                id="storyboard"
                value={storyboardInput}
                onChange={(e) => setStoryboardInput(e.target.value)}
                placeholder="Paste your complete storyboard — scene headings, shot notes, and dialogue all work."
                className="mt-3 min-h-56 resize-y bg-background/60 font-mono text-xs leading-relaxed sm:min-h-64 sm:text-[13px]"
              />

              <div className="mt-4 flex flex-col gap-4 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex max-w-lg items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                  <SparkleIcon
                    className="mt-0.5 size-3.5 shrink-0 text-primary"
                    weight="fill"
                    aria-hidden
                  />
                  <span>
                    No storyboard yet? Draft one in the{" "}
                    <Link
                      href="/agents/storyboard-generator"
                      className="font-medium text-foreground underline decoration-border underline-offset-4 transition-[color,opacity] duration-150 ease-ui hover:text-primary active:opacity-70"
                    >
                      Storyboard Generator
                    </Link>
                    .
                  </span>
                </p>
                <Button
                  size="lg"
                  onClick={() => start(storyboardInput)}
                  disabled={!storyboardInput.trim()}
                  className="w-full sm:w-auto"
                >
                  Start pipeline
                  <ArrowRightIcon aria-hidden />
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-1">
                <h2
                  id="what-happens-next"
                  className="text-base font-semibold tracking-tight text-foreground"
                >
                  What happens next
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Five stages turn your storyboard into ready-to-upload assets.
                </p>
              </div>

              <ol
                aria-labelledby="what-happens-next"
                className="grid gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
              >
                {NEXT_STEPS.map((step, i) => (
                  <li key={step.label} className="flex items-start gap-3">
                    <span
                      className="grid size-11 shrink-0 place-items-center rounded-full border border-border bg-secondary text-base font-semibold text-foreground tabular-nums"
                      aria-hidden
                    >
                      {i + 1}
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <p className="text-sm leading-snug font-medium text-foreground">
                        {step.label}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {step.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {/* Extracting — scene skeletons before the parsed scenes arrive */}
        {state.stage === "extracting" && state.scenes.length === 0 && (
          <section
            aria-label="Extracting scene prompts"
            className="flex flex-col gap-4 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200 motion-safe:ease-ui"
          >
            <p
              role="status"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground"
            >
              <SpinnerIcon className="size-4 animate-spin text-primary" aria-hidden />
              Extracting scene prompts…
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-border bg-card p-2">
                  <span className="block aspect-[9/16] animate-pulse rounded-lg bg-secondary" />
                  <span className="mt-2.5 block h-3 w-2/3 animate-pulse rounded bg-secondary" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Scenes strip */}
        {state.scenes.length > 0 && (
          <section className="flex flex-col gap-4 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200 motion-safe:ease-ui">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                Scenes
              </h2>
              <span className="text-xs text-muted-foreground tabular-nums">
                {doneCount} of {state.scenes.length} rendered
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {state.scenes.map((scene, i) => (
                <SceneCard key={scene.index} scene={scene} onRetry={() => retryScene(i)} />
              ))}
            </div>

            {/* Confirmation gates */}
            {state.stage === "review" && (
              <GateBar
                icon={<ListChecksIcon className="size-4" weight="bold" aria-hidden />}
                title={`${state.scenes.length} ${state.scenes.length === 1 ? "scene" : "scenes"} extracted`}
                description="Review the sequence above, then render the first frame. Each image carries forward as a continuity reference."
                action={
                  <Button size="lg" onClick={() => runImages(0)} className="w-full sm:w-auto">
                    Generate scene 1
                    <ArrowRightIcon aria-hidden />
                  </Button>
                }
              />
            )}

            {state.stage === "awaiting-confirmation" && failedScene === -1 && !allImagesDone && (
              <GateBar
                icon={<CursorClickIcon className="size-4" weight="bold" aria-hidden />}
                title={`Scene ${state.cursor} is rendered`}
                description={`Scene ${state.cursor + 1} of ${state.scenes.length} is queued. Continue when you're ready — scene ${state.cursor} feeds forward as a reference.`}
                action={
                  <Button
                    size="lg"
                    onClick={() => runImages(state.cursor)}
                    className="w-full sm:w-auto"
                  >
                    Continue to scene {state.cursor + 1}
                    <ArrowRightIcon aria-hidden />
                  </Button>
                }
              />
            )}

            {state.stage === "awaiting-confirmation" && allImagesDone && (
              <GateBar
                tone="success"
                icon={<CheckCircleIcon className="size-4" weight="fill" aria-hidden />}
                title={`All ${state.scenes.length} scene images are saved`}
                description="Every frame is filed in the gallery. Next, the agents draft video prompts and upload metadata from your storyboard."
                action={
                  <Button size="lg" onClick={runVideoStage} className="w-full sm:w-auto">
                    Extract video prompts
                    <ArrowRightIcon aria-hidden />
                  </Button>
                }
              />
            )}
          </section>
        )}

        {/* Video prompts stage in progress */}
        {state.stage === "video-extraction" && !state.videoPrompts && (
          <section
            aria-label="Extracting video prompts"
            className="rounded-xl border border-border bg-card p-4 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200 motion-safe:ease-ui sm:p-5"
          >
            <p role="status" className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <SpinnerIcon className="size-4 animate-spin text-primary" aria-hidden />
              Extracting video prompts, dialogue, sound, camera, and transitions…
            </p>
          </section>
        )}

        {/* Video prompts output — one card per scene */}
        {state.videoPrompts && (
          <PerSceneOutputBlock
            title="Video generation prompts"
            content={state.videoPrompts}
            filename="video-prompts.txt"
            loadingNext={state.stage === "post-processing"}
            loadingLabel="Compiling upload metadata…"
          />
        )}

        {/* Upload metadata output */}
        {state.postProcessing && (
          <OutputBlock
            title="Upload metadata"
            content={state.postProcessing}
            filename="video-metadata.txt"
          />
        )}

        {state.stage === "complete" && (
          <section
            aria-label="Pipeline complete"
            className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200 motion-safe:ease-ui sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-5"
          >
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-pastel-green-foreground/25 bg-pastel-green text-pastel-green-foreground">
                <CheckCircleIcon className="size-5" weight="fill" aria-hidden />
              </span>
              <div className="flex min-w-0 flex-col gap-1">
                <h2 className="text-base font-semibold tracking-tight text-foreground">
                  Pipeline complete
                </h2>
                <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
                  Scene images are filed in the gallery. Download the prompt sheets above before you
                  start a new run.
                </p>
              </div>
            </div>
            <Button asChild variant="outline" className="w-full sm:w-auto">
              <Link href="/gallery">
                Open gallery
                <ArrowRightIcon aria-hidden />
              </Link>
            </Button>
          </section>
        )}
      </div>
    </PageShell>
  )
}

function StagePill({ stage }: { stage: PipelineStage }) {
  const active = ACTIVE_STAGES.includes(stage)
  let tone = "border-border bg-secondary text-muted-foreground"
  if (active) tone = "border-primary/30 bg-primary/10 text-primary"
  else if (stage === "review" || stage === "awaiting-confirmation")
    tone = "border-primary/25 bg-primary/10 text-primary"
  else if (stage === "complete")
    tone = "border-pastel-green-foreground/25 bg-pastel-green text-pastel-green-foreground"
  else if (stage === "error")
    tone = "border-pastel-red-foreground/25 bg-pastel-red text-pastel-red-foreground"

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors duration-200 ease-ui",
        tone,
      )}
    >
      {active && <SpinnerIcon className="size-3 animate-spin" weight="bold" aria-hidden />}
      {stage === "awaiting-confirmation" && (
        <span className="size-1.5 animate-pulse-dot rounded-full bg-primary" aria-hidden />
      )}
      {stage === "complete" && <CheckCircleIcon className="size-3" weight="fill" aria-hidden />}
      {stage === "error" && <WarningCircleIcon className="size-3" weight="fill" aria-hidden />}
      {STAGE_LABELS[stage]}
    </span>
  )
}

function GateBar({
  tone = "amber",
  icon,
  title,
  description,
  action,
}: {
  tone?: "amber" | "success"
  icon: ReactNode
  title: string
  description: string
  action: ReactNode
}) {
  const success = tone === "success"
  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-xl border bg-card p-4 transition-colors duration-200 ease-ui sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-5 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1 motion-safe:duration-200 motion-safe:ease-ui motion-safe:fill-mode-backwards",
        success ? "border-pastel-green-foreground/20" : "border-border",
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-lg border",
            success
              ? "border-pastel-green-foreground/25 bg-pastel-green text-pastel-green-foreground"
              : "border-primary/20 bg-primary/10 text-primary",
          )}
        >
          {icon}
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="text-base leading-snug font-semibold tracking-tight text-foreground">
            {title}
          </h3>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="w-full shrink-0 sm:w-auto">{action}</div>
    </div>
  )
}

function SceneStatusBadge({ scene }: { scene: PipelineScene }) {
  const retrying = scene.status === "error" && scene.retryCountdown != null
  const label =
    scene.status === "done"
      ? "Done"
      : scene.status === "generating"
        ? "Rendering"
        : scene.status === "error"
          ? retrying
            ? "Retrying"
            : "Failed"
          : "Pending"
  const tone =
    scene.status === "done"
      ? "border-pastel-green-foreground/25 bg-pastel-green text-pastel-green-foreground"
      : scene.status === "generating" || retrying
        ? "border-primary/30 bg-primary/10 text-primary"
        : scene.status === "error"
          ? "border-pastel-red-foreground/25 bg-pastel-red text-pastel-red-foreground"
          : "border-border bg-secondary text-muted-foreground"

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] leading-none font-medium transition-colors duration-200 ease-ui",
        tone,
      )}
    >
      {scene.status === "done" && <CheckIcon className="size-3" weight="bold" aria-hidden />}
      {(scene.status === "generating" || retrying) && (
        <span className="size-1.5 animate-pulse-dot rounded-full bg-current" aria-hidden />
      )}
      {label}
    </span>
  )
}

function SceneCard({ scene, onRetry }: { scene: PipelineScene; onRetry: () => void }) {
  return (
    <figure
      className="group flex flex-col rounded-xl border border-border bg-card p-2 transition-colors duration-150 ease-ui hover:border-foreground/15 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1 motion-safe:duration-200 motion-safe:ease-ui motion-safe:fill-mode-backwards"
      style={{ animationDelay: `${Math.min(scene.index - 1, 6) * 25}ms` }}
    >
      <div className="relative aspect-[9/16] overflow-hidden rounded-lg bg-secondary">
        {scene.status === "done" && scene.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={scene.image}
            alt={`Scene ${scene.index}: ${scene.title}`}
            className="absolute inset-0 size-full object-cover motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200 motion-safe:ease-ui"
          />
        ) : scene.status === "generating" ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-2 text-center">
            <SpinnerIcon className="size-5 animate-spin text-primary" aria-hidden />
            <span className="text-xs text-muted-foreground">Rendering</span>
          </div>
        ) : scene.status === "error" ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-3 text-center">
            {scene.retryCountdown != null ? (
              <>
                <SpinnerIcon className="size-5 animate-spin text-primary" aria-hidden />
                <p className="text-xs font-medium text-foreground">
                  Retrying in {scene.retryCountdown}s
                </p>
                {scene.retryCount != null && (
                  <p className="text-[11px] text-muted-foreground">Attempt {scene.retryCount}</p>
                )}
              </>
            ) : (
              <>
                <span className="flex size-9 items-center justify-center rounded-lg border border-pastel-red-foreground/25 bg-pastel-red text-pastel-red-foreground">
                  <WarningCircleIcon className="size-4" weight="bold" aria-hidden />
                </span>
                <p className="text-xs font-medium text-pastel-red-foreground">Render failed</p>
                {scene.error && (
                  <p
                    className="line-clamp-3 text-[11px] leading-snug text-muted-foreground"
                    title={scene.error}
                  >
                    {scene.error}
                  </p>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onRetry}
                  className="mt-0.5 h-9 w-full border-pastel-red-foreground/25 bg-pastel-red/50 text-pastel-red-foreground hover:border-pastel-red-foreground/40 hover:bg-pastel-red hover:text-pastel-red-foreground sm:w-auto"
                >
                  <ArrowCounterClockwiseIcon className="size-3" weight="bold" aria-hidden />
                  Retry
                </Button>
              </>
            )}
          </div>
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="flex size-9 items-center justify-center rounded-lg border border-dashed border-border text-muted-foreground/60">
              <ImageSquareIcon className="size-4" aria-hidden />
            </span>
          </div>
        )}

        {scene.status === "done" && scene.image && (
          <Button
            type="button"
            variant="secondary"
            size="icon"
            onClick={() => downloadDataUrl(scene.image!, `scene-${scene.index}.png`)}
            className="absolute right-2 bottom-2 bg-background/80 backdrop-blur-sm hover:bg-accent"
            aria-label={`Download scene ${scene.index} image`}
          >
            <DownloadSimpleIcon className="size-3.5" weight="bold" aria-hidden />
          </Button>
        )}
      </div>

      <figcaption className="flex flex-col gap-1.5 px-1 pt-2.5 pb-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] text-muted-foreground">
            Scene {String(scene.index).padStart(2, "0")}
          </span>
          <SceneStatusBadge scene={scene} />
        </div>
        <span className="truncate text-xs font-medium text-foreground" title={scene.title}>
          {scene.title}
        </span>
      </figcaption>
    </figure>
  )
}

function OutputHeader({
  icon,
  title,
  children,
}: {
  icon: ReactNode
  title: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-white/[0.04] text-primary">
          {icon}
        </span>
        <h2 className="min-w-0 text-base font-semibold tracking-tight text-foreground">{title}</h2>
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  )
}

function LoadingNote({ label }: { label?: string }) {
  if (!label) return null
  return (
    <p className="inline-flex items-center gap-2 self-start text-xs text-muted-foreground" role="status">
      <SpinnerIcon className="size-3.5 animate-spin text-primary" aria-hidden />
      {label}
    </p>
  )
}

function PerSceneOutputBlock({
  title,
  content,
  filename,
  loadingNext,
  loadingLabel,
}: {
  title: string
  content: string
  filename: string
  loadingNext?: boolean
  loadingLabel?: string
}) {
  const scenes = splitIntoScenes(content)
  const [copiedAll, setCopiedAll] = useState(false)

  return (
    <section className="flex flex-col gap-4 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1 motion-safe:duration-200 motion-safe:ease-ui motion-safe:fill-mode-backwards">
      <OutputHeader
        icon={<VideoCameraIcon className="size-4" weight="bold" aria-hidden />}
        title={title}
      >
        <Button
          variant="secondary"
          size="sm"
          onClick={async () => {
            const allScenes = splitIntoScenes(content)
              .map((s) => `${s.label}\n\n${s.body}`)
              .join("\n\n---\n\n")
            await navigator.clipboard.writeText(allScenes)
            setCopiedAll(true)
            setTimeout(() => setCopiedAll(false), 1500)
          }}
          className={cn(
            "w-full sm:w-auto",
            copiedAll &&
              "border-pastel-green-foreground/25 bg-pastel-green text-pastel-green-foreground hover:bg-pastel-green hover:text-pastel-green-foreground",
          )}
        >
          {copiedAll ? (
            <CheckIcon className="size-3.5" weight="bold" aria-hidden />
          ) : (
            <CopyIcon className="size-3.5" weight="bold" aria-hidden />
          )}
          {copiedAll ? "Copied all" : "Copy all"}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            downloadText(
              splitIntoScenes(content)
                .map((s) => `${s.label}\n\n${s.body}`)
                .join("\n\n---\n\n"),
              filename,
            )
          }
          className="w-full sm:w-auto"
        >
          <DownloadSimpleIcon className="size-3.5" weight="bold" aria-hidden />
          Download
        </Button>
      </OutputHeader>

      <div className="flex flex-col gap-3">
        {scenes.map((scene, i) => (
          <ScenePromptCard key={i} label={scene.label} body={scene.body} />
        ))}
      </div>

      {loadingNext && <LoadingNote label={loadingLabel} />}
    </section>
  )
}

function OutputBlock({
  title,
  content,
  filename,
  loadingNext,
  loadingLabel,
}: {
  title: string
  content: string
  filename: string
  loadingNext?: boolean
  loadingLabel?: string
}) {
  const [copied, setCopied] = useState(false)
  return (
    <section className="flex flex-col gap-4 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1 motion-safe:duration-200 motion-safe:ease-ui motion-safe:fill-mode-backwards">
      <OutputHeader
        icon={<TagIcon className="size-4" weight="bold" aria-hidden />}
        title={title}
      >
        <Button
          variant="secondary"
          size="sm"
          onClick={async () => {
            await navigator.clipboard.writeText(stripMarkdown(content))
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
          }}
          className={cn(
            "w-full sm:w-auto",
            copied &&
              "border-pastel-green-foreground/25 bg-pastel-green text-pastel-green-foreground hover:bg-pastel-green hover:text-pastel-green-foreground",
          )}
        >
          {copied ? (
            <CheckIcon className="size-3.5" weight="bold" aria-hidden />
          ) : (
            <CopyIcon className="size-3.5" weight="bold" aria-hidden />
          )}
          {copied ? "Copied" : "Copy"}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => downloadText(stripMarkdown(content), filename)}
          className="w-full sm:w-auto"
        >
          <DownloadSimpleIcon className="size-3.5" weight="bold" aria-hidden />
          Download
        </Button>
      </OutputHeader>
      <pre className="max-h-96 overflow-y-auto rounded-lg border border-border bg-background/60 px-4 py-3 font-mono text-xs leading-relaxed break-words whitespace-pre-wrap text-foreground/85">
        {stripMarkdown(content)}
      </pre>
      {loadingNext && <LoadingNote label={loadingLabel} />}
    </section>
  )
}
