import { startWithCapital } from '../../lib/format.js'
import { LINE_DELAY, SkillList } from '../SkillList.jsx'

const FIRST_DELAY = 900 // ms. The highlighter draws the score first, then these lines.

// Proven skills first, then the gaps
function getSkills({ matchedSkills, missingSkills }, importance) {
  return [...matchedSkills, ...missingSkills]
    .filter((skill) => skill.importance === importance)
    .map((skill) => ({ ...skill, name: startWithCapital(skill.name) }))
}

// What the job asks for, each with its proof or a gap
export function MatchSkills({ match }) {
  const mustHave = getSkills(match, 'must_have')
  const niceToHave = getSkills(match, 'nice_to_have')
  const sections = [
    { title: 'Must-have skills', skills: mustHave, firstDelay: FIRST_DELAY },
    {
      title: 'Nice-to-have skills',
      skills: niceToHave,
      firstDelay: FIRST_DELAY + mustHave.length * LINE_DELAY,
    },
  ].filter(({ skills }) => skills.length > 0)

  return sections.map(({ title, skills, firstDelay }, index) => (
    <section key={title} className="mt-18 first:mt-0">
      <h2 className="text-section">{title}</h2>
      {index === 0 && (
        <p className="mt-2 text-pretty text-muted">
          Every highlighted line is in your resume, word for word. You decide if it is strong proof.
        </p>
      )}
      <div className="mt-5.5">
        <SkillList skills={skills} firstDelay={firstDelay} />
      </div>
    </section>
  ))
}
