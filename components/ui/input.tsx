import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 rounded-lg border border-input bg-background/60 px-3 py-1 text-base transition-[color,border-color,box-shadow] duration-150 ease-ui outline-none selection:bg-primary selection:text-primary-foreground enabled:hover:border-foreground/15 file:inline-flex file:h-7 file:cursor-pointer file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground/60 disabled:cursor-not-allowed disabled:opacity-50 sm:text-[13px]",
        "focus-visible:border-ring/70 focus-visible:ring-2 focus-visible:ring-ring/20",
        "aria-invalid:border-destructive aria-invalid:ring-destructive/20",
        className,
      )}
      {...props}
    />
  )
}

export { Input }
