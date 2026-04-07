import { useState } from 'react';
import { scriptGenPrompt } from '../../lib/prompts.js';
import { Field, Select, Textarea, SendButton } from '../FormHelpers.jsx';

const LANGUAGES = ['Python', 'Bash', 'Node'];
const SOURCES = ['stdin', 'file', 'args'];
const DESTINATIONS = ['stdout', 'file'];

export default function ScriptGen({ onSend, loading }) {
  const [language, setLanguage] = useState('Python');
  const [description, setDescription] = useState('');
  const [source, setSource] = useState('stdin');
  const [destination, setDestination] = useState('stdout');

  const handleSubmit = (e) => {
    e.preventDefault();
    const prompt = scriptGenPrompt({ language, description, source, destination });
    onSend([{ role: 'user', content: prompt }]);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h2 className="text-sm font-semibold text-zinc-200 mb-1">Script Generator</h2>
        <p className="text-xs text-zinc-500">One-off CLI scripts for file ops, data transforms, automation.</p>
      </div>

      <Field label="Language">
        <Select value={language} onChange={(e) => setLanguage(e.target.value)}>
          {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
        </Select>
      </Field>

      <Field label="What the script does">
        <Textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="reads a CSV and outputs a summary of each column"
          required
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Input source">
          <Select value={source} onChange={(e) => setSource(e.target.value)}>
            {SOURCES.map((s) => <option key={s}>{s}</option>)}
          </Select>
        </Field>
        <Field label="Output destination">
          <Select value={destination} onChange={(e) => setDestination(e.target.value)}>
            {DESTINATIONS.map((d) => <option key={d}>{d}</option>)}
          </Select>
        </Field>
      </div>

      <SendButton loading={loading} />
    </form>
  );
}
