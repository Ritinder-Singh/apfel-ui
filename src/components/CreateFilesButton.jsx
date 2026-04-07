import { useState } from 'react';
import { parseFileBlocks, writeFilesToDisk } from '../lib/fileCreator.js';

export default function CreateFilesButton({ output }) {
  const [status, setStatus] = useState('idle'); // idle | writing | done | error
  const [result, setResult] = useState(null);

  const files = parseFileBlocks(output || '');
  if (!files.length) return null;

  const handleCreate = async () => {
    if (!window.showDirectoryPicker) {
      alert('Your browser does not support the File System Access API.\nTry Chrome or Edge.');
      return;
    }
    try {
      setStatus('writing');
      setResult(null);
      const count = await writeFilesToDisk(files);
      setResult(count);
      setStatus('done');
    } catch (err) {
      if (err.name === 'AbortError') {
        setStatus('idle'); // user cancelled picker
      } else {
        setResult(err.message);
        setStatus('error');
      }
    }
  };

  return (
    <div className="border-t border-zinc-800 px-4 py-3 flex items-center gap-3 bg-zinc-950 shrink-0">
      {/* File list preview */}
      <div className="flex-1 flex flex-wrap gap-1.5 min-w-0">
        {files.map((f) => (
          <span
            key={f.name}
            className="text-[11px] font-mono bg-zinc-800 text-zinc-400 rounded px-1.5 py-0.5 truncate max-w-[180px]"
            title={f.name}
          >
            {f.name}
          </span>
        ))}
      </div>

      {/* Action */}
      {status === 'done' ? (
        <span className="text-xs font-mono text-green-400 shrink-0">
          ✓ {result} file{result !== 1 ? 's' : ''} created
        </span>
      ) : status === 'error' ? (
        <span className="text-xs font-mono text-red-400 shrink-0" title={result}>
          ✗ error
        </span>
      ) : (
        <button
          onClick={handleCreate}
          disabled={status === 'writing'}
          className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-500 disabled:bg-zinc-700 disabled:text-zinc-500 text-white text-xs font-mono rounded transition-colors"
        >
          {status === 'writing' ? (
            <>
              <span className="w-3 h-3 border border-white/40 border-t-white rounded-full animate-spin" />
              Writing…
            </>
          ) : (
            <>
              <FolderIcon />
              Create {files.length} file{files.length !== 1 ? 's' : ''}
            </>
          )}
        </button>
      )}
    </div>
  );
}

function FolderIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
      <path d="M1 3.5A1.5 1.5 0 0 1 2.5 2h3.379a1.5 1.5 0 0 1 1.06.44l.42.42A1.5 1.5 0 0 0 8.42 3.5H13.5A1.5 1.5 0 0 1 15 5v7.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 1 12.5v-9z" />
    </svg>
  );
}
