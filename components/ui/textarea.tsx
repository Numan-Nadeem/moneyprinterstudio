import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-lg border border-input bg-background/60 px-3 py-2 text-base transition-[color,border-color,box-shadow] duration-150 ease-ui outline-none enabled:hover:border-foreground/15 placeholder:text-muted-foreground/60 focus-visible:border-ring/70 focus-visible:ring-2 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 sm:text-[13px]",
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
