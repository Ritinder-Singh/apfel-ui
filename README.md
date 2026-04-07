# apfel-ui

A lightweight local UI for interacting with [apfel](https://github.com/Arthur-Ficial/apfel) — a server that exposes Apple's on-device Foundation Model via an OpenAI-compatible API.

---

## Requirements

- macOS 15.1+ with Apple Silicon
- Apple Intelligence enabled (System Settings → Apple Intelligence & Siri)
- [Homebrew](https://brew.sh)
- Node.js 18+

---

## Setup

Run the setup script once. It installs apfel, starts the server, runs a hello-world test, and installs UI dependencies.

```bash
./setup.sh
```

What it does:
1. Checks macOS version and Apple Silicon
2. Prompts you to confirm Apple Intelligence is enabled
3. `brew tap Arthur-Ficial/tap && brew install apfel && brew upgrade apfel`
4. Starts `apfel serve` and waits for the server to be ready
5. Sends a hello-world request and prints response + token stats
6. Runs a 5-request latency benchmark
7. `npm install`

---

## Running the UI

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

The UI proxies all API calls to `http://127.0.0.1:11434` through Vite, so no CORS issues.

---

## Task Modes

| Mode | Purpose |
|---|---|
| **Boilerplate** | Scaffold a new project (FastAPI, Express, Flask, Next.js, plain Python) |
| **Function Writer** | Generate a single typed function with docstring |
| **Script Generator** | One-off CLI scripts (Python, Bash, Node) |
| **Code Explainer** | Plain-English explanation of a code snippet |
| **New Project** | Full file structure + starter files for a new project |
| **Regex Builder** | Generate and explain a regex pattern |
| **Debug Hint** | Get a numbered list of likely bugs — no rewrite |
| **Raw Mode** | Send any prompt directly to apfel |

### Create Files (Boilerplate & New Project)

After generation, a bar appears at the bottom of the output panel listing all detected files. Click **"Create N files"** to pick a folder — files and subdirectories are written instantly using the browser's File System Access API (Chrome/Edge/Safari 15.2+).

---

## Persistent Memory

The sidebar has a **Memory** section. Add short snippets of context (project name, language conventions, key variable names) that get injected as a system prompt on every request.

- Each item shows its token cost
- Items can be toggled on/off without deleting
- Total memory is capped at 800 tokens to protect the 4096-token context window
- Memory persists across sessions via `localStorage`

The header shows a live `mem: Xt` indicator when memory is active.

---

## Stats Bar

After every response:

```
Prompt: 67t   Completion: 135t   Total: 202t (4.9% of 4096)
Time: 2.91s   Speed: 46 tok/s   Finish: stop ✓
```

- Context bar is green < 60%, amber 60–85%, red > 85%
- `finish_reason: length` shows a red warning — your prompt was too large

---

## Settings

Click **Settings** at the bottom of the sidebar to configure:

- Server URL (default: proxied via Vite — leave blank)
- Model name (default: `apple-foundationmodel`)
- Max tokens override

---

## Model Notes

Apple's Foundation Model has a 4096-token context window. Keep these in mind:

- Best at short, self-contained tasks (~67 prompt tokens ideal)
- Degrades on tasks requiring 3+ interacting systems at once
- No self-correction — decomposed prompts work far better
- ~46–64 tok/s; ~2.9s for simple tasks, ~23s for heavy generation
- `finish_reason: length` means the output hit the ceiling — simplify your prompt

---

## Project Structure

```
apfel-UI/
├── setup.sh                  # One-time install + test script
├── src/
│   ├── App.jsx
│   ├── hooks/
│   │   ├── useApfel.js       # Streaming fetch + stats
│   │   └── useConnection.js  # Health check polling
│   ├── lib/
│   │   ├── prompts.js        # All 8 prompt template functions
│   │   ├── memory.js         # localStorage memory CRUD
│   │   └── fileCreator.js    # Parse LLM output → write files to disk
│   └── components/
│       ├── Sidebar.jsx
│       ├── ConnectionBadge.jsx
│       ├── ResponsePanel.jsx
│       ├── StatsBar.jsx
│       ├── SettingsPanel.jsx
│       ├── MemoryPanel.jsx
│       ├── CreateFilesButton.jsx
│       ├── FormHelpers.jsx
│       └── modes/
│           ├── Boilerplate.jsx
│           ├── FunctionWriter.jsx
│           ├── ScriptGen.jsx
│           ├── Explainer.jsx
│           ├── NewProject.jsx
│           ├── RegexBuilder.jsx
│           ├── DebugHint.jsx
│           └── RawMode.jsx
└── vite.config.js
```
