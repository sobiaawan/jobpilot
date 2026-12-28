import { ButtonLink, ButtonRow } from '../components/Button.jsx'
import { StartDemo } from '../components/demo/StartDemo.jsx'
import { Bar } from '../components/Outline.jsx'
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

// Visitors can look around first. Someone with an account never sees "Try demo", because a demo
// would log them out.
function FirstStep() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <ButtonRow>
        <Bar width="15rem" height="3.25rem" />
      </ButtonRow>
    )
  }
  if (!user) {
    return (
      <StartDemo buttonText="Try demo">
        <p className="mt-3.5 text-small text-pretty text-muted">
          The demo needs no sign-up. It opens with a made-up resume and 12 made-up jobs.
        </p>
      </StartDemo>
    )
  }
  return (
    <ButtonRow>
      <ButtonLink to="/dashboard">
        {user.isDemo ? 'Back to the demo' : 'Go to your dashboard'}
      </ButtonLink>
      {user.isDemo && (
        <ButtonLink to="/register" kind="quiet">
          Create your account
        </ButtonLink>
      )}
    </ButtonRow>
  )
}

export function LandingPage() {
  return (
    <>
      <PageIntro
        title="Does your resume prove what the job asks for?"
        tabTitle="Check your resume against a job"
      >
        Paste a job post. For every skill it asks for, JobPilot shows the line in your resume that
        proves it, or that nothing does yet.
      </PageIntro>
      <FirstStep />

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
