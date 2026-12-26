"use client"

import { useState } from "react"
import Link from "next/link"
import JSZip from "jszip"
import {
  ArrowUpRightIcon,
  DownloadSimpleIcon,
  FileArchiveIcon,
  FlowArrowIcon,
  FrameCornersIcon,
  ImageSquareIcon,
  ImagesIcon,
  SpinnerIcon,
  TrashIcon,
} from "@phosphor-icons/react"
import { PageHeader, PageShell } from "@/components/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useImageLibrary } from "@/hooks/use-image-library"
import type { GeneratedImage } from "@/lib/store/image-db"

function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement("a")
  a.href = dataUrl
  a.download = filename
  a.click()
}

function imageFilename(image: GeneratedImage): string {
  if (image.sceneIndex != null) return `scene-${String(image.sceneIndex).padStart(2, "0")}.png`
  return `image-${new Date(image.createdAt).toISOString().slice(0, 19).replaceAll(":", "-")}.png`
}

function sceneLabel(sceneIndex: number | null | undefined) {
  return sceneIndex != null ? `Scene ${String(sceneIndex).padStart(2, "0")}` : "Single shot"
}

export function GalleryGrid() {
  const { images, remove, isLoading } = useImageLibrary()
  const [selected, setSelected] = useState<GeneratedImage | null>(null)
  const [zipping, setZipping] = useState(false)

  async function downloadAll() {
    setZipping(true)
    try {
      const zip = new JSZip()
      const used = new Set<string>()
      for (const image of images) {
        let name = imageFilename(image)
        while (used.has(name)) name = name.replace(/\.png$/, "-1.png")
        used.add(name)
        zip.file(name, image.dataUrl.split(",")[1] ?? "", { base64: true })
      }
      const blob = await zip.generateAsync({ type: "blob" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = "moneyprinter-gallery.zip"
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setZipping(false)
    }
  }

  return (
    <PageShell>
      <PageHeader
        title="Gallery"
        description="Every frame the studio renders, filed automatically. Open any image to read its prompt, download the original, or pack the whole roll into a zip."
        actions={
          !isLoading && images.length > 0 ? (
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
              <Badge
                variant="secondary"
                className="hidden px-2.5 py-1.5 text-xs tabular-nums sm:inline-flex"
              >
                {images.length} {images.length === 1 ? "frame" : "frames"}
              </Badge>
              <Button
                onClick={downloadAll}
                disabled={zipping}
                aria-busy={zipping || undefined}
                className="h-10 w-full sm:w-auto"
              >
                {zipping ? (
                  <SpinnerIcon className="size-4 animate-spin" aria-hidden />
                ) : (
                  <FileArchiveIcon className="size-4" aria-hidden />
                )}
                Download all ({images.length})
              </Button>
            </div>
          ) : undefined
        }
      />

      {isLoading ? (
        <div role="status" aria-live="polite" className="flex flex-col gap-4">
          <p className="inline-flex items-center gap-2 self-start text-xs text-muted-foreground">
            <SpinnerIcon className="size-3.5 animate-spin text-primary" aria-hidden />
            Loading gallery…
          </p>
          <div
            aria-hidden
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5"
          >
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-border bg-card">
                <span className="block aspect-[9/16] animate-pulse bg-secondary" />
                <span className="flex flex-col gap-1.5 p-2.5">
                  <span className="block h-2 w-10 rounded bg-foreground/10" />
                  <span className="block h-2.5 w-2/3 rounded bg-foreground/[0.07]" />
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : images.length === 0 ? (
        <section
          aria-labelledby="gallery-empty-title"
          className="flex flex-col items-center rounded-xl border border-dashed border-border bg-card/50 px-6 py-12 text-center sm:py-16"
        >
          <span className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ImagesIcon className="size-[18px]" aria-hidden />
          </span>
          <h2
            id="gallery-empty-title"
            className="mt-4 text-base font-semibold tracking-tight text-foreground sm:text-lg"
          >
            No frames generated yet
          </h2>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
            Render a single shot in the Image Generator, or let the Pipeline storyboard, generate,
            and file every scene for you. Anything you create lands here automatically.
          </p>
          <div className="mt-6 flex w-full max-w-xs flex-col gap-2 sm:max-w-none sm:flex-row sm:items-center sm:justify-center">
            <Button asChild className="h-10 w-full sm:w-auto">
              <Link href="/agents/image-generator">
                <ImageSquareIcon className="size-4" aria-hidden />
                Open Image Generator
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-10 w-full sm:w-auto">
              <Link href="/pipeline">
                <FlowArrowIcon className="size-4" aria-hidden />
                Run the pipeline
              </Link>
            </Button>
          </div>
        </section>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200 motion-safe:ease-ui">
          {images.map((image) => (
            <li key={image.id}>
              <button
                type="button"
                onClick={() => setSelected(image)}
                aria-label={`Open ${image.sceneTitle ?? "image"} details`}
                className="group relative block w-full overflow-hidden rounded-xl border border-border bg-card text-left transition-[border-color,scale] duration-150 ease-ui hover:border-foreground/20 focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none active:scale-[0.99]"
              >
                <span className="relative block aspect-[9/16] overflow-hidden bg-secondary">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.dataUrl}
                    alt={image.sceneTitle ?? image.prompt.slice(0, 80)}
                    className="absolute inset-0 size-full object-cover transition-transform duration-300 ease-ui group-hover:scale-[1.03]"
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent"
                  />

                  <span
                    aria-hidden
                    className="pointer-events-none absolute top-2 right-2 inline-flex items-center gap-1 rounded-md border border-border bg-background/85 px-1.5 py-1 text-[10px] font-medium text-muted-foreground opacity-0 transition-opacity duration-150 ease-ui group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    <FrameCornersIcon className="size-3" aria-hidden />
                    View
                  </span>

                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-2.5">
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="font-mono text-[10px] tracking-wide text-primary/90 uppercase">
                        {sceneLabel(image.sceneIndex)}
                      </span>
                      <span className="truncate text-xs font-medium text-foreground">
                        {image.sceneTitle ?? image.prompt.slice(0, 40)}
                      </span>
                    </span>
                    <ArrowUpRightIcon
                      className="size-3.5 shrink-0 text-foreground/70 transition-colors duration-150 ease-ui group-hover:text-primary"
                      weight="bold"
                      aria-hidden
                    />
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[90svh] gap-0 overflow-y-auto p-5 sm:max-w-3xl sm:p-6">
          {selected && (
            <>
              <DialogHeader className="gap-2 pr-8 text-left">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge
                    variant="outline"
                    className="border-primary/20 bg-primary/10 font-mono tracking-wide text-primary uppercase"
                  >
                    {sceneLabel(selected.sceneIndex)}
                  </Badge>
                  <Badge variant="secondary">9:16 · PNG</Badge>
                </div>
                <DialogTitle className="text-lg leading-snug font-semibold tracking-tight text-balance">
                  {selected.sceneTitle ?? "Generated image"}
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  {selected.model} · {new Date(selected.createdAt).toLocaleString()}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-[220px_minmax(0,1fr)] sm:gap-6">
                <div className="mx-auto w-full max-w-56 overflow-hidden rounded-xl border border-border bg-secondary sm:mx-0 sm:max-w-none">
                  <div className="relative aspect-[9/16] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selected.dataUrl}
                      alt={selected.sceneTitle ?? "Generated image"}
                      className="absolute inset-0 size-full object-cover"
                    />
                  </div>
                </div>

                <div className="flex min-w-0 flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <p className="text-xs font-medium text-muted-foreground">Prompt</p>
                    <div className="max-h-56 overflow-y-auto rounded-lg border border-border bg-background/60 p-3 font-mono text-xs leading-relaxed break-words whitespace-pre-wrap text-foreground/90">
                      {selected.prompt}
                    </div>
                  </div>

                  <div className="mt-auto flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:items-center">
                    <Button
                      variant="outline"
                      onClick={async () => {
                        await remove(selected.id)
                        setSelected(null)
                      }}
                      className="h-10 w-full border-destructive/25 text-destructive hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive sm:mr-auto sm:w-auto"
                    >
                      <TrashIcon className="size-4" aria-hidden />
                      Delete
                    </Button>
                    <Button
                      onClick={() => downloadDataUrl(selected.dataUrl, imageFilename(selected))}
                      className="h-10 w-full sm:w-auto"
                    >
                      <DownloadSimpleIcon className="size-4" aria-hidden />
                      Download
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </PageShell>
  )
}
