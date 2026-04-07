# apfel-ui — Project Design Document

> A lightweight desktop/web UI for interacting with a local apfel server (Apple Foundation Model via OpenAI-compatible API).
> Designed to be built by Claude Code from this document alone.

---

## Context

**apfel** is a local inference server that exposes Apple's on-device Foundation Model via an OpenAI-compatible API.

| Property | Value |
|---|---|
| Endpoint | `http://127.0.0.1:11434` |
| Model | `apple-foundationmodel` |
| Context window | 4,096 tokens |
| API format | OpenAI-compatible (`/v1/chat/completions`) |
| Auth | None (localhost only) |
| Streaming | Supported (`"stream": true`) |

**Known model characteristics (important for prompt design):**
- Best at short, self-contained tasks (~67 prompt tokens is ideal)
- Degrades on tasks requiring 3+ interacting systems in one shot
- No self-correction ability — decomposed prompts work far better
- ~46–64 tokens/sec; ~2.9s for simple tasks, ~23s for heavy generation
- `finish_reason: length` means it hit the 4096 token ceiling — prompt was too large

---

## What to Build

A single-page app (React + Vite, or plain HTML/JS — Claude Code decides) with a sidebar of **task modes** and a main panel that constructs the right prompt, sends it to apfel, streams the response, and shows stats.

---

## Tech Stack

```
frontend/
├── React + Vite  (or plain HTML/JS if simpler)
├── Tailwind CSS  (utility styling)
├── fetch() API   (streaming via ReadableStream)
└── no backend needed — calls apfel directly
```

Claude Code should scaffold with:
```bash
npm create vite@latest apfel-ui -- --template react
cd apfel-ui && npm install
npm install tailwindcss @tailwindcss/typography
```

---

## App Layout

```
┌─────────────────────────────────────────────────────┐
│  apfel-ui                              ● connected   │
├──────────────┬──────────────────────────────────────┤
│              │                                       │
│  TASK MODES  │   MAIN PANEL                         │
│              │                                       │
│  > Boilerplate│  [Mode title + description]          │
│  > Function  │                                       │
│  > Script    │  [Config inputs for this mode]        │
│  > Explain   │                                       │
│  > New Project│  [Send button]                       │
│  > Regex     │                                       │
│  > Debug Hint│  ──────────────────────────          │
│  > Raw       │  [Streamed response output]           │
│              │                                       │
│  ─────────── │  ──────────────────────────          │
│  Settings    │  Prompt: 67t  Completion: 135t        │
│              │  Total: 202t  Time: 2.9s  64 tok/s   │
└──────────────┴──────────────────────────────────────┘
```

---

## Task Modes

Each mode pre-fills a structured prompt optimised for apfel's 4096-token context.
All prompts must instruct the model to **output code only, no explanation**.

### 1. Boilerplate Generator
**Purpose:** Scaffold a new project's starting files.

Inputs:
- Framework (FastAPI / Express / Flask / Next.js / plain Python)
- Project name
- Include: [ ] health check  [ ] env config  [ ] basic auth  [ ] dockerfile

Prompt template:
```
Write only [LANGUAGE] code. Create a [FRAMEWORK] project boilerplate named [NAME].
Include: [SELECTED_OPTIONS]. Output each file as a separate code block with the filename as a comment on the first line.
```

---

### 2. Function Writer
**Purpose:** Write a single well-typed function.

Inputs:
- Language
- Function name
- What it does (1–2 sentences)
- Input/output types

Prompt template:
```
Write only [LANGUAGE] code. Write a function called [NAME] that [DESCRIPTION].
Input: [INPUTS]. Output: [OUTPUT]. Include type hints and a docstring.
```

---

### 3. Script Generator
**Purpose:** One-off CLI scripts (file ops, data transforms, automation).

Inputs:
- Language (Python / Bash / Node)
- What the script does
- Input source (stdin / file / args)
- Output destination (stdout / file)

Prompt template:
```
Write only [LANGUAGE] code. Write a script that [DESCRIPTION].
Input comes from [SOURCE]. Output goes to [DESTINATION]. Include argparse/error handling.
```

---

### 4. Code Explainer
**Purpose:** Explain a snippet in plain English.

Inputs:
- Paste code (textarea)
- Detail level (brief / detailed)

Prompt template:
```
Explain what this code does in [DETAIL_LEVEL] terms. Be concise.

[CODE]
```

> Note: This mode does NOT prepend "output code only". It expects prose.

---

### 5. New Project Setup
**Purpose:** Generate a full file structure + starter files for a new project.

Inputs:
- Project type (REST API / CLI tool / web app / data pipeline)
- Language
- Key features (checkboxes)

Prompt template:
```
Write only code and comments. Generate a complete starter project for a [TYPE] in [LANGUAGE].
Features: [FEATURES]. Output each file as a code block with filename comment on line 1.
Keep each file under 50 lines. Include a README.md at the end.
```

> ⚠️ This mode is most likely to approach the 4096 token limit.
> If `finish_reason === "length"`, show a warning: "Output was truncated — try fewer features."

---

### 6. Regex Builder
**Purpose:** Generate and explain a regex pattern.

Inputs:
- What to match (plain English)
- Language/flavour (Python / JS / Go)
- Test examples (optional)

Prompt template:
```
Write only [LANGUAGE] code. Write a regex pattern that matches [DESCRIPTION].
[IF_EXAMPLES: Test it against these examples: [EXAMPLES].]
Output: the pattern as a raw string, then a one-line comment explaining it.
```

---

### 7. Debug Hint
**Purpose:** Get a quick hint about what might be wrong — NOT a full rewrite.

Inputs:
- Paste broken code
- Error message (optional)
- Language

Prompt template:
```
Look at this [LANGUAGE] code[IF_ERROR: which produces this error: [ERROR]].
List only the likely bugs as a numbered list. Do not rewrite the code.

[CODE]
```

> This mode keeps the prompt small and avoids the self-correction failure seen in testing.

---

### 8. Raw Mode
**Purpose:** Direct access — type any prompt, send to apfel as-is.

Inputs:
- System prompt (optional, collapsed by default)
- User message (large textarea)

No prompt transformation — sends exactly what the user types.
Show live token count estimate as they type (rough: `chars / 4`).

---

## Stats Bar

After every response, show below the output:

```
Prompt: 67t   Completion: 135t   Total: 202t (4.9% of 4096)
Time: 2.91s   Speed: 46 tok/s   Finish: stop ✓
```

Colour coding:
- Context bar: green < 60%, amber 60–85%, red > 85%
- Finish reason: `stop` = green check, `length` = red warning "Output truncated"

---

## Streaming Implementation

```javascript
const response = await fetch('http://127.0.0.1:11434/v1/chat/completions', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    model: 'apple-foundationmodel',
    messages,
    stream: true
  })
});

const reader = response.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  const lines = decoder.decode(value).split('\n');
  for (const line of lines) {
    if (line.startsWith('data: ') && line !== 'data: [DONE]') {
      const chunk = JSON.parse(line.slice(6));
      const delta = chunk.choices?.[0]?.delta?.content || '';
      appendToOutput(delta);
    }
  }
}
```

Use `stream: false` for stats (usage tokens only come back in non-streaming mode).
Solution: make two calls, or use streaming for display and parse final `[DONE]` chunk for stats if apfel includes usage there.

---

## Connection Check

On app load, ping `GET http://127.0.0.1:11434/health`:
- Green dot + "connected" if 200
- Red dot + "apfel not running" if fails
- Re-check every 30 seconds

---

## Settings Panel (collapsed sidebar section)

- Server URL (default: `http://127.0.0.1:11434`)
- Model name (default: `apple-foundationmodel`)
- Max tokens override (default: unset, let apfel decide)
- Theme: light / dark / system

---

## File Structure Claude Code Should Create

```
apfel-ui/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── components/
│   │   ├── Sidebar.jsx        # mode switcher
│   │   ├── StatsBar.jsx       # token/time display
│   │   ├── ResponsePanel.jsx  # streamed output + code highlighting
│   │   ├── ConnectionBadge.jsx
│   │   └── modes/
│   │       ├── Boilerplate.jsx
│   │       ├── FunctionWriter.jsx
│   │       ├── ScriptGen.jsx
│   │       ├── Explainer.jsx
│   │       ├── NewProject.jsx
│   │       ├── RegexBuilder.jsx
│   │       ├── DebugHint.jsx
│   │       └── RawMode.jsx
│   ├── hooks/
│   │   ├── useApfel.js        # fetch + streaming logic
│   │   └── useConnection.js   # health check polling
│   └── lib/
│       └── prompts.js         # all prompt templates as functions
└── README.md
```

---

## Constraints & Rules for Claude Code

1. **No backend** — all requests go directly from the browser to `127.0.0.1:11434`
2. **No auth headers** — apfel runs without a token
3. **Keep prompts short** — each mode's template should produce a prompt under 150 tokens to leave room for output
4. **Never retry on failure** — just show the error; apfel has no rate limiting but the model can only handle one request at a time
5. **Decompose, don't combine** — the New Project mode should generate one file at a time in sequence, not all at once in one prompt (lessons from stress testing)
6. **Code highlighting** — use `highlight.js` or `prism.js` (CDN) for syntax highlighting in the response panel
7. **Warn on context pressure** — if estimated total tokens > 3500, show a yellow warning before sending

---

## Claude Code Quickstart Command

After cloning/creating the project, run:

```bash
claude "Build the apfel-ui app described in apfel-ui-project.md. 
Start with the scaffold, then implement useApfel.js and prompts.js first, 
then build each mode component one at a time. 
Test the connection badge against http://127.0.0.1:11434/health."
```
