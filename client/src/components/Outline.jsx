// Pale shapes that show what is coming while a page loads

export function Bar({ width = '100%', height = '1.125rem' }) {
  return (
    <span
      className="block max-w-full rounded-sm bg-pale motion-safe:animate-breathe"
      style={{ width, height }}
    />
  )
}

export function OutlineRow({ left, right }) {
  return (
    <div className="split gap-y-2.5 border-b border-line py-5.5">
      <Bar width={left} />
      <Bar width={right} />
    </div>
  )
}

function SimplePage() {
  return (
    <div aria-hidden="true" className="space-y-4">
      <Bar width="34rem" height="3.5rem" />
      <Bar width="42rem" height="1.5rem" />
      <div className="pt-12">
        <OutlineRow left="8rem" right="26rem" />
        <OutlineRow left="6rem" right="32rem" />
        <OutlineRow left="9rem" right="22rem" />
      </div>
    </div>
  )
}

// The outline of a whole page. The shapes are only for the eyes, screen readers hear the text.
export function PageOutline({ children = <SimplePage /> }) {
  return (
    <div role="status">
      <h1 className="sr-only">Loading...</h1>
      {children}
    </div>
  )
}
