import { useState } from 'react';
import { regexBuilderPrompt } from '../../lib/prompts.js';
import { Field, Select, Input, Textarea, SendButton } from '../FormHelpers.jsx';

const LANGUAGES = ['Python', 'JavaScript', 'Go'];

export default function RegexBuilder({ onSend, loading }) {
  const [language, setLanguage] = useState('Python');
  const [description, setDescription] = useState('');
  const [examples, setExamples] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const prompt = regexBuilderPrompt({ language, description, examples });
    onSend([{ role: 'user', content: prompt }]);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h2 className="text-sm font-semibold text-zinc-200 mb-1">Regex Builder</h2>
        <p className="text-xs text-zinc-500">Generate and explain a regex pattern.</p>
      </div>

      <Field label="Language / flavour">
        <Select value={language} onChange={(e) => setLanguage(e.target.value)}>
          {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
        </Select>
      </Field>

      <Field label="What to match (plain English)">
        <Textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="a US phone number in formats like (555) 123-4567 or 555-123-4567"
          required
        />
      </Field>

      <Field label="Test examples (optional)">
        <Input
          value={examples}
          onChange={(e) => setExamples(e.target.value)}
          placeholder="(555) 123-4567, 555-123-4567, invalid123"
        />
      </Field>

      <SendButton loading={loading} />
    </form>
  );
}
