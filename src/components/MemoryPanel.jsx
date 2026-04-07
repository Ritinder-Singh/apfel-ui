import { useState } from 'react';
import {
  addMemoryItem,
  removeMemoryItem,
  updateMemoryItem,
  totalMemoryTokens,
  MEMORY_TOKEN_CAP,
} from '../lib/memory.js';

export default function MemoryPanel({ items, onChange }) {
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [editId, setEditId] = useState(null);
  const [draft, setDraft] = useState({ label: '', content: '' });

  const total = totalMemoryTokens(items);
  const overCap = total > MEMORY_TOKEN_CAP;
  const enabledCount = items.filter((i) => i.enabled).length;

  const commitAdd = () => {
    if (!draft.content.trim()) return;
    onChange(addMemoryItem(items, draft));
    setDraft({ label: '', content: '' });
    setAdding(false);
  };

  const commitEdit = (id) => {
    onChange(updateMemoryItem(items, id, draft));
    setEditId(null);
    setDraft({ label: '', content: '' });
  };

  const startEdit = (item) => {
    setEditId(item.id);
    setDraft({ label: item.label, content: item.content });
    setAdding(false);
  };

  return (
    <div className="border-t border-zinc-800">
      {/* Toggle row */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-2 text-xs font-mono text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900 transition-colors"
      >
        <span className="flex items-center gap-1.5">
          <span>Memory</span>
          {enabledCount > 0 && (
            <span className="rounded-full bg-purple-900 text-purple-300 px-1.5 py-0 text-[10px]">
              {enabledCount}
            </span>
          )}
        </span>
        <span className={`text-[10px] ${overCap ? 'text-red-400' : 'text-zinc-600'}`}>
          {total}t{open ? (overCap ? ' ⚠ over cap' : '') : ''}
        </span>
      </button>

      {open && (
        <div className="px-3 pb-3 space-y-2">
          {/* Over-cap warning */}
          {overCap && (
            <p className="text-[10px] text-red-400 font-mono">
              Memory exceeds {MEMORY_TOKEN_CAP}t — disable or shorten items.
            </p>
          )}

          {/* Item list */}
          {items.map((item) =>
            editId === item.id ? (
              <EditForm
                key={item.id}
                draft={draft}
                onChange={setDraft}
                onSave={() => commitEdit(item.id)}
                onCancel={() => setEditId(null)}
              />
            ) : (
              <MemoryItem
                key={item.id}
                item={item}
                onToggle={() =>
                  onChange(updateMemoryItem(items, item.id, { enabled: !item.enabled }))
                }
                onEdit={() => startEdit(item)}
                onDelete={() => onChange(removeMemoryItem(items, item.id))}
              />
            )
          )}

          {/* Add form */}
          {adding ? (
            <EditForm
              draft={draft}
              onChange={setDraft}
              onSave={commitAdd}
              onCancel={() => { setAdding(false); setDraft({ label: '', content: '' }); }}
            />
          ) : (
            <button
              onClick={() => { setAdding(true); setEditId(null); setDraft({ label: '', content: '' }); }}
              className="w-full text-left text-[11px] font-mono text-zinc-600 hover:text-purple-400 transition-colors py-0.5"
            >
              + add memory
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function MemoryItem({ item, onToggle, onEdit, onDelete }) {
  return (
    <div className={`rounded border text-[11px] font-mono px-2 py-1.5 space-y-0.5 transition-colors ${
      item.enabled ? 'border-zinc-700 bg-zinc-900' : 'border-zinc-800 bg-zinc-950 opacity-50'
    }`}>
      <div className="flex items-center justify-between gap-1">
        <label className="flex items-center gap-1.5 cursor-pointer flex-1 min-w-0">
          <input
            type="checkbox"
            checked={item.enabled}
            onChange={onToggle}
            className="accent-purple-500 shrink-0"
          />
          <span className="text-zinc-300 truncate">{item.label || '(no label)'}</span>
        </label>
        <span className="text-zinc-600 shrink-0">{item.tokens}t</span>
        <button onClick={onEdit}   className="text-zinc-600 hover:text-zinc-300 shrink-0">✎</button>
        <button onClick={onDelete} className="text-zinc-600 hover:text-red-400 shrink-0">×</button>
      </div>
      <p className="text-zinc-500 line-clamp-2 pl-4 leading-snug">{item.content}</p>
    </div>
  );
}

function EditForm({ draft, onChange, onSave, onCancel }) {
  return (
    <div className="rounded border border-purple-800 bg-zinc-900 p-2 space-y-1.5">
      <input
        type="text"
        placeholder="Label (optional)"
        value={draft.label}
        onChange={(e) => onChange((d) => ({ ...d, label: e.target.value }))}
        className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-[11px] font-mono text-zinc-200 focus:outline-none focus:border-purple-500 placeholder:text-zinc-600"
      />
      <textarea
        placeholder="Context to inject (keep short — counts against your 4096t budget)"
        value={draft.content}
        onChange={(e) => onChange((d) => ({ ...d, content: e.target.value }))}
        rows={3}
        className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-[11px] font-mono text-zinc-200 resize-y focus:outline-none focus:border-purple-500 placeholder:text-zinc-600"
      />
      <div className="flex gap-2 justify-end text-[11px] font-mono">
        <button onClick={onCancel} className="text-zinc-500 hover:text-zinc-300 transition-colors">cancel</button>
        <button onClick={onSave}   className="text-purple-400 hover:text-purple-200 transition-colors">save</button>
      </div>
    </div>
  );
}
