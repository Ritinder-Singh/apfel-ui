import { useState } from 'react';
import { newProjectPrompt } from '../../lib/prompts.js';
import { Field, Select, Checkbox, SendButton } from '../FormHelpers.jsx';

const TYPES = ['REST API', 'CLI tool', 'web app', 'data pipeline'];
const LANGUAGES = ['Python', 'TypeScript', 'JavaScript', 'Go', 'Rust'];
const FEATURES = ['logging', 'tests', 'docker', 'ci/cd', 'env config', 'linting', 'auth'];

export default function NewProject({ onSend, loading }) {
  const [type, setType] = useState('REST API');
  const [language, setLanguage] = useState('Python');
  const [features, setFeatures] = useState([]);

  const toggle = (f) =>
    setFeatures((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]));

  const handleSubmit = (e) => {
    e.preventDefault();
    const prompt = newProjectPrompt({ type, language, features });
    onSend([{ role: 'user', content: prompt }]);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h2 className="text-sm font-semibold text-zinc-200 mb-1">New Project Setup</h2>
        <p className="text-xs text-zinc-500">Generate a full file structure and starter files.</p>
      </div>

      <div className="rounded border border-amber-700/50 bg-amber-900/20 px-3 py-2 text-xs text-amber-400 font-mono">
        ⚠ This mode is most likely to approach the 4096-token limit. Use fewer features if output is truncated.
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Project type">
          <Select value={type} onChange={(e) => setType(e.target.value)}>
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </Select>
        </Field>
        <Field label="Language">
          <Select value={language} onChange={(e) => setLanguage(e.target.value)}>
            {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
          </Select>
        </Field>
      </div>

      <Field label="Key features">
        <div className="flex flex-wrap gap-3">
          {FEATURES.map((f) => (
            <Checkbox
              key={f}
              label={f}
              checked={features.includes(f)}
              onChange={() => toggle(f)}
            />
          ))}
        </div>
      </Field>

      <SendButton loading={loading} />
    </form>
  );
}
