import { Dots } from './ResumeLine.jsx'

// Hand-drawn shapes, so the strokes look like a real highlighter
const shapes = [
  'M0.3 3.2 C 24 1.2 61 2.6 99.4 1.4 L 99.8 17.2 C 72 19 33 17.4 0.6 18.8 Z',
  'M0.5 2.4 C 30 3.4 64 1.4 99.6 2.6 L 99.2 18.4 C 66 17 28 19 0.4 17.4 Z',
  'M1 3 C 30 1.6 64 2.8 98.6 1.8 L 99 17.6 C 66 18.8 28 17.2 1.6 18.4 Z',
  'M0.8 1.8 C 30 3 64 1.6 99 3 L 98.6 18.6 C 66 17.2 28 18.8 1.2 17.6 Z',
]

// A highlighter stroke for the points you have, and dots for the points you miss.
// With a "delay" in ms, the highlighter draws the stroke.
export function PointsBar({ points, maxPoints = 100, shape = 1, delay, className }) {
  const isDrawn = delay !== undefined

  return (
    <div aria-hidden="true" className={`flex items-center ${className}`}>
      {points > 0 && (
        <svg
          viewBox="0 0 100 20"
          preserveAspectRatio="none"
          className={`h-full shrink-0 fill-proof ${isDrawn ? 'motion-safe:animate-draw-stroke' : ''}`}
          style={{
            width: `${(points / maxPoints) * 100}%`,
            animationDelay: isDrawn ? `${delay}ms` : undefined,
          }}
        >
          <path d={shapes[shape]} />
        </svg>
      )}
      {points < maxPoints && <Dots />}
    </div>
  )
}
