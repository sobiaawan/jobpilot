// The text of a resume, as JobPilot reads it
export function ResumeText({ text }) {
  return (
    <section>
      <h2 className="column-title">What JobPilot reads</h2>
      <div
        tabIndex={0}
        role="region"
        aria-label="Text of your resume"
        className="max-h-[34rem] overflow-y-auto border-b border-line py-5 pr-4 font-resume text-small leading-[1.7] wrap-break-word whitespace-pre-wrap"
      >
        {text}
      </div>
    </section>
  )
}
