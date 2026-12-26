"use client"

import { useEffect, useState } from "react"
import { CheckCircleIcon, PlugsConnectedIcon } from "@phosphor-icons/react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { AGENTS } from "@/lib/agents/registry"
import { useStudioSettings } from "@/hooks/use-studio-settings"

const NONE = "__default__"

function AgentRow({
  agentId,
  name,
  description,
}: {
  agentId: string
  name: string
  description: string
}) {
  const { settings, update } = useStudioSettings()
  const current = settings.agentSettings[agentId] ?? { instructions: "", providerId: null }
  const [draft, setDraft] = useState(current.instructions)
  const [saved, setSaved] = useState(false)
  const dirty = draft !== current.instructions

  useEffect(() => {
    if (!saved) return
    const timer = window.setTimeout(() => setSaved(false), 2400)
    return () => window.clearTimeout(timer)
  }, [saved])

  function save() {
    update((s) => ({
      ...s,
      agentSettings: {
        ...s.agentSettings,
        [agentId]: { ...(s.agentSettings[agentId] ?? { providerId: null }), instructions: draft },
      },
    }))
    setSaved(true)
  }

  function setProvider(providerId: string | null, model: string | null) {
    update((s) => ({
      ...s,
      agentSettings: {
        ...s.agentSettings,
        [agentId]: { ...(s.agentSettings[agentId] ?? { instructions: "" }), providerId, model },
      },
    }))
  }

  // Resolve the provider + model this agent will actually use
  const assigned = current.providerId
    ? settings.providers.find((p) => p.id === current.providerId)
    : undefined
  const fallback = settings.defaultProviderId
    ? settings.providers.find((p) => p.id === settings.defaultProviderId)
    : undefined
  const effective = assigned ?? fallback ?? settings.providers[0]
  const overrideValid =
    assigned &&
    current.model &&
    (current.model === assigned.model || assigned.models?.some((m) => m.id === current.model))
  const effectiveModel = overrideValid ? current.model : effective?.model

  // Selection value encodes provider + optional model: "id" or "id::model".
  // For multi-model providers without an override, reflect the provider's
  // active model so the trigger always shows what will actually run.
  const isMultiModel = (p: (typeof settings.providers)[number] | undefined) =>
    (p?.models?.filter((m) => m.id).length ?? 0) > 1
  const selectValue = current.providerId
    ? overrideValid
      ? `${current.providerId}::${current.model}`
      : isMultiModel(assigned)
        ? `${current.providerId}::${assigned?.model}`
        : current.providerId
    : NONE

  function onSelect(v: string) {
    if (v === NONE) {
      setProvider(null, null)
      return
    }
    const sep = v.indexOf("::")
    if (sep === -1) {
      setProvider(v, null)
    } else {
      setProvider(v.slice(0, sep), v.slice(sep + 2))
    }
  }

  return (
    <li className="flex flex-col gap-5 rounded-xl border border-border bg-card p-4 transition-colors duration-150 ease-ui hover:border-foreground/15 sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-8">
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold tracking-tight text-foreground">{name}</h3>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-2 rounded-lg border border-border bg-background/40 p-3 sm:p-4 lg:w-72">
          <Label htmlFor={`provider-${agentId}`} className="text-xs text-muted-foreground">
            Provider
          </Label>
          <Select value={selectValue} onValueChange={onSelect}>
            <SelectTrigger id={`provider-${agentId}`} className="w-full text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>Default provider</SelectItem>
              {settings.providers.flatMap((p) => {
                const models = p.models?.filter((m) => m.id) ?? []
                if (models.length > 1) {
                  // One option per model so the exact model can be chosen
                  return models.map((m) => (
                    <SelectItem key={`${p.id}::${m.id}`} value={`${p.id}::${m.id}`}>
                      {p.label} — {m.label || m.id}
                    </SelectItem>
                  ))
                }
                return (
                  <SelectItem key={p.id} value={p.id}>
                    {p.label}
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>
          {effective ? (
            <p
              className="flex min-w-0 items-center gap-1.5 text-[11px] text-muted-foreground"
              title={`Uses: ${effective.label} · ${effectiveModel}`}
            >
              <PlugsConnectedIcon
                className="size-3.5 shrink-0 text-primary"
                weight="bold"
                aria-hidden
              />
              <span className="min-w-0 truncate">
                Uses: {effective.label} · {effectiveModel}
              </span>
            </p>
          ) : (
            <p className="text-[11px] text-muted-foreground">No provider configured yet</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2.5 border-t border-border pt-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-3">
          <Label htmlFor={`instructions-${agentId}`}>Additional instructions</Label>
          <span className="text-[11px] text-muted-foreground">
            Appended to the fixed master prompt
          </span>
        </div>
        <Textarea
          id={`instructions-${agentId}`}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value)
            setSaved(false)
          }}
          placeholder="e.g. Always answer in English. Keep dialogue under 10 words per scene."
          className="min-h-28 resize-y leading-relaxed"
        />
        {(dirty || saved) && (
          <div className="flex min-h-10 flex-wrap items-center justify-end gap-3">
            {dirty ? (
              <>
                <span className="animate-in flex items-center gap-2 text-[11px] text-muted-foreground fade-in-0 slide-in-from-bottom-1 duration-150">
                  <span className="size-1.5 rounded-full bg-primary" aria-hidden />
                  Unsaved edits
                </span>
                <Button
                  type="button"
                  size="sm"
                  onClick={save}
                  className="h-10 px-4 sm:h-9"
                >
                  Save instructions
                </Button>
              </>
            ) : saved ? (
              <Badge
                role="status"
                variant="secondary"
                className="animate-in gap-1.5 border-pastel-green-foreground/20 bg-pastel-green px-2 py-1 text-pastel-green-foreground fade-in-0 slide-in-from-bottom-1 duration-150"
              >
                <CheckCircleIcon className="size-3.5" weight="fill" aria-hidden />
                Instructions saved
              </Badge>
            ) : null}
          </div>
        )}
      </div>
    </li>
  )
}

export function AgentsSection() {
  return (
    <section
      id="agents"
      aria-labelledby="agents-heading"
      className="flex scroll-mt-20 flex-col gap-5 sm:gap-6"
    >
      <div className="min-w-0">
        <h2
          id="agents-heading"
          className="text-lg font-semibold tracking-tight text-foreground sm:text-xl"
        >
          Agent configuration
        </h2>
        <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Master prompts stay fixed. Route each agent to a provider and layer on instructions of
          your own.
        </p>
      </div>
      <ul className="flex flex-col gap-3 sm:gap-4">
        {AGENTS.map((a) => (
          <AgentRow
            key={a.id}
            agentId={a.id}
            name={a.name}
            description={a.description}
          />
        ))}
      </ul>
    </section>
  )
}
