import { useState } from 'react'
import { api } from '../../api/client.js'
import { useForm } from '../../hooks/useForm.js'
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges.js'
import { formatNumber, getToday } from '../../lib/format.js'
import { isPastDay } from '../../lib/formChecks.js'
import { statuses } from '../../lib/jobs.js'
import { Button } from '../Button.jsx'
import { ConfirmDialog } from '../ConfirmDialog.jsx'
import { FormField } from '../FormField.jsx'
import { Icon } from '../Icon.jsx'
import { Notice } from '../Notice.jsx'

const MAX_NOTES = 5000

const checks = {
  appliedAt: isPastDay,
  notes: (text) =>
    text.trim().length <= MAX_NOTES
      ? ''
      : `Your notes are too long. The limit is ${formatNumber(MAX_NOTES)} characters.`,
}

// The saved job as the form shows it. An empty field has the text ''.
const readValues = ({ status, appliedAt, notes }) => ({
  status,
  appliedAt: appliedAt ?? '',
  notes: notes ?? '',
})

// What you do with this job: its status, the day you applied, and your notes
export function JobTracker({ job, onSaved }) {
  const savedValues = readValues(job)
  const [values, setValues] = useState(savedValues)
  const [isDateTyped, setIsDateTyped] = useState(false)
  const [wasSaved, setWasSaved] = useState(false)

  const hasChanges = Object.keys(values).some((name) => values[name].trim() !== savedValues[name])
  const blocker = useUnsavedChanges(hasChanges)

  async function save({ status, appliedAt, notes }) {
    const change = { status, notes, today: getToday() }
    // The server fills in and clears the date by itself, but never one that the user typed
    if (isDateTyped) change.appliedAt = appliedAt || null

    const response = await api.patch(`/applications/${job.id}`, change)
    const { application } = response.data
    setValues(readValues(application))
    setIsDateTyped(false)
    setWasSaved(true)
    onSaved(application)
  }

  const { formProps, fieldErrors, errorMessage, isSending } = useForm({ checks, onSubmit: save })

  const getFieldProps = (name) => ({
    name,
    value: values[name],
    error: fieldErrors[name],
    isLocked: isSending,
    onChange: (event) => setValues({ ...values, [name]: event.target.value }),
  })
  const dateProps = getFieldProps('appliedAt')

  return (
    <>
      <form {...formProps} className="mt-5.5 space-y-5.5">
        <FormField as="select" label="Status" {...getFieldProps('status')}>
          {statuses.map(({ value, name }) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </FormField>
        <FormField
          type="date"
          label="Applied on"
          hint={!job.appliedAt && 'Filled in when the job leaves "Saved".'}
          max={getToday()}
          {...dateProps}
          onChange={(event) => {
            setIsDateTyped(true)
            dateProps.onChange(event)
          }}
        />
        <FormField
          as="textarea"
          label="Notes"
          className="h-42 resize-y py-3"
          {...getFieldProps('notes')}
        />
        {errorMessage && <Notice message={errorMessage} />}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <Button type="submit" disabled={isSending}>
            {isSending ? 'Saving...' : 'Save'}
          </Button>
          <p role="status" className="flex items-center gap-2 text-small font-semibold">
            {wasSaved && !hasChanges && !isSending && (
              <>
                <Icon name="check" className="size-5" />
                Saved
              </>
            )}
          </p>
        </div>
      </form>

      {blocker.state === 'blocked' && (
        <ConfirmDialog
          title="Leave without saving?"
          yes="Leave without saving"
          no="Keep editing"
          onYes={blocker.proceed}
          onNo={blocker.reset}
        >
          <p>You changed this job, but the changes aren&apos;t saved yet.</p>
        </ConfirmDialog>
      )}
    </>
  )
}
