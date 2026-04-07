import { useState } from 'react';
import { boilerplatePrompt } from '../../lib/prompts.js';
import { Field, Select, Checkbox, SendButton, Input } from '../FormHelpers.jsx';

const FRAMEWORKS = ['FastAPI', 'Express', 'Flask', 'Next.js', 'Plain Python'];
const OPTIONS = ['health check', 'env config', 'basic auth', 'dockerfile'];

export default function Boilerplate({ onSend, loading }) {
  const [framework, setFramework] = useState('FastAPI');
  const [name, setName] = useState('');
  const [selected, setSelected] = useState([]);

  const toggle = (opt) =>
    setSelected((prev) =>
      prev.includes(opt) ? prev.filter((o) => o !== opt) : [...prev, opt]
    );

  const handleSubmit = (e) => {
    e.preventDefault();
    const prompt = boilerplatePrompt({ framework, name: name || 'myapp', options: selected });
    onSend([{ role: 'user', content: prompt }]);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h2 className="text-sm font-semibold text-zinc-200 mb-1">Boilerplate Generator</h2>
        <p className="text-xs text-zinc-500">Scaffold a new project's starting files.</p>
      </div>

      <Field label="Framework">
        <Select value={framework} onChange={(e) => setFramework(e.target.value)}>
          {FRAMEWORKS.map((f) => <option key={f}>{f}</option>)}
        </Select>
      </Field>

      <Field label="Project name">
        <Input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="myapp"
        />
      </Field>

      <Field label="Include">
        <div className="flex flex-wrap gap-3">
          {OPTIONS.map((opt) => (
            <Checkbox
              key={opt}
              label={opt}
              checked={selected.includes(opt)}
              onChange={() => toggle(opt)}
            />
          ))}
        </div>
      </Field>

      <SendButton loading={loading} />
    </form>
  );
}
