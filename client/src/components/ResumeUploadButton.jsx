import { useRef } from 'react'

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
      <button
        type="button"
        disabled={isUploading}
        onClick={() => fileInput.current.click()}
        className="cursor-pointer rounded-lg bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isUploading ? 'Uploading...' : label}
      </button>
    </>
  )
}
