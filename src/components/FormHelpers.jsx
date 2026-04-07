export function Field({ label, children }) {
  return (
    <div className="space-y-1">
      <label className="block text-xs text-zinc-400 font-mono">{label}</label>
      {children}
    </div>
  );
}

export function Select({ children, ...props }) {
  return (
    <select
      {...props}
      className="w-full bg-zinc-900 border border-zinc-700 rounded px-3 py-1.5 text-sm text-zinc-200 font-mono focus:outline-none focus:border-purple-500"
    >
      {children}
    </select>
  );
}

export function Checkbox({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-1.5 text-xs text-zinc-400 font-mono cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="accent-purple-500"
      />
      {label}
    </label>
  );
}

export function Textarea({ rows = 8, ...props }) {
  return (
    <textarea
      rows={rows}
      {...props}
      className="w-full bg-zinc-900 border border-zinc-700 rounded px-3 py-2 text-sm text-zinc-200 font-mono resize-y focus:outline-none focus:border-purple-500 placeholder:text-zinc-600"
    />
  );
}

export function Input(props) {
  return (
    <input
      {...props}
      className="w-full bg-zinc-900 border border-zinc-700 rounded px-3 py-1.5 text-sm text-zinc-200 font-mono focus:outline-none focus:border-purple-500 placeholder:text-zinc-600"
    />
  );
}

export function SendButton({ loading, label = 'Send' }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="px-4 py-2 bg-purple-600 hover:bg-purple-500 disabled:bg-zinc-700 disabled:text-zinc-500 text-white text-sm font-mono rounded transition-colors"
    >
      {loading ? 'Generating…' : label}
    </button>
  );
}
