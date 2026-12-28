import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { runnerImport } from 'vite'

// Vite turns the JSX of a component into code that Node can run. This needs no server and saves
// nothing, so it never disturbs "npm run dev".
async function render(file, name, props) {
  const path = fileURLToPath(new URL(`../src/components/${file}`, import.meta.url))
  const { module } = await runnerImport(path)
  return renderToStaticMarkup(
    createElement(MemoryRouter, null, createElement(module[name], props)),
  )
}

// The class that hides something at this size
const HIDDEN_ON = { phone: 'max-md:hidden', laptop: 'md:hidden' }
const TAGS_WITHOUT_END = new Set(['input', 'br', 'hr', 'img'])

// What people can read at this size, from top to bottom, with the address of each link
function readPage(html, size) {
  const openTags = [] // for each one: does it hide what is inside?
  let text = ''
  for (const [part, slash, tag, attributes] of html.matchAll(/<(\/?)(\w+)([^>]*)>|[^<]+/g)) {
    if (slash) {
      openTags.pop()
    } else if (tag) {
      const classes = attributes.match(/class="([^"]*)"/)?.[1].split(' ') ?? []
      const isHidden = classes.includes(HIDDEN_ON[size])
      const address = attributes.match(/href="([^"]*)"/)?.[1]
      if (!TAGS_WITHOUT_END.has(tag)) openTags.push(isHidden)
      if (address && !openTags.includes(true)) text += `${address} `
    } else if (!openTags.includes(true)) {
      text += `${part} `
    }
  }
  return text
}

const BUTTON = 'Check my match'

// Splits the page at the button, so a test can say what is above it and what comes after it
function splitAtButton(page) {
  const parts = page.split(BUTTON)
  assert.equal(parts.length, 2, `expected one button "${BUTTON}"`)
  return { above: parts[0], after: parts[1] }
}

const realPage = await render('match/MatchForm.jsx', 'MatchForm', {
  resume: { fileName: 'sample-resume.pdf', updatedAt: '2026-12-22T10:00:00Z' },
  usage: { limit: 10, left: 7, message: null },
  onFailed: () => {},
})
const demoPage = await render('demo/DemoMatchForm.jsx', 'DemoMatchForm', {
  resume: { fileName: 'demo-resume.pdf' },
  demoJobs: [{ id: 'one', jobTitle: 'Developer', company: 'Northwind', jobDescription: 'A job' }],
})

const aboutBothAis = [
  /to an AI, Google Gemini\./,
  /to a second AI, Groq\./,
  /https:\/\/ai\.google\.dev\/gemini-api\/terms What Google does with this text/,
  /https:\/\/console\.groq\.com\/docs\/your-data What Groq does with this text/,
]

test('on a phone, people read which AIs get their resume before they tap the button', () => {
  const { above, after: below } = splitAtButton(readPage(realPage, 'phone'))
  for (const text of aboutBothAis) {
    assert.match(above, text)
    assert.doesNotMatch(below, text)
  }
})

test('on a laptop, this text stays next to the form, with the resume', () => {
  const { above, after: aside } = splitAtButton(readPage(realPage, 'laptop'))
  for (const text of aboutBothAis) {
    assert.doesNotMatch(above, text)
    assert.match(aside, text)
  }
})

test('the demo says in the same places that nothing goes to an AI', () => {
  const phone = splitAtButton(readPage(demoPage, 'phone'))
  assert.match(phone.above, /nothing goes to an AI/)
  assert.doesNotMatch(phone.after, /nothing goes to an AI/)

  const laptop = splitAtButton(readPage(demoPage, 'laptop'))
  assert.doesNotMatch(laptop.above, /nothing goes to an AI/)
  assert.match(laptop.after, /nothing goes to an AI/)

  assert.doesNotMatch(demoPage, /Gemini|Groq/)
})
