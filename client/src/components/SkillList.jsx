import { GapLine, ProofLine } from './ResumeLine.jsx'

export const LINE_DELAY = 120 // ms between two highlighter lines

// One row for each skill: what the job asks for, and the line in the resume that proves it.
// On a phone, the skill is above its line.
export function SkillList({ skills, firstDelay = 300 }) {
  return (
    <>
      <div className="split pb-3 text-small font-bold max-md:hidden">
        <p>The job asks for</p>
        <p>Your resume says</p>
      </div>
      <dl className="divide-y divide-line border-t-2 border-ink">
        {skills.map(({ name, resumeLine, isOnlyListed }, index) => (
          <div key={name} className="split py-4">
            <dt className="font-semibold wrap-break-word md:pr-6">{name}</dt>
            <dd className="min-w-0">
              {resumeLine ? (
                <ProofLine isOnlyListed={isOnlyListed} delay={firstDelay + index * LINE_DELAY}>
                  {resumeLine}
                </ProofLine>
              ) : (
                <GapLine />
              )}
            </dd>
          </div>
        ))}
      </dl>
    </>
  )
}
