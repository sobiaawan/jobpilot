import { PageIntro } from '../PageIntro.jsx'
import { StartDemo } from './StartDemo.jsx'

// In place of any page of the demo when its time is over
export function DemoEnded() {
  return (
    <>
      <PageIntro title="Your demo has ended." tabTitle="Your demo has ended">
        A demo lasts 2 hours. You can start a new one, or use JobPilot with your own resume.
      </PageIntro>
      <StartDemo buttonText="Start a new demo" />
    </>
  )
}
