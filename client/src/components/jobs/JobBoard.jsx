import {
  DndContext,
  DragOverlay,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMediaQuery } from '../../hooks/useMediaQuery.js'
import { statuses } from '../../lib/jobs.js'
import { BoardColumn } from './BoardColumn.jsx'
import { JobCard } from './JobCard.jsx'

// Dragging needs the columns next to each other. On a phone they are below each other, and
// scrolling must never move a job by mistake.
const HAS_COLUMNS = '(min-width: 64rem)'
const LESS_MOTION = '(prefers-reduced-motion: reduce)'

// A click is not a drag. On a touch screen, you hold a job for a moment before it moves.
const mouseOptions = { activationConstraint: { distance: 8 } }
const touchOptions = { activationConstraint: { delay: 250, tolerance: 8 } }

// Screen readers use the Move menu, so dnd-kit doesn't need to explain dragging to them
const silent = () => undefined
const accessibility = {
  screenReaderInstructions: { draggable: '' },
  announcements: { onDragStart: silent, onDragOver: silent, onDragEnd: silent, onDragCancel: silent },
}

const groupByStatus = (jobs) =>
  statuses.map(({ value, name }) => ({
    id: value.toLowerCase(),
    status: value,
    name,
    jobs: jobs.filter((job) => job.status === value),
  }))

// On a phone: how many jobs each status has. A tap jumps to them.
function StatusLinks({ groups }) {
  return (
    <nav aria-label="Jump to a status" className="mt-8 flex justify-between lg:hidden">
      {groups.map(({ id, name, jobs }) => (
        <Link key={id} to={`#${id}`} className="flex min-h-13 min-w-11 flex-col items-center">
          <span className="text-[1.625rem] leading-[1.1] font-bold tracking-[-0.03em]">
            {jobs.length}
          </span>
          <span className="text-small text-muted">{name}</span>
        </Link>
      ))}
    </nav>
  )
}

export function JobBoard({ jobs, onMove }) {
  const canDrag = useMediaQuery(HAS_COLUMNS)
  const hasLessMotion = useMediaQuery(LESS_MOTION)
  const sensors = useSensors(
    useSensor(MouseSensor, mouseOptions),
    useSensor(TouchSensor, touchOptions),
  )
  const [draggedId, setDraggedId] = useState(null)
  const [focusedId, setFocusedId] = useState(null)

  const findJob = (id) => jobs.find((job) => job.id === id)
  const draggedJob = findJob(draggedId)
  const groups = groupByStatus(jobs)

  function handleDragStart({ active }) {
    setFocusedId(null)
    setDraggedId(active.id)
  }

  function handleDragEnd({ active, over }) {
    setDraggedId(null)
    if (over) onMove(findJob(active.id), over.id)
  }

  // The job moves to another column, and the keyboard goes with it
  function handleMenu(job, status) {
    setFocusedId(job.id)
    onMove(job, status)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      accessibility={accessibility}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setDraggedId(null)}
    >
      <StatusLinks groups={groups} />
      <div
        className={`mt-9 grid grid-cols-1 gap-x-7 gap-y-10 lg:mt-13 lg:grid-cols-5 ${draggedJob ? 'cursor-grabbing **:cursor-grabbing' : ''}`}
      >
        {groups.map((group) => (
          <BoardColumn
            key={group.id}
            {...group}
            canDrag={canDrag}
            focusedId={focusedId}
            onMove={handleMenu}
          />
        ))}
      </div>
      {/* The lifted job. The mouse has to "see" the column below it. */}
      <DragOverlay
        dropAnimation={hasLessMotion ? null : undefined}
        className="pointer-events-none"
      >
        {draggedJob && (
          <div inert className="-rotate-2 rounded-md border-2 border-ink bg-white px-3.5">
            <JobCard job={draggedJob} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
