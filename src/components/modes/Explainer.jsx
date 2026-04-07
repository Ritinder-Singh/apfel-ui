import { useState } from 'react';
import { explainerPrompt } from '../../lib/prompts.js';
import { Field, Select, Textarea, SendButton } from '../FormHelpers.jsx';

export default function Explainer({ onSend, loading }) {
  const [code, setCode] = useState('');
  const [detail, setDetail] = useState('brief');

  const handleSubmit = (e) => {
    e.preventDefault();
    const prompt = explainerPrompt({ code, detail });
    onSend([{ role: 'user', content: prompt }]);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h2 className="text-sm font-semibold text-zinc-200 mb-1">Code Explainer</h2>
        <p className="text-xs text-zinc-500">Get a plain-English explanation of a code snippet.</p>
      </div>

      <Field label="Detail level">
        <Select value={detail} onChange={(e) => setDetail(e.target.value)}>
          <option value="brief">Brief</option>
          <option value="detailed">Detailed</option>
        </Select>
      </Field>

      <Field label="Paste code">
        <Textarea
          rows={12}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="// paste your code here"
          required
        />
      </Field>

      <SendButton loading={loading} />
    </form>
  );
}
