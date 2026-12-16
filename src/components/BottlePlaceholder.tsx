function initialOf(name: string): string {
  return name.trim().charAt(0).toUpperCase() || '·'
}

/** Text-only stand-in for a bottle photo: the perfume's initial on a soft tile. */
export function BottlePlaceholder({
  name,
  size,
  className = '',
}: {
  name: string
  size?: number
  className?: string
}) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center rounded-lg border border-brand-teal/20 bg-brand-teal/10 text-brand-subtitle/70 font-light select-none ${className}`}
      style={size ? { width: size, height: size, fontSize: Math.round(size * 0.45) } : undefined}
    >
      {initialOf(name)}
    </div>
  )
}
