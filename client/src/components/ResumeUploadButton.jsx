import { useRef } from 'react'
import { Button } from './Button.jsx'

// A button that opens the file picker and passes on the chosen file
export function ResumeUploadButton({ label, isUploading, onFileChosen }) {
  const fileInput = useRef(null)

  function handleChange(event) {
    const file = event.target.files[0]
    event.target.value = '' // lets the user pick the same file again
    if (file) onFileChosen(file)
  }

  return (
    <>
      <input
        ref={fileInput}
        type="file"
        accept=".pdf,application/pdf"
        aria-label="Resume PDF"
        onChange={handleChange}
        className="hidden"
      />
      <Button disabled={isUploading} onClick={() => fileInput.current.click()}>
        {isUploading ? 'Uploading...' : label}
      </Button>
    </>
  )
}
