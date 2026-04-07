const CONTEXT_LIMIT = 4096;

export default function StatsBar({ stats }) {
  if (!stats) return null;

  const { promptTokens, completionTokens, totalTokens, elapsed, tokensPerSec, finishReason } = stats;
  const pct = Math.round((totalTokens / CONTEXT_LIMIT) * 100);

  const barColor =
    pct < 60 ? 'bg-green-500' : pct <= 85 ? 'bg-amber-400' : 'bg-red-500';

  const finishOk = finishReason === 'stop';

  return (
    <div className="border-t border-zinc-800 bg-zinc-950 px-4 py-3 font-mono text-xs text-zinc-400 space-y-2">
      {/* Context bar */}
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1.5 rounded-full bg-zinc-800">
          <div
            className={`h-1.5 rounded-full transition-all ${barColor}`}
            style={{ width: `${Math.min(pct, 100)}%` }}
          />
        </div>
        <span>{pct}% of {CONTEXT_LIMIT}t</span>
      </div>

      {/* Stat row */}
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        <span>Prompt: <b className="text-zinc-200">{promptTokens}t</b></span>
        <span>Completion: <b className="text-zinc-200">{completionTokens}t</b></span>
        <span>Total: <b className="text-zinc-200">{totalTokens}t</b></span>
        <span>Time: <b className="text-zinc-200">{elapsed}s</b></span>
        <span>Speed: <b className="text-zinc-200">{tokensPerSec} tok/s</b></span>
        <span>
          Finish:{' '}
          {finishOk ? (
            <b className="text-green-400">stop ✓</b>
          ) : (
            <b className="text-red-400">length ⚠ Output truncated</b>
          )}
        </span>
      </div>
    </div>
  );
}
