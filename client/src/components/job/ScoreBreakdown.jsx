import { PointsBar } from '../PointsBar.jsx'

const STROKE_DELAY = 250 // ms

// One bar for all 100 points. Each part is as wide as the points it can give.
export function ScoreBreakdown({ parts }) {
  const columns = parts.map(({ maxPoints }) => `minmax(0, ${maxPoints}fr)`).join(' ')

  return (
    <section aria-labelledby="score-parts" className="mt-13">
      <h2 id="score-parts" className="sr-only">
        How the score adds up
      </h2>
      <ul
        className="grid grid-cols-1 gap-x-3 gap-y-7 lg:grid-cols-(--score-parts)"
        style={{ '--score-parts': columns }}
      >
        {parts.map(({ name, points, maxPoints, reason }, index) => (
          <li key={name}>
            <PointsBar
              points={points}
              maxPoints={maxPoints}
              shape={index}
              delay={index * STROKE_DELAY}
              className="h-8.5"
            />
            <p className="mt-3 leading-snug">
              <strong className="font-bold">{name}</strong>{' '}
              <span className="whitespace-nowrap">
                {points} of {maxPoints}
              </span>
            </p>
            <p className="mt-0.5 text-small text-balance wrap-break-word text-muted">{reason}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
