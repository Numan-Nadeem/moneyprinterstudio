export function PagePlaceholder({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div>
        <p className="text-[11px] font-medium text-muted-foreground">{eyebrow}</p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
        <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      <div className="mt-8 rounded-xl border border-dashed border-border bg-card/50 p-10 text-center">
        <p className="text-sm text-muted-foreground">Coming in a later phase.</p>
      </div>
    </div>
  )
}
