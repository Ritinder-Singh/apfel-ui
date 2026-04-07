import { useState } from 'react';
import { debugHintPrompt } from '../../lib/prompts.js';
import { Field, Select, Input, Textarea, SendButton } from '../FormHelpers.jsx';

const LANGUAGES = ['Python', 'JavaScript', 'TypeScript', 'Go', 'Rust', 'Bash', 'Other'];

export default function DebugHint({ onSend, loading }) {
  const [language, setLanguage] = useState('Python');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const prompt = debugHintPrompt({ code, error, language });
    onSend([{ role: 'user', content: prompt }]);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h2 className="text-sm font-semibold text-zinc-200 mb-1">Debug Hint</h2>
        <p className="text-xs text-zinc-500">Get a quick hint about what might be wrong — not a full rewrite.</p>
      </div>

      <Field label="Language">
        <Select value={language} onChange={(e) => setLanguage(e.target.value)}>
          {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
        </Select>
      </Field>

      <Field label="Error message (optional)">
        <Input
          value={error}
          onChange={(e) => setError(e.target.value)}
          placeholder="TypeError: 'NoneType' object is not subscriptable"
        />
      </Field>

      <Field label="Broken code">
        <Textarea
          rows={10}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="// paste your broken code here"
          required
        />
      </Field>

      <SendButton loading={loading} />
    </form>
  );
}
