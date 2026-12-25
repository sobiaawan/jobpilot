import { Bar, OutlineRow } from '../Outline.jsx'

const partWidths = ['48%', '28%', '9%', '9%']

// The shape of the result, while the AI is working
export function ResultOutline() {
  return (
    <div aria-hidden="true" className="mt-12 border-t-2 border-line pt-11">
      <div className="split items-end gap-y-6">
        <div className="md:pr-6">
          <Bar width="15.5rem" height="10rem" />
        </div>
        <div className="space-y-3.5">
          <Bar width="15rem" />
          <Bar width="19rem" height="3rem" />
          <Bar width="38rem" />
        </div>
      </div>
      <div className="mt-12 mb-11 flex justify-between">
        {partWidths.map((width, index) => (
          <Bar key={index} width={width} height="1.75rem" />
        ))}
      </div>
      <div className="border-t-2 border-line">
        <OutlineRow left="6rem" right="26rem" />
        <OutlineRow left="8rem" right="30rem" />
        <OutlineRow left="7rem" right="22rem" />
      </div>
    </div>
  )
}
