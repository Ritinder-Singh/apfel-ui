import { Field, Input } from './FormHelpers.jsx';

export default function SettingsPanel({ settings, onChange, onClose }) {
  const set = (key) => (e) => onChange((prev) => ({ ...prev, [key]: e.target.value }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-zinc-900 border border-zinc-700 rounded-lg w-full max-w-sm p-6 space-y-4 font-mono">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-200">Settings</h2>
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-200 text-lg leading-none"
          >
            ×
          </button>
        </div>

        <Field label="Server URL">
          <Input
            value={settings.serverUrl}
            onChange={set('serverUrl')}
            placeholder="http://127.0.0.1:11434"
          />
        </Field>

        <Field label="Model name">
          <Input
            value={settings.modelName}
            onChange={set('modelName')}
            placeholder="apple-foundationmodel"
          />
        </Field>

        <Field label="Max tokens (leave blank for default)">
          <Input
            type="number"
            value={settings.maxTokens}
            onChange={set('maxTokens')}
            placeholder="unset"
            min={1}
          />
        </Field>

        <button
          onClick={onClose}
          className="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white text-sm rounded transition-colors"
        >
          Save
        </button>
      </div>
    </div>
  );
}
