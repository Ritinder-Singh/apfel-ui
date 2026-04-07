import { useState, useRef, useCallback } from 'react';

export function useApfel(serverUrl, modelName, maxTokens) {
  const [output, setOutput] = useState('');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const send = useCallback(async (messages) => {
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setOutput('');
    setStats(null);
    setError(null);
    setLoading(true);

    const startTime = Date.now();

    try {
      const body = {
        model: modelName,
        messages,
        stream: true,
      };
      if (maxTokens) body.max_tokens = Number(maxTokens);

      const res = await fetch(`${serverUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: abortRef.current.signal,
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`HTTP ${res.status}: ${text}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';
      let completionTokens = 0;
      let promptTokens = 0;
      let finishReason = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6).trim();
          if (data === '[DONE]') continue;

          try {
            const parsed = JSON.parse(data);
            const delta = parsed.choices?.[0]?.delta?.content || '';
            accumulated += delta;
            setOutput(accumulated);

            if (parsed.choices?.[0]?.finish_reason) {
              finishReason = parsed.choices[0].finish_reason;
            }
            if (parsed.usage) {
              promptTokens = parsed.usage.prompt_tokens ?? 0;
              completionTokens = parsed.usage.completion_tokens ?? 0;
            }
          } catch {
            // ignore malformed chunks
          }
        }
      }

      const elapsed = (Date.now() - startTime) / 1000;
      // Estimate completion tokens by rough char count if not provided
      if (!completionTokens) completionTokens = Math.round(accumulated.length / 4);

      setStats({
        promptTokens,
        completionTokens,
        totalTokens: promptTokens + completionTokens,
        elapsed: elapsed.toFixed(2),
        tokensPerSec: completionTokens > 0 ? Math.round(completionTokens / elapsed) : 0,
        finishReason: finishReason || 'stop',
      });
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }, [serverUrl, modelName, maxTokens]);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    setLoading(false);
  }, []);

  return { output, stats, loading, error, send, cancel };
}
