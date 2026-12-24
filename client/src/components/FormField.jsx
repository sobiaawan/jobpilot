export function FormField({ label, name, ...inputProps }) {
  return (
    <label className="block text-left text-sm font-medium text-slate-700">
      {label}
      <input
        name={name}
        required
        className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-900 focus:outline-2 focus:outline-blue-600"
        {...inputProps}
      />
    </label>
  )
}
