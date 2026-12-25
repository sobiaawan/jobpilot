// A line from the resume, marked with a highlighter. Only use this for proof.
export function ProofLine({ children, delay = 0 }) {
  return (
    <p className="-ml-2 font-resume text-[1.1875rem] leading-[1.6] wrap-break-word">
      <span
        className="proof-mark motion-safe:animate-draw-line"
        style={{ animationDelay: `${delay}ms` }}
      >
        {children}
      </span>
    </p>
  )
}

export const Dots = () => <span className="flex-1 border-b-4 border-dotted border-gap" />

// The place where a proof line is missing
export function GapLine() {
  return (
    <p className="flex items-center gap-4 font-resume text-[1.1875rem] leading-[1.6] text-gap-text">
      <Dots />
      nothing yet
      <Dots />
    </p>
  )
}
