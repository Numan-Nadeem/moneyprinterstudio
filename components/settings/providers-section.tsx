"use client"

import { useState } from "react"
import {
  PlusIcon,
  TrashIcon,
  CheckCircleIcon,
  ArrowsClockwiseIcon,
  StethoscopeIcon,
  XCircleIcon,
  WarningCircleIcon,
  PlugsConnectedIcon,
  StarIcon,
} from "@phosphor-icons/react"
import type { ProbeResult } from "@/app/api/provider-probe/route"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useStudioSettings } from "@/hooks/use-studio-settings"
import { cn } from "@/lib/utils"
import {
  DEFAULT_MODELS,
  PROVIDER_KIND_LABELS,
  type CustomModelEntry,
  type ProviderKind,
} from "@/lib/store/types"

const KINDS: ProviderKind[] = ["gateway", "openai", "anthropic", "google", "custom"]

const SLUG_RE = /^[a-z0-9_-]+$/

interface HeaderRow {
  name: string
  value: string
}

export function ProvidersSection() {
  const { settings, update } = useStudioSettings()
  const [adding, setAdding] = useState(false)
  const [syncingId, setSyncingId] = useState<string | null>(null)
  const [syncError, setSyncError] = useState<string | null>(null)
  const [probingId, setProbingId] = useState<string | null>(null)
  const [probeResults, setProbeResults] = useState<Record<string, ProbeResult[]>>({})
  const [kind, setKind] = useState<ProviderKind>("gateway")
  const [label, setLabel] = useState("")
  const [apiKey, setApiKey] = useState("")
  const [model, setModel] = useState(DEFAULT_MODELS.gateway)
  // Custom provider fields
  const [providerId, setProviderId] = useState("")
  const [baseUrl, setBaseUrl] = useState("")
  const [models, setModels] = useState<CustomModelEntry[]>([{ id: "", label: "" }])
  const [headerRows, setHeaderRows] = useState<HeaderRow[]>([])

  const isCustom = kind === "custom"

  function resetForm() {
    setKind("gateway")
    setLabel("")
    setApiKey("")
    setModel(DEFAULT_MODELS.gateway)
    setProviderId("")
    setBaseUrl("")
    setModels([{ id: "", label: "" }])
    setHeaderRows([])
    setAdding(false)
  }

  function addProvider() {
    const id = crypto.randomUUID()

    if (isCustom) {
      const cleanModels = models
        .map((m) => ({ id: m.id.trim(), label: m.label.trim() || m.id.trim() }))
        .filter((m) => m.id)
      const cleanHeaders = Object.fromEntries(
        headerRows
          .map((h) => [h.name.trim(), h.value.trim()] as const)
          .filter(([n]) => n),
      )
      if (
        !providerId.trim() ||
        !SLUG_RE.test(providerId.trim()) ||
        !baseUrl.trim() ||
        cleanModels.length === 0
      ) {
        return
      }
      update((s) => ({
        ...s,
        providers: [
          ...s.providers,
          {
            id,
            kind: "custom" as const,
            label: label.trim() || providerId.trim(),
            apiKey: apiKey.trim(),
            model: cleanModels[0].id,
            createdAt: Date.now(),
            providerId: providerId.trim(),
            baseUrl: baseUrl.trim(),
            headers: Object.keys(cleanHeaders).length > 0 ? cleanHeaders : undefined,
            models: cleanModels,
          },
        ],
        defaultProviderId: s.defaultProviderId ?? id,
      }))
      resetForm()
      return
    }

    if (!apiKey.trim() || !model.trim()) return
    update((s) => ({
      ...s,
      providers: [
        ...s.providers,
        {
          id,
          kind,
          label: label.trim() || PROVIDER_KIND_LABELS[kind],
          apiKey: apiKey.trim(),
          model: model.trim(),
          createdAt: Date.now(),
        },
      ],
      defaultProviderId: s.defaultProviderId ?? id,
    }))
    resetForm()
  }

  function removeProvider(id: string) {
    update((s) => ({
      ...s,
      providers: s.providers.filter((p) => p.id !== id),
      defaultProviderId:
        s.defaultProviderId === id
          ? (s.providers.find((p) => p.id !== id)?.id ?? null)
          : s.defaultProviderId,
    }))
  }

  function setDefault(id: string) {
    update((s) => ({ ...s, defaultProviderId: id }))
  }

  function setProviderModel(id: string, modelId: string) {
    update((s) => ({
      ...s,
      providers: s.providers.map((p) => (p.id === id ? { ...p, model: modelId } : p)),
      // Swapping the active model is authoritative: clear per-agent model
      // overrides pointing at this provider so the swap applies everywhere.
      agentSettings: Object.fromEntries(
        Object.entries(s.agentSettings).map(([agentId, as]) => [
          agentId,
          as.providerId === id ? { ...as, model: null } : as,
        ]),
      ),
    }))
  }

  /**
   * Fetches the real model list from the provider's /models endpoint and
   * replaces the manually entered list. If the currently active model is not
   * actually served by the provider, it is swapped to the first real model —
   * this prevents the proxy from silently aliasing unknown model IDs to
   * channels that have no credentials (e.g. auth_not_found errors).
   */
  async function syncModels(id: string) {
    const p = settings.providers.find((x) => x.id === id)
    if (!p || p.kind !== "custom" || !p.baseUrl) return
    setSyncingId(id)
    setSyncError(null)
    try {
      const res = await fetch("/api/provider-models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ baseUrl: p.baseUrl, apiKey: p.apiKey, headers: p.headers }),
      })
      const data = (await res.json()) as { models?: string[]; error?: string }
      if (!res.ok || !data.models?.length) {
        setSyncError(data.error || "Could not fetch models from the provider.")
        return
      }
      const fetched = data.models.map((m) => ({ id: m, label: m }))
      const activeStillValid = data.models.includes(p.model)
      const nextModel = activeStillValid ? p.model : fetched[0].id
      update((s) => ({
        ...s,
        providers: s.providers.map((x) =>
          x.id === id ? { ...x, models: fetched, model: nextModel } : x,
        ),
        // Clear per-agent overrides that reference models the provider
        // does not actually serve.
        agentSettings: Object.fromEntries(
          Object.entries(s.agentSettings).map(([agentId, as]) => [
            agentId,
            as.providerId === id && as.model && !data.models!.includes(as.model)
              ? { ...as, model: null }
              : as,
          ]),
        ),
      }))
    } catch {
      setSyncError("Could not reach the provider. Check the base URL.")
    } finally {
      setSyncingId(null)
    }
  }

  /**
   * Sends a minimal real completion for every configured model so the user can
   * see which IDs the gateway can actually serve with this key, and which ones
   * get rerouted to a channel that has no upstream credentials.
   */
  async function probeProvider(id: string) {
    const p = settings.providers.find((x) => x.id === id)
    if (!p || p.kind !== "custom" || !p.baseUrl) return
    const list = (p.models?.map((m) => m.id) ?? []).filter(Boolean)
    const models = list.length > 0 ? list : [p.model]
    setProbingId(id)
    setSyncError(null)
    try {
      const res = await fetch("/api/provider-probe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ baseUrl: p.baseUrl, apiKey: p.apiKey, headers: p.headers, models }),
      })
      const data = (await res.json()) as { results?: ProbeResult[]; error?: string }
      if (!res.ok || !data.results) {
        setSyncError(data.error || "Could not test the provider.")
        return
      }
      setProbeResults((prev) => ({ ...prev, [id]: data.results! }))
    } catch {
      setSyncError("Could not reach the provider. Check the base URL.")
    } finally {
      setProbingId(null)
    }
  }

  const customValid =
    !isCustom ||
    (Boolean(providerId.trim()) &&
      SLUG_RE.test(providerId.trim()) &&
      Boolean(baseUrl.trim()) &&
      models.some((m) => m.id.trim()))

  return (
    <section
      id="providers"
      aria-labelledby="providers-heading"
      className="flex scroll-mt-20 flex-col gap-5 sm:gap-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <h2
            id="providers-heading"
            className="text-lg font-semibold tracking-tight text-foreground sm:text-xl"
          >
            AI providers
          </h2>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Bring your own keys — stored in this browser and sent only with your requests.
          </p>
        </div>
        {!adding && (
          <Button
            type="button"
            onClick={() => setAdding(true)}
            className="h-10 w-full shrink-0 sm:h-9 sm:w-auto"
          >
            <PlusIcon className="size-4" weight="bold" aria-hidden />
            Add provider
          </Button>
        )}
      </div>

      {settings.providers.length === 0 && !adding && (
        <div className="flex flex-col items-start gap-4 rounded-xl border border-dashed border-border bg-card/50 px-6 py-10 sm:py-12">
          <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <PlugsConnectedIcon className="size-5" weight="bold" aria-hidden />
          </span>
          <div className="max-w-md">
            <h3 className="text-base font-semibold tracking-tight text-foreground">
              No providers connected
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Add a provider to unlock the agents. Keys stay on this device and travel only with
              your requests.
            </p>
          </div>
          <Button
            type="button"
            onClick={() => setAdding(true)}
            className="h-10 w-full sm:h-9 sm:w-auto"
          >
            <PlusIcon className="size-4" weight="bold" aria-hidden />
            Add your first provider
          </Button>
        </div>
      )}

      {syncError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-pastel-red-foreground/20 bg-pastel-red px-4 py-3.5 text-sm text-pastel-red-foreground"
        >
          <WarningCircleIcon className="mt-0.5 size-4 shrink-0" weight="fill" aria-hidden />
          <p className="leading-relaxed">{syncError}</p>
        </div>
      )}

      {settings.providers.length > 0 && (
        <ul className="flex flex-col gap-3 sm:gap-4">
          {settings.providers.map((p) => {
            const isDefault = settings.defaultProviderId === p.id
            const results = probeResults[p.id]
            return (
              <li
                key={p.id}
                className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 transition-colors duration-150 ease-ui hover:border-foreground/15 sm:p-5"
              >
                <div className="flex items-start gap-3">
                  <div
                    aria-hidden
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-lg text-sm font-semibold",
                      isDefault
                        ? "bg-primary/10 text-primary"
                        : "bg-secondary text-muted-foreground",
                    )}
                  >
                    {p.label.trim().charAt(0).toUpperCase() || "P"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="min-w-0 truncate text-sm font-semibold text-foreground">
                        {p.label}
                      </span>
                      {isDefault && (
                        <Badge
                          variant="secondary"
                          className="border-pastel-green-foreground/20 bg-pastel-green text-pastel-green-foreground"
                        >
                          <CheckCircleIcon className="size-3" weight="fill" aria-hidden />
                          Default
                        </Badge>
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs leading-relaxed text-muted-foreground">
                      <span>{PROVIDER_KIND_LABELS[p.kind]}</span>
                      {p.kind === "custom" && p.baseUrl && (
                        <>
                          <span aria-hidden className="text-muted-foreground/40">
                            /
                          </span>
                          <span className="max-w-full truncate" title={p.baseUrl}>
                            {p.baseUrl}
                          </span>
                        </>
                      )}
                      <span aria-hidden className="text-muted-foreground/40">
                        /
                      </span>
                      <span
                        className="max-w-full truncate rounded-md bg-white/[0.04] px-1.5 py-0.5 font-mono text-[11px] text-foreground/85"
                        title={p.model}
                      >
                        {p.model}
                      </span>
                      <span aria-hidden className="text-muted-foreground/40">
                        /
                      </span>
                      <span className="rounded-md bg-white/[0.04] px-1.5 py-0.5 font-mono text-[11px]">
                        {p.apiKey ? `key ····${p.apiKey.slice(-4)}` : "headers auth"}
                      </span>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${p.label}`}
                    onClick={() => removeProvider(p.id)}
                    className="-mt-1 -mr-1 shrink-0 text-muted-foreground hover:bg-pastel-red hover:text-pastel-red-foreground active:scale-95"
                  >
                    <TrashIcon className="size-4" weight="bold" aria-hidden />
                  </Button>
                </div>

                {(p.kind === "custom" || !isDefault) && (
                  <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
                    {p.kind === "custom" && (p.models?.length ?? 0) > 1 && (
                      <Select value={p.model} onValueChange={(v) => setProviderModel(p.id, v)}>
                        <SelectTrigger
                          aria-label={`Active model for ${p.label}`}
                          className="w-full font-mono text-xs sm:w-auto sm:max-w-64"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {p.models?.map((m) => (
                            <SelectItem key={m.id} value={m.id}>
                              {m.label || m.id}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                    {p.kind === "custom" && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={syncingId === p.id}
                        onClick={() => syncModels(p.id)}
                        className="h-10 flex-1 px-3 text-xs sm:h-8 sm:flex-none"
                      >
                        <ArrowsClockwiseIcon
                          className={
                            syncingId === p.id ? "size-4 animate-spin" : "size-4"
                          }
                          weight="bold"
                          aria-hidden
                        />
                        {syncingId === p.id ? "Syncing…" : "Sync models"}
                      </Button>
                    )}
                    {p.kind === "custom" && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={probingId === p.id}
                        onClick={() => probeProvider(p.id)}
                        className="h-10 flex-1 px-3 text-xs sm:h-8 sm:flex-none"
                      >
                        <StethoscopeIcon
                          className={probingId === p.id ? "size-4 animate-pulse" : "size-4"}
                          weight="bold"
                          aria-hidden
                        />
                        {probingId === p.id ? "Testing…" : "Test models"}
                      </Button>
                    )}
                    {!isDefault && (
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setDefault(p.id)}
                        className="h-10 w-full px-3 text-xs sm:ml-auto sm:h-8 sm:w-auto"
                      >
                        <StarIcon className="size-4" weight="bold" aria-hidden />
                        Make default
                      </Button>
                    )}
                  </div>
                )}

                {results && (
                  <div
                    aria-live="polite"
                    className="animate-in rounded-lg border border-border bg-background/40 p-3.5 fade-in-0 slide-in-from-bottom-1 duration-150 sm:p-4"
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-medium text-foreground">Live test results</p>
                      <Badge variant="secondary" className="bg-white/[0.04] text-muted-foreground">
                        {results.filter((r) => r.ok).length} / {results.length} responding
                      </Badge>
                    </div>
                    <ul className="flex flex-col gap-2">
                      {results.map((r) => (
                        <li
                          key={r.model}
                          className="flex flex-col gap-2 rounded-lg border border-border bg-card/60 px-3 py-2.5 text-xs sm:flex-row sm:items-start sm:justify-between"
                        >
                          <div className="flex min-w-0 flex-1 items-start gap-2.5">
                            <span
                              className={cn(
                                "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md",
                                r.ok
                                  ? "bg-pastel-green text-pastel-green-foreground"
                                  : "bg-pastel-red text-pastel-red-foreground",
                              )}
                            >
                              {r.ok ? (
                                <CheckCircleIcon
                                  className="size-3.5"
                                  weight="fill"
                                  aria-hidden
                                />
                              ) : (
                                <XCircleIcon className="size-3.5" weight="fill" aria-hidden />
                              )}
                            </span>
                            <div className="min-w-0 flex-1">
                              <span className="font-mono text-[11px] break-all text-foreground">
                                {r.model}
                              </span>
                              {r.ok ? (
                                <p className="mt-0.5 text-muted-foreground">
                                  works · {r.format} format
                                </p>
                              ) : (
                                <p className="mt-0.5 leading-relaxed break-words text-muted-foreground">
                                  {r.error}
                                  {r.rerouted
                                    ? " — the gateway rerouted this ID to a channel with no credentials"
                                    : ""}
                                </p>
                              )}
                            </div>
                          </div>
                          {r.ok && p.model !== r.model && (
                            <Button
                              type="button"
                              variant="outline"
                              size="xs"
                              className="h-8 shrink-0 self-start px-2.5 text-xs"
                              onClick={() => setProviderModel(p.id, r.model)}
                            >
                              Use
                            </Button>
                          )}
                        </li>
                      ))}
                    </ul>
                    {results.every((r) => !r.ok) && (
                      <p className="mt-3 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
                        None of these model IDs can be served with this key. The IDs must match
                        what your gateway exposes — check the model list on your provider
                        dashboard and add a working ID.
                      </p>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {adding && (
        <form
          className="animate-in flex flex-col gap-6 rounded-xl border border-border bg-card p-4 fade-in-0 slide-in-from-bottom-1 duration-150 sm:p-5 md:p-6"
          onSubmit={(e) => {
            e.preventDefault()
            addProvider()
          }}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <PlugsConnectedIcon className="size-5" weight="bold" aria-hidden />
            </span>
            <div className="min-w-0">
              <h3 className="text-lg font-semibold tracking-tight text-foreground">
                Add a provider
              </h3>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Connect a hosted gateway, a first-party API, or any OpenAI-compatible endpoint.
              </p>
            </div>
          </div>

          <div className="grid gap-x-5 gap-y-4 border-t border-border pt-5 md:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-2">
              <Label htmlFor="provider-kind">Provider</Label>
              <Select
                value={kind}
                onValueChange={(v) => {
                  const k = v as ProviderKind
                  setKind(k)
                  setModel(DEFAULT_MODELS[k])
                }}
              >
                <SelectTrigger id="provider-kind" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {KINDS.map((k) => (
                    <SelectItem key={k} value={k}>
                      {PROVIDER_KIND_LABELS[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex min-w-0 flex-col gap-2">
              <Label htmlFor="provider-label">
                {isCustom ? "Display name" : "Label (optional)"}
              </Label>
              <Input
                id="provider-label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder={isCustom ? "My AI Provider" : PROVIDER_KIND_LABELS[kind]}
              />
            </div>

            {isCustom && (
              <>
                <div className="flex min-w-0 flex-col gap-2">
                  <Label htmlFor="provider-slug">Provider ID</Label>
                  <Input
                    id="provider-slug"
                    required
                    value={providerId}
                    onChange={(e) => setProviderId(e.target.value)}
                    placeholder="myprovider"
                    className="font-mono"
                    aria-describedby="provider-slug-hint"
                  />
                  <p id="provider-slug-hint" className="text-[11px] text-muted-foreground">
                    Lowercase letters, numbers, hyphens, or underscores
                  </p>
                </div>
                <div className="flex min-w-0 flex-col gap-2">
                  <Label htmlFor="provider-base-url">Base URL</Label>
                  <Input
                    id="provider-base-url"
                    required
                    type="url"
                    value={baseUrl}
                    onChange={(e) => setBaseUrl(e.target.value)}
                    placeholder="https://api.myprovider.com/v1"
                    className="font-mono"
                  />
                </div>
              </>
            )}

            <div className={cn("flex min-w-0 flex-col gap-2", isCustom && "md:col-span-2")}>
              <Label htmlFor="provider-key">API key</Label>
              <Input
                id="provider-key"
                type="password"
                required={!isCustom}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={isCustom ? "API key" : "sk-..."}
                autoComplete="off"
                aria-describedby={isCustom ? "provider-key-hint" : undefined}
              />
              {isCustom && (
                <p id="provider-key-hint" className="text-[11px] text-muted-foreground">
                  Optional. Leave empty if you manage auth via headers.
                </p>
              )}
            </div>

            {!isCustom && (
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="provider-model">Model</Label>
                <Input
                  id="provider-model"
                  required
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="font-mono"
                />
              </div>
            )}
          </div>

          {isCustom && (
            <div className="flex flex-col gap-4 border-t border-border pt-5">
              {/* Models list */}
              <fieldset className="flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-background/40 p-4">
                <legend className="px-1 text-[13px] font-medium text-foreground">Models</legend>
                <p className="-mt-1 text-xs leading-relaxed text-muted-foreground">
                  At least one model ID is required. The first model becomes the active model.
                </p>
                <div className="mt-1 flex flex-col gap-2.5">
                  {models.map((m, i) => (
                    <div
                      key={i}
                      className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-center"
                    >
                      <Input
                        aria-label={`Model ${i + 1} ID`}
                        value={m.id}
                        onChange={(e) =>
                          setModels((rows) =>
                            rows.map((r, j) => (j === i ? { ...r, id: e.target.value } : r)),
                          )
                        }
                        placeholder="model-id"
                        className="font-mono"
                      />
                      <Input
                        aria-label={`Model ${i + 1} display name`}
                        value={m.label}
                        onChange={(e) =>
                          setModels((rows) =>
                            rows.map((r, j) => (j === i ? { ...r, label: e.target.value } : r)),
                          )
                        }
                        placeholder="Display Name"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove model ${i + 1}`}
                        disabled={models.length === 1}
                        onClick={() => setModels((rows) => rows.filter((_, j) => j !== i))}
                        className="justify-self-end text-muted-foreground hover:bg-pastel-red hover:text-pastel-red-foreground active:scale-95 disabled:opacity-30 sm:size-8"
                      >
                        <TrashIcon className="size-4" weight="bold" aria-hidden />
                      </Button>
                    </div>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 self-start px-3 text-xs sm:h-8"
                  onClick={() => setModels((rows) => [...rows, { id: "", label: "" }])}
                >
                  <PlusIcon className="size-4" weight="bold" aria-hidden />
                  Add model
                </Button>
              </fieldset>

              {/* Headers list */}
              <fieldset className="flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-background/40 p-4">
                <legend className="px-1 text-[13px] font-medium text-foreground">
                  Headers{" "}
                  <span className="font-normal text-muted-foreground">(optional)</span>
                </legend>
                <p className="-mt-1 text-xs leading-relaxed text-muted-foreground">
                  Sent with every request. Leave empty if the API key handles auth.
                </p>
                <div className="mt-1 flex flex-col gap-2.5">
                  {headerRows.map((h, i) => (
                    <div
                      key={i}
                      className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-center"
                    >
                      <Input
                        aria-label={`Header ${i + 1} name`}
                        value={h.name}
                        onChange={(e) =>
                          setHeaderRows((rows) =>
                            rows.map((r, j) => (j === i ? { ...r, name: e.target.value } : r)),
                          )
                        }
                        placeholder="Header-Name"
                        className="font-mono"
                      />
                      <Input
                        aria-label={`Header ${i + 1} value`}
                        value={h.value}
                        onChange={(e) =>
                          setHeaderRows((rows) =>
                            rows.map((r, j) =>
                              j === i ? { ...r, value: e.target.value } : r,
                            ),
                          )
                        }
                        placeholder="value"
                        className="font-mono"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove header ${i + 1}`}
                        onClick={() =>
                          setHeaderRows((rows) => rows.filter((_, j) => j !== i))
                        }
                        className="justify-self-end text-muted-foreground hover:bg-pastel-red hover:text-pastel-red-foreground active:scale-95 sm:size-8"
                      >
                        <TrashIcon className="size-4" weight="bold" aria-hidden />
                      </Button>
                    </div>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 self-start px-3 text-xs sm:h-8"
                  onClick={() => setHeaderRows((rows) => [...rows, { name: "", value: "" }])}
                >
                  <PlusIcon className="size-4" weight="bold" aria-hidden />
                  Add header
                </Button>
              </fieldset>
            </div>
          )}

          <div className="flex flex-col gap-2 border-t border-border pt-5 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="ghost"
              onClick={resetForm}
              className="h-10 w-full sm:h-9 sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!customValid}
              className="h-10 w-full sm:h-9 sm:w-auto"
            >
              Save provider
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}
