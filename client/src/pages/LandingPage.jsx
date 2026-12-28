import { ButtonLink } from '../components/Button.jsx'
import { PageIntro } from '../components/PageIntro.jsx'
import { ServerStatus } from '../components/ServerStatus.jsx'
import { SkillList } from '../components/SkillList.jsx'
import { useAuth } from '../context/AuthContext.js'

const exampleSkills = [
  { name: 'React', resumeLine: 'Built a React dashboard used by 200 students' },
  {
    name: 'REST APIs',
    resumeLine: 'Wrote a REST API in Node.js with 12 routes for courses and grades',
  },
  {
    name: 'Responsive design',
    resumeLine: 'Rebuilt the course list as a responsive page for phones and tablets',
  },
  { name: 'Docker' },
]

const facts = [
  {
    title: 'Proof for every skill',
    text: "Each highlighted line is in your resume, word for word. If JobPilot can't find one, the skill doesn't count.",
  },
  {
    title: 'A score you can check',
    text: '100 points with fixed rules: 50 for must-have skills, 30 for experience, 10 for nice-to-have skills and 10 for education.',
  },
  {
    title: 'Tips for this one job',
    text: "3 to 5 changes to your resume for the job you pasted. JobPilot never tells you to claim a skill you don't have.",
  },
  {
    title: 'Less personal data for the AI',
    text: 'JobPilot removes your name, email, phone number and links before an AI, Google Gemini or Groq, compares your resume with the job.',
  },
]

export function LandingPage() {
  const { user } = useAuth()

  return (
    <>
      <PageIntro
        title="Does your resume prove what the job asks for?"
        tabTitle="Check your resume against a job"
      >
        Paste a job post. For every skill it asks for, JobPilot shows the line in your resume that
        proves it, or that nothing does yet.
      </PageIntro>
      <div className="mt-8">
        {user ? (
          <ButtonLink to="/dashboard">Go to your dashboard</ButtonLink>
        ) : (
          <ButtonLink to="/register">Create your account</ButtonLink>
        )}
      </div>

      <section aria-labelledby="example" className="mt-16">
        <h2 id="example" className="mb-6 text-section">
          An example
        </h2>
        <SkillList skills={exampleSkills} />
      </section>

      <section aria-labelledby="facts" className="mt-20">
        <h2 id="facts" className="mb-6 text-section">
          What you get for each job
        </h2>
        <dl className="divide-y divide-line border-t-2 border-ink">
          {facts.map(({ title, text }) => (
            <div key={title} className="split py-5.5">
              <dt className="font-semibold md:pr-6">{title}</dt>
              <dd className="max-w-[38em] text-pretty">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <footer className="mt-20 border-t border-line pt-6">
        <ServerStatus />
      </footer>
    </>
  )
}
