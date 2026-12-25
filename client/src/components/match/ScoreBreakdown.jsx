import { Dots } from '../ResumeLine.jsx'

// Hand-drawn shapes, so the strokes look like a real highlighter
const strokes = [
  'M0.3 3.2 C 24 1.2 61 2.6 99.4 1.4 L 99.8 17.2 C 72 19 33 17.4 0.6 18.8 Z',
  'M0.5 2.4 C 30 3.4 64 1.4 99.6 2.6 L 99.2 18.4 C 66 17 28 19 0.4 17.4 Z',
  'M1 3 C 30 1.6 64 2.8 98.6 1.8 L 99 17.6 C 66 18.8 28 17.2 1.6 18.4 Z',
  'M0.8 1.8 C 30 3 64 1.6 99 3 L 98.6 18.6 C 66 17.2 28 18.8 1.2 17.6 Z',
]
const STROKE_DELAY = 250 // ms

// A highlighter stroke for the points you have, and dots for the points you miss
function PointsBar({ points, maxPoints, index }) {
  return (
    <div aria-hidden="true" className="flex h-8.5 items-center">
      {points > 0 && (
        <svg
          viewBox="0 0 100 20"
          preserveAspectRatio="none"
          className="h-full shrink-0 fill-proof motion-safe:animate-draw-stroke"
          style={{
            width: `${(points / maxPoints) * 100}%`,
            animationDelay: `${index * STROKE_DELAY}ms`,
          }}
        >
          <path d={strokes[index]} />
        </svg>
      )}
      {points < maxPoints && <Dots />}
    </div>
  )
}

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
            <PointsBar points={points} maxPoints={maxPoints} index={index} />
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
