import { useState } from 'react';
import { Field, Textarea, SendButton } from '../FormHelpers.jsx';

const TOKEN_LIMIT_WARN = 3500;

export default function RawMode({ onSend, loading }) {
  const [systemPrompt, setSystemPrompt] = useState('');
  const [userMessage, setUserMessage] = useState('');
  const [showSystem, setShowSystem] = useState(false);

  const estimatedTokens = Math.round((systemPrompt.length + userMessage.length) / 4);
  const nearLimit = estimatedTokens > TOKEN_LIMIT_WARN;

  const handleSubmit = (e) => {
    e.preventDefault();
    const messages = [];
    if (systemPrompt.trim()) messages.push({ role: 'system', content: systemPrompt });
    messages.push({ role: 'user', content: userMessage });
    onSend(messages);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h2 className="text-sm font-semibold text-zinc-200 mb-1">Raw Mode</h2>
        <p className="text-xs text-zinc-500">Direct access — send any prompt to apfel as-is.</p>
      </div>

      <div>
        <button
          type="button"
          onClick={() => setShowSystem((v) => !v)}
          className="text-xs text-zinc-500 hover:text-zinc-300 font-mono transition-colors"
        >
          {showSystem ? '▾' : '▸'} System prompt (optional)
        </button>
        {showSystem && (
          <div className="mt-2">
            <Textarea
              rows={3}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="You are a helpful assistant."
            />
          </div>
        )}
      </div>

      <Field label="Message">
        <Textarea
          rows={10}
          value={userMessage}
          onChange={(e) => setUserMessage(e.target.value)}
          placeholder="Type anything…"
          required
        />
      </Field>

      <div className="flex items-center justify-between">
        <span className={`text-xs font-mono ${nearLimit ? 'text-amber-400' : 'text-zinc-600'}`}>
          ~{estimatedTokens}t estimated
          {nearLimit && ' — approaching 4096 limit'}
        </span>
        <SendButton loading={loading} />
      </div>
    </form>
  );
}
