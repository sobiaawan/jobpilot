const THIN_LINE = '[--mark-height:30%] [--mark-top:92%]'

// A line from the resume, marked with a highlighter. Only use this for proof.
// A skill that is only listed gets a thin line, because a real example proves more.
export function ProofLine({ children, isOnlyListed = false, delay = 0 }) {
  return (
    <>
      <p className="-ml-2 font-resume text-[1.1875rem] leading-[1.6] wrap-break-word">
        <span
          className={`proof-mark motion-safe:animate-draw-line ${isOnlyListed ? THIN_LINE : ''}`}
          style={{ animationDelay: `${delay}ms` }}
        >
          {children}
        </span>
      </p>
      {isOnlyListed && <p className="mt-0.5 text-small text-muted">Only listed in skills</p>}
    </>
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
