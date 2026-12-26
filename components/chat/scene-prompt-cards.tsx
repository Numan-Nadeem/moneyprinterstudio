"use client"

import { useState } from "react"
import { CheckIcon, CopyIcon } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { splitIntoScenes } from "@/lib/pipeline/scene-utils"

export function ScenePromptCard({ label, body }: { label: string; body: string }) {
  const [copied, setCopied] = useState(false)

  return (
    <article className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-border px-3.5 py-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
          <span className="truncate font-mono text-[11px] font-medium text-foreground/85 sm:text-xs">
            {label}
          </span>
        </div>
        <Button
          type="button"
          variant={copied ? "secondary" : "ghost"}
          size="xs"
          aria-label={copied ? `Copied ${label}` : `Copy ${label}`}
          onClick={async () => {
            await navigator.clipboard.writeText(body)
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
          }}
          className={
            copied
              ? "border-pastel-green-foreground/20 bg-pastel-green text-pastel-green-foreground hover:bg-pastel-green hover:text-pastel-green-foreground"
              : undefined
          }
        >
          {copied ? (
            <>
              <CheckIcon className="size-3" weight="bold" aria-hidden />
              Copied
            </>
          ) : (
            <>
              <CopyIcon className="size-3" weight="bold" aria-hidden />
              Copy
            </>
          )}
        </Button>
      </div>
      <pre className="overflow-x-auto bg-background/60 px-3.5 py-3.5 font-mono text-xs leading-relaxed break-words whitespace-pre-wrap text-foreground/90 sm:px-4 sm:py-4">
        {body}
      </pre>
    </article>
  )
}

/**
 * Renders a multi-scene text response as one copy-ready card per scene,
 * matching the pipeline output. Used by prompt-extractor agent chats so each
 * scene's prompt can be copied individually.
 */
export function ScenePromptCards({ text }: { text: string }) {
  const scenes = splitIntoScenes(text)
  return (
    <div className="flex flex-col gap-3">
      {scenes.map((scene, i) => (
        <ScenePromptCard key={i} label={scene.label} body={scene.body} />
      ))}
    </div>
  )
}
