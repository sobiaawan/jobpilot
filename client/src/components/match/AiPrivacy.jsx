const privacyLinks = [
  { company: 'Google', url: 'https://ai.google.dev/gemini-api/terms' },
  { company: 'Groq', url: 'https://console.groq.com/docs/your-data' },
]

// What the two AIs get to see, and what they do with it. The Match page has it in two places and
// shows one of them: above the button on phones, and next to the form on a laptop.
export function AiPrivacy({ className }) {
  return (
    <div className={`border-t border-line pt-5 ${className}`}>
      <p className="text-small text-pretty text-muted">
        JobPilot removes your name, email, phone number and links. Then it sends your resume and this
        job post to an AI, Google Gemini. If Gemini can't answer, it sends them to a second AI, Groq.
      </p>
      <div className="mt-2">
        {privacyLinks.map(({ company, url }) => (
          <a
            key={company}
            href={url}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-11 items-center text-small text-link"
          >
            What {company} does with this text
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ))}
      </div>
    </div>
  )
}
