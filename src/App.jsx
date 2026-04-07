import { useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import ConnectionBadge from './components/ConnectionBadge.jsx';
import ResponsePanel from './components/ResponsePanel.jsx';
import StatsBar from './components/StatsBar.jsx';
import SettingsPanel from './components/SettingsPanel.jsx';
import { useConnection } from './hooks/useConnection.js';
import { useApfel } from './hooks/useApfel.js';
import {
  loadMemory,
  buildMemorySystemPrompt,
  totalMemoryTokens,
  MEMORY_TOKEN_CAP,
} from './lib/memory.js';

import Boilerplate from './components/modes/Boilerplate.jsx';
import FunctionWriter from './components/modes/FunctionWriter.jsx';
import ScriptGen from './components/modes/ScriptGen.jsx';
import Explainer from './components/modes/Explainer.jsx';
import NewProject from './components/modes/NewProject.jsx';
import RegexBuilder from './components/modes/RegexBuilder.jsx';
import DebugHint from './components/modes/DebugHint.jsx';
import RawMode from './components/modes/RawMode.jsx';

const MODE_COMPONENTS = {
  boilerplate: Boilerplate,
  function: FunctionWriter,
  script: ScriptGen,
  explainer: Explainer,
  newproject: NewProject,
  regex: RegexBuilder,
  debug: DebugHint,
  raw: RawMode,
};

const TOKEN_LIMIT_WARN = 3500;

function estimateTokens(messages) {
  return Math.round(messages.reduce((acc, m) => acc + m.content.length, 0) / 4);
}

export default function App() {
  const [activeMode, setActiveMode] = useState('boilerplate');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [memoryItems, setMemoryItems] = useState(() => loadMemory());
  const [settings, setSettings] = useState({
    serverUrl: '',
    modelName: 'apple-foundationmodel',
    maxTokens: '',
  });

  const connectionStatus = useConnection(settings.serverUrl);
  const { output, stats, loading, error, send, cancel } = useApfel(
    settings.serverUrl,
    settings.modelName,
    settings.maxTokens
  );

  const handleSend = (messages) => {
    // Inject memory as a system message if any items are enabled
    const memPrompt = buildMemorySystemPrompt(memoryItems);
    const fullMessages = memPrompt
      ? [{ role: 'system', content: memPrompt }, ...messages]
      : messages;

    const est = estimateTokens(fullMessages);
    if (est > TOKEN_LIMIT_WARN) {
      const memT = totalMemoryTokens(memoryItems);
      const ok = window.confirm(
        `Estimated prompt is ~${est} tokens, approaching the 4096-token limit.` +
        (memT > 0 ? `\n\nMemory is using ~${memT}t. Consider disabling some items.` : '') +
        '\n\nSend anyway?'
      );
      if (!ok) return;
    }
    send(fullMessages);
  };

  const memoryTokens = totalMemoryTokens(memoryItems);
  const memoryOverCap = memoryTokens > MEMORY_TOKEN_CAP;
  const ActiveMode = MODE_COMPONENTS[activeMode];

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-200">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-2 border-b border-zinc-800 bg-zinc-950 shrink-0">
        <span className="text-sm font-mono font-semibold text-zinc-100 tracking-tight">apfel-ui</span>
        <div className="flex items-center gap-3">
          {memoryTokens > 0 && (
            <span className={`text-xs font-mono ${memoryOverCap ? 'text-red-400' : 'text-purple-400'}`}>
              mem: {memoryTokens}t
            </span>
          )}
          <ConnectionBadge status={connectionStatus} />
        </div>
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          activeMode={activeMode}
          onModeChange={setActiveMode}
          onSettingsOpen={() => setSettingsOpen(true)}
          memoryItems={memoryItems}
          onMemoryChange={setMemoryItems}
        />

        {/* Main panel */}
        <main className="flex flex-1 overflow-hidden">
          {/* Config pane */}
          <div className="w-72 shrink-0 border-r border-zinc-800 bg-zinc-950 overflow-y-auto p-4">
            <ActiveMode onSend={handleSend} loading={loading} />
            {loading && (
              <button
                type="button"
                onClick={cancel}
                className="mt-3 text-xs font-mono text-zinc-500 hover:text-red-400 transition-colors"
              >
                Cancel
              </button>
            )}
          </div>

          {/* Output pane */}
          <div className="flex flex-col flex-1 overflow-hidden">
            <ResponsePanel
              output={output}
              loading={loading}
              error={error}
              showCreateFiles={activeMode === 'boilerplate' || activeMode === 'newproject'}
            />
            <StatsBar stats={stats} />
          </div>
        </main>
      </div>

      {settingsOpen && (
        <SettingsPanel
          settings={settings}
          onChange={setSettings}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}
