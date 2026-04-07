#!/usr/bin/env bash
set -euo pipefail

# ─── Colours ────────────────────────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; NC='\033[0m'
ok()   { echo -e "${GREEN}✓${NC} $*"; }
warn() { echo -e "${YELLOW}⚠${NC}  $*"; }
die()  { echo -e "${RED}✗${NC}  $*" >&2; exit 1; }

echo ""
echo "  apfel-ui — setup"
echo "  ─────────────────────────────────────────"
echo ""

# ─── 1. macOS version ───────────────────────────────────────────────────────
MACOS_VERSION=$(sw_vers -productVersion)
MACOS_MAJOR=$(echo "$MACOS_VERSION" | cut -d. -f1)
MACOS_MINOR=$(echo "$MACOS_VERSION" | cut -d. -f2)

if [[ "$MACOS_MAJOR" -lt 15 ]] || { [[ "$MACOS_MAJOR" -eq 15 ]] && [[ "$MACOS_MINOR" -lt 1 ]]; }; then
  die "macOS 15.1 or later is required for Apple Intelligence (found $MACOS_VERSION)."
fi
ok "macOS $MACOS_VERSION"

# ─── 2. Apple Silicon check ─────────────────────────────────────────────────
ARCH=$(uname -m)
if [[ "$ARCH" != "arm64" ]]; then
  die "Apple Intelligence requires Apple Silicon (found $ARCH)."
fi
ok "Apple Silicon (arm64)"

# ─── 3. Apple Intelligence reminder ─────────────────────────────────────────
echo ""
warn "Apple Intelligence must be enabled before apfel can work."
echo "   If you haven't done it yet:"
echo "   System Settings → Apple Intelligence & Siri → Turn on Apple Intelligence"
echo ""
read -r -p "  Have you enabled Apple Intelligence? [y/N] " CONFIRM
[[ "$CONFIRM" =~ ^[Yy]$ ]] || die "Please enable Apple Intelligence first, then re-run this script."
echo ""

# ─── 4. Homebrew ────────────────────────────────────────────────────────────
if ! command -v brew &>/dev/null; then
  die "Homebrew is not installed. Install it from https://brew.sh then re-run."
fi
ok "Homebrew $(brew --version | head -1 | awk '{print $2}')"

# ─── 5. Install / upgrade apfel ─────────────────────────────────────────────
echo ""
echo "  Installing apfel…"
brew tap Arthur-Ficial/tap 2>&1 | grep -v "^==>.*Already" || true
brew install apfel 2>&1 | tail -5 || true
brew upgrade apfel 2>&1 | tail -5 || true
ok "apfel $(apfel --version 2>/dev/null | head -1 || echo 'installed')"

# ─── 6. Start apfel server ───────────────────────────────────────────────────
echo ""
echo "  Starting apfel server…"

# Kill any existing instance
pkill -x apfel 2>/dev/null || true
sleep 1

apfel serve &>/tmp/apfel.log &
APFEL_PID=$!
echo "  PID $APFEL_PID — waiting for server to be ready…"

READY=0
for i in $(seq 1 20); do
  if curl -sf http://127.0.0.1:11434/health &>/dev/null; then
    READY=1
    break
  fi
  sleep 1
done

if [[ "$READY" -eq 0 ]]; then
  warn "Server did not respond within 20s. Check /tmp/apfel.log for errors."
  cat /tmp/apfel.log
  die "apfel server failed to start."
fi
ok "apfel server is running at http://127.0.0.1:11434"

# ─── 7. Hello-world / benchmark ─────────────────────────────────────────────
echo ""
echo "  Running hello-world test…"
echo ""

START_NS=$(date +%s%N)
RESPONSE=$(curl -sf http://127.0.0.1:11434/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "apple-foundationmodel",
    "messages": [{"role": "user", "content": "Reply with exactly: hello world"}],
    "stream": false
  }')

END_NS=$(date +%s%N)
ELAPSED_MS=$(( (END_NS - START_NS) / 1000000 ))

if [[ -z "$RESPONSE" ]]; then
  die "Empty response from apfel — model may not be loaded yet. Try again in a few seconds."
fi

CONTENT=$(echo "$RESPONSE" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['choices'][0]['message']['content'])" 2>/dev/null || echo "(could not parse response)")
PROMPT_T=$(echo "$RESPONSE"  | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('usage',{}).get('prompt_tokens','?'))"     2>/dev/null || echo "?")
COMPL_T=$(echo "$RESPONSE"   | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('usage',{}).get('completion_tokens','?'))" 2>/dev/null || echo "?")
FINISH=$(echo "$RESPONSE"    | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['choices'][0].get('finish_reason','?'))"       2>/dev/null || echo "?")

echo "  Response : $CONTENT"
echo "  Tokens   : prompt=${PROMPT_T}  completion=${COMPL_T}"
echo "  Time     : ${ELAPSED_MS}ms"
echo "  Finish   : $FINISH"
echo ""

if [[ "$FINISH" == "stop" ]]; then
  ok "Model responded correctly (finish_reason: stop)"
else
  warn "Unexpected finish_reason: $FINISH"
fi

# ─── 8. Quick benchmark (5 requests) ────────────────────────────────────────
echo ""
echo "  Benchmark — 5 × short generation…"
TOTAL_MS=0
for i in 1 2 3 4 5; do
  T0=$(date +%s%N)
  curl -sf http://127.0.0.1:11434/v1/chat/completions \
    -H "Content-Type: application/json" \
    -d '{"model":"apple-foundationmodel","messages":[{"role":"user","content":"Write a one-line Python hello world."}],"stream":false}' \
    -o /dev/null
  T1=$(date +%s%N)
  MS=$(( (T1 - T0) / 1000000 ))
  TOTAL_MS=$(( TOTAL_MS + MS ))
  echo "    run $i: ${MS}ms"
done
AVG_MS=$(( TOTAL_MS / 5 ))
ok "Average latency: ${AVG_MS}ms over 5 runs"

# ─── 9. Node deps for apfel-ui ──────────────────────────────────────────────
echo ""
echo "  Installing apfel-ui dependencies…"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"
npm install --silent
ok "npm packages installed"

# ─── Done ───────────────────────────────────────────────────────────────────
echo ""
echo "  ─────────────────────────────────────────"
ok "All done! apfel is running."
echo ""
echo "  Start the UI:  npm run dev"
echo "  Server logs:   tail -f /tmp/apfel.log"
echo ""
