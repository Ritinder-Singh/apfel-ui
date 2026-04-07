import { useState } from 'react';
import { functionWriterPrompt } from '../../lib/prompts.js';
import { Field, Select, Input, Textarea, SendButton } from '../FormHelpers.jsx';

const LANGUAGES = ['Python', 'TypeScript', 'JavaScript', 'Go', 'Rust', 'Swift'];

export default function FunctionWriter({ onSend, loading }) {
  const [language, setLanguage] = useState('Python');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [inputs, setInputs] = useState('');
  const [output, setOutput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const prompt = functionWriterPrompt({ language, name, description, inputs, output });
    onSend([{ role: 'user', content: prompt }]);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h2 className="text-sm font-semibold text-zinc-200 mb-1">Function Writer</h2>
        <p className="text-xs text-zinc-500">Write a single well-typed function.</p>
      </div>

      <Field label="Language">
        <Select value={language} onChange={(e) => setLanguage(e.target.value)}>
          {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
        </Select>
      </Field>

      <Field label="Function name">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="parse_date" required />
      </Field>

      <Field label="What it does">
        <Textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="parses an ISO date string and returns a datetime object"
          required
        />
      </Field>

      <Field label="Input types">
        <Input value={inputs} onChange={(e) => setInputs(e.target.value)} placeholder="date_str: str" />
      </Field>

      <Field label="Output type">
        <Input value={output} onChange={(e) => setOutput(e.target.value)} placeholder="datetime" />
      </Field>

      <SendButton loading={loading} />
    </form>
  );
}
