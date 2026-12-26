"use client"

import { useRef, useState } from "react"
import {
  UploadSimpleIcon,
  TrashIcon,
  ImageSquareIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useStudioSettings } from "@/hooks/use-studio-settings"

const MAX_SIZE_BYTES = 1.5 * 1024 * 1024 // keep localStorage safe

export function ReferenceImagesSection() {
  const { settings, update } = useStudioSettings()
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)

  async function onFiles(files: FileList | null) {
    if (!files?.length) return
    setError(null)
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue
      if (file.size > MAX_SIZE_BYTES) {
        setError(`"${file.name}" is larger than 1.5 MB. Use a smaller image in browser-storage mode.`)
        continue
      }
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result as string)
        reader.onerror = () => reject(new Error("read failed"))
        reader.readAsDataURL(file)
      })
      try {
        update((s) => ({
          ...s,
          referenceImages: [
            ...s.referenceImages,
            { id: crypto.randomUUID(), name: file.name, dataUrl, createdAt: Date.now() },
          ],
        }))
      } catch {
        setError("Browser storage is full. Remove some images or connect a database for real storage.")
      }
    }
    if (inputRef.current) inputRef.current.value = ""
  }

  function removeImage(id: string) {
    update((s) => ({ ...s, referenceImages: s.referenceImages.filter((r) => r.id !== id) }))
  }

  return (
    <section
      id="references"
      aria-labelledby="reference-heading"
      className="flex scroll-mt-20 flex-col gap-5 sm:gap-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <h2
            id="reference-heading"
            className="text-lg font-semibold tracking-tight text-foreground sm:text-xl"
          >
            Character references
          </h2>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Attached to every Image Generator request to keep characters consistent across scenes.
          </p>
        </div>
        <div className="flex w-full items-center gap-3 sm:w-auto">
          <Button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="h-10 w-full shrink-0 sm:h-9 sm:w-auto"
          >
            <UploadSimpleIcon className="size-4" weight="bold" aria-hidden />
            Upload images
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) => onFiles(e.target.files)}
            aria-label="Upload reference images"
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-pastel-red-foreground/20 bg-pastel-red px-4 py-3.5 text-sm text-pastel-red-foreground"
        >
          <WarningCircleIcon className="mt-0.5 size-4 shrink-0" weight="fill" aria-hidden />
          <p className="leading-relaxed">{error}</p>
        </div>
      )}

      {settings.referenceImages.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-card/50 px-6 py-10 text-center sm:py-12">
          <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ImageSquareIcon className="size-5" weight="bold" aria-hidden />
          </span>
          <h3 className="mt-4 text-base font-semibold tracking-tight text-foreground">
            No reference stills yet
          </h3>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
            Upload 9:16 character stills to lock identity across every scene. Images stay in this
            browser and must be 1.5 MB or smaller.
          </p>
          <Button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-5 h-10 w-full sm:w-auto"
          >
            <UploadSimpleIcon className="size-4" weight="bold" aria-hidden />
            Upload images
          </Button>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {settings.referenceImages.map((img) => (
            <li
              key={img.id}
              className="group overflow-hidden rounded-xl border border-border bg-card"
            >
              <div className="relative aspect-[9/16] overflow-hidden bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.dataUrl} alt={img.name} className="size-full object-cover" />
                <Badge
                  variant="secondary"
                  className="pointer-events-none absolute top-2 left-2 border-foreground/10 bg-background/70 font-mono text-[10px] text-foreground/80 backdrop-blur-md"
                >
                  9:16
                </Badge>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeImage(img.id)}
                  aria-label={`Remove ${img.name}`}
                  className="absolute top-2 right-2 size-10 border border-foreground/10 bg-background/80 text-foreground backdrop-blur-md hover:border-pastel-red-foreground/30 hover:bg-pastel-red hover:text-pastel-red-foreground active:scale-95 sm:size-9"
                >
                  <TrashIcon className="size-4" weight="bold" aria-hidden />
                </Button>
              </div>
              <div className="px-3 py-2.5">
                <span
                  className="block truncate text-xs text-muted-foreground"
                  title={img.name}
                >
                  {img.name}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
