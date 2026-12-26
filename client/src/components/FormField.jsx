import { useId } from 'react'
import { Icon } from './Icon.jsx'

function getFieldStyle({ isLocked, error }) {
  if (isLocked) return 'border border-line bg-locked text-muted'
  return error ? 'border-2 border-error' : 'border border-field'
}

// A label with an input, a textarea or a select. Below it: a hint, or what is wrong.
export function FormField({
  as: Field = 'input',
  label,
  hint,
  error,
  counter,
  isLocked = false,
  className = '',
  ...fieldProps
}) {
  const id = useId()
  const message = error || hint
  const isSelect = Field === 'select'
  const lock = isSelect ? { disabled: isLocked } : { readOnly: isLocked }

  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-semibold">
        {label}
      </label>
      <div className="relative">
        <Field
          id={id}
          {...lock}
          aria-invalid={Boolean(error)}
          aria-describedby={message ? `${id}-message` : undefined}
          className={`block min-h-13 w-full rounded-md px-4 focus-visible:outline-offset-1 ${isSelect ? 'appearance-none pr-11' : ''} ${getFieldStyle({ isLocked, error })} ${className}`}
          {...fieldProps}
        />
        {isSelect && (
          <Icon
            name="down"
            className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2"
          />
        )}
      </div>
      <div className="mt-2 flex flex-wrap justify-between gap-x-6 gap-y-1 text-small text-muted empty:hidden">
        {error ? (
          <p id={`${id}-message`} className="flex gap-2 font-semibold text-error">
            <Icon name="alert" className="size-5.5" />
            {error}
          </p>
        ) : (
          hint && <p id={`${id}-message`}>{hint}</p>
        )}
        {counter && <p>{counter}</p>}
      </div>
    </div>
  )
}
