export default function ConnectionBadge({ status }) {
  const dot = {
    checking: 'bg-yellow-400 animate-pulse',
    connected: 'bg-green-400',
    disconnected: 'bg-red-500',
  }[status];

  const label = {
    checking: 'checking…',
    connected: 'connected',
    disconnected: 'apfel not running',
  }[status];

  return (
    <span className="flex items-center gap-1.5 text-xs font-mono">
      <span className={`w-2 h-2 rounded-full ${dot}`} />
      <span className="text-zinc-400">{label}</span>
    </span>
  );
}
