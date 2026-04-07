import MemoryPanel from './MemoryPanel.jsx';

const MODES = [
  { id: 'boilerplate', label: 'Boilerplate' },
  { id: 'function',    label: 'Function Writer' },
  { id: 'script',      label: 'Script Generator' },
  { id: 'explainer',   label: 'Code Explainer' },
  { id: 'newproject',  label: 'New Project' },
  { id: 'regex',       label: 'Regex Builder' },
  { id: 'debug',       label: 'Debug Hint' },
  { id: 'raw',         label: 'Raw Mode' },
];

export default function Sidebar({ activeMode, onModeChange, onSettingsOpen, memoryItems, onMemoryChange }) {
  return (
    <aside className="w-48 shrink-0 flex flex-col border-r border-zinc-800 bg-zinc-950 overflow-y-auto">
      <nav className="flex-1 py-2">
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => onModeChange(m.id)}
            className={`w-full text-left px-4 py-2 text-sm font-mono transition-colors ${
              activeMode === m.id
                ? 'text-white bg-zinc-800 border-l-2 border-purple-500'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
            }`}
          >
            {m.label}
          </button>
        ))}
      </nav>

      <MemoryPanel items={memoryItems} onChange={onMemoryChange} />

      <div className="border-t border-zinc-800 p-2">
        <button
          onClick={onSettingsOpen}
          className="w-full text-left px-4 py-2 text-xs font-mono text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900 rounded transition-colors"
        >
          Settings
        </button>
      </div>
    </aside>
  );
}
