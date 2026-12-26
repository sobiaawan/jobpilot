import { useDraggable, useDroppable } from '@dnd-kit/core'
import { GapLine } from '../ResumeLine.jsx'
import { JobCard } from './JobCard.jsx'

function BoardItem({ job, canDrag, hasFocus, onMove }) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: job.id, disabled: !canDrag })

  return (
    <li
      ref={setNodeRef}
      {...listeners}
      className={`border-b border-line ${canDrag ? 'cursor-grab touch-manipulation' : ''} ${isDragging ? 'rounded-md bg-pale' : ''}`}
    >
      {/* While you drag a job, an empty place shows where it came from */}
      <div className={isDragging ? 'invisible' : ''}>
        <JobCard job={job} hasFocus={hasFocus} onMove={onMove} />
      </div>
    </li>
  )
}

// One status with its jobs. You can drop a job anywhere in the column.
export function BoardColumn({ id, status, name, jobs, canDrag, focusedId, onMove }) {
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <section
      ref={setNodeRef}
      id={id}
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      className={`scroll-mt-6 lg:-m-2.5 lg:min-h-[35rem] lg:rounded-md lg:border-2 lg:border-dashed lg:p-2 ${isOver ? 'lg:border-ink lg:bg-pale' : 'lg:border-transparent'}`}
    >
      <h2 id={`${id}-title`} className="flex justify-between gap-2 column-title">
        {name} <span className="font-medium text-muted">{jobs.length}</span>
      </h2>
      {jobs.length === 0 && (
        <div className="py-4.5">
          <GapLine />
        </div>
      )}
      <ul>
        {jobs.map((job) => (
          <BoardItem
            key={job.id}
            job={job}
            canDrag={canDrag}
            hasFocus={job.id === focusedId}
            onMove={onMove}
          />
        ))}
      </ul>
    </section>
  )
}
