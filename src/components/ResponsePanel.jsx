import { useEffect, useRef } from 'react';
import hljs from 'highlight.js';
import 'highlight.js/styles/github-dark.css';
import CreateFilesButton from './CreateFilesButton.jsx';

function HighlightedCode({ code, language }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    ref.current.removeAttribute('data-highlighted');
    try {
      if (language && hljs.getLanguage(language)) {
        ref.current.innerHTML = hljs.highlight(code, { language }).value;
      } else {
        ref.current.innerHTML = hljs.highlightAuto(code).value;
      }
      ref.current.setAttribute('data-highlighted', 'yes');
    } catch {
      ref.current.textContent = code;
    }
  }, [code, language]);

  return (
    <pre className="overflow-x-auto rounded bg-zinc-900 p-4 text-sm leading-relaxed">
      <code ref={ref} className={language ? `language-${language}` : ''} />
    </pre>
  );
}

function renderOutput(text) {
  // Split on fenced code blocks: ```lang\n...\n```
  const parts = [];
  const regex = /```(\w*)\n?([\s\S]*?)```/g;
  let last = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) {
      parts.push({ type: 'text', content: text.slice(last, match.index) });
    }
    parts.push({ type: 'code', language: match[1] || null, content: match[2] });
    last = match.index + match[0].length;
  }

  if (last < text.length) {
    parts.push({ type: 'text', content: text.slice(last) });
  }

  return parts;
}

export default function ResponsePanel({ output, loading, error, showCreateFiles }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [output]);

  if (error) {
    return (
      <div className="flex-1 overflow-auto p-4">
        <div className="rounded border border-red-800 bg-red-950/40 p-4 text-sm font-mono text-red-300">
          {error}
        </div>
      </div>
    );
  }

  if (!output && !loading) {
    return (
      <div className="flex-1 flex items-center justify-center text-zinc-600 text-sm font-mono">
        Output will appear here
      </div>
    );
  }

  const parts = renderOutput(output);

  return (
    <>
      <div className="flex-1 overflow-auto p-4 space-y-3 text-sm font-mono">
        {parts.map((p, i) =>
          p.type === 'code' ? (
            <HighlightedCode key={i} code={p.content} language={p.language} />
          ) : (
            <pre key={i} className="whitespace-pre-wrap text-zinc-300 leading-relaxed">
              {p.content}
            </pre>
          )
        )}
        {loading && (
          <span className="inline-block w-2 h-4 bg-purple-400 animate-pulse rounded-sm" />
        )}
        <div ref={bottomRef} />
      </div>
      {showCreateFiles && !loading && output && (
        <CreateFilesButton output={output} />
      )}
    </>
  );
}
