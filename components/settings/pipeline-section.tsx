"use client"

import {
  ArrowClockwiseIcon,
  ArrowsClockwiseIcon,
  ClockIcon,
  FlowArrowIcon,
} from "@phosphor-icons/react"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { useStudioSettings } from "@/hooks/use-studio-settings"

export function PipelineSection() {
  const { settings, update } = useStudioSettings()

  return (
    <section
      id="pipeline"
      aria-labelledby="pipeline-heading"
      className="flex scroll-mt-20 flex-col gap-5 sm:gap-6"
    >
      <div className="min-w-0">
        <h2
          id="pipeline-heading"
          className="text-lg font-semibold tracking-tight text-foreground sm:text-xl"
        >
          Pipeline behavior
        </h2>
        <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Choose how the production line moves between scenes and how it recovers when a frame
          fails.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:gap-4">
        <div className="flex items-start justify-between gap-4 rounded-xl border border-border bg-card p-4 transition-colors duration-150 ease-ui hover:border-foreground/15 sm:items-center sm:p-5">
          <div className="flex min-w-0 items-start gap-3.5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FlowArrowIcon className="size-[18px]" weight="bold" aria-hidden />
            </div>
            <div className="min-w-0">
              <Label htmlFor="auto-continue" className="text-sm text-foreground">
                Auto-continue between scenes
              </Label>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Generate every scene in one run. Turn off to pause after each scene and confirm
                before continuing.
              </p>
            </div>
          </div>
          <Switch
            id="auto-continue"
            checked={settings.autoContinue}
            onCheckedChange={(checked) => update((s) => ({ ...s, autoContinue: checked }))}
            className="mt-0.5 shrink-0 sm:mt-0"
          />
        </div>

        <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 transition-colors duration-150 ease-ui hover:border-foreground/15 sm:p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <ArrowsClockwiseIcon className="size-[18px]" weight="bold" aria-hidden />
              </div>
              <div className="min-w-0">
                <Label htmlFor="auto-retry" className="text-sm text-foreground">
                  Auto-retry failed images
                </Label>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
                  When a scene image fails, wait and retry automatically instead of stopping the
                  run.
                </p>
              </div>
            </div>
            <Switch
              id="auto-retry"
              checked={settings.autoRetry}
              onCheckedChange={(checked) => update((s) => ({ ...s, autoRetry: checked }))}
              className="mt-0.5 shrink-0 sm:mt-0"
            />
          </div>

          {settings.autoRetry && (
            <div className="animate-in grid grid-cols-1 gap-3 border-t border-border pt-4 fade-in-0 slide-in-from-bottom-1 duration-150 sm:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-background/40 p-4">
                <div className="flex items-center gap-2">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <ClockIcon className="size-4" weight="bold" aria-hidden />
                  </span>
                  <Label htmlFor="retry-delay" className="text-xs text-muted-foreground">
                    Retry delay
                  </Label>
                </div>
                <div className="flex items-center gap-2.5">
                  <Input
                    id="retry-delay"
                    type="number"
                    min={1}
                    max={120}
                    value={settings.retryDelaySeconds}
                    onChange={(e) =>
                      update((s) => ({
                        ...s,
                        retryDelaySeconds: Math.max(
                          1,
                          Math.min(120, Number(e.target.value) || 1),
                        ),
                      }))
                    }
                    className="h-9 w-24 font-mono"
                  />
                  <span className="text-xs text-muted-foreground">seconds</span>
                </div>
              </div>

              <div className="flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-background/40 p-4">
                <div className="flex items-center gap-2">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <ArrowClockwiseIcon className="size-4" weight="bold" aria-hidden />
                  </span>
                  <Label htmlFor="max-retries" className="text-xs text-muted-foreground">
                    Max retries
                  </Label>
                </div>
                <div className="flex items-center gap-2.5">
                  <Input
                    id="max-retries"
                    type="number"
                    min={1}
                    max={10}
                    value={settings.maxRetries}
                    onChange={(e) =>
                      update((s) => ({
                        ...s,
                        maxRetries: Math.max(1, Math.min(10, Number(e.target.value) || 1)),
                      }))
                    }
                    className="h-9 w-24 font-mono"
                  />
                  <span className="text-xs text-muted-foreground">per scene</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
