// The steps of a job, in the order of the board. On the server, a job is called an "application".
export const statuses = [
  { value: 'SAVED', name: 'Saved', meaning: 'You checked it.' },
  { value: 'APPLIED', name: 'Applied', meaning: 'You sent your application.' },
  { value: 'INTERVIEW', name: 'Interview', meaning: 'They want to talk to you.' },
  { value: 'OFFER', name: 'Offer', meaning: 'They want you.' },
  { value: 'REJECTED', name: 'Rejected', meaning: "It's a no. On to the next one." },
]

export const getStatusName = (status) => statuses.find(({ value }) => value === status).name
