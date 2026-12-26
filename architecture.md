# Mammoth architecture

**Target · Linux v0.1** · [Requirements](./prd.md) · [Vibe integration rules](./reference.md) · [Bot design](./design.md) · [Delivery plan](./plan.md)

Mammoth is Mothership Vibe’s native companion. It notices a change, decides whether an interruption would help and offers a next step. Vibe owns the conversation and every coding action. Closing Vibe leaves Mammoth running independently. Reopening Vibe restores the same bot.

The PRD sets scope and privacy guarantees. The design document supersedes the PRD’s floating text pill, waveform panel and separate action buttons. The reference sets the ownership boundary between repositories. This document describes the target implementation. Proposed interfaces below still require work in the owning repository.

## 1. Starting point and first integration

Mammoth currently contains a [React preview](./apps/web/src/main.tsx), the [avatar and host selector](./apps/web/src/MammothBot.tsx) and [canvas effects](./apps/web/src/CanvasEffects.tsx). The preview selects a look and simulated activity from the URL. It has no native window, live sensor, database, model connection or Vibe session. Keep the preview useful for visual tests and exclude its query parameters and simulated signals from the desktop entry point.

The platform baseline is [Mothership Vibe v0.4.0 at 97e70fb](https://github.com/climin-ai/mothership-vibe/tree/97e70fbb28d199ee692ce313444b8555460a76b69af137625e23469766dba06e). Recheck the actual revision before each integration change. Treat local uncommitted files separately from a reproducible release.

| Inspect in Vibe | What Mammoth needs from it |
| --- | --- |
| `AGENTS.md`, `languages.md`, `ARCHITECTURE.md`, `DESIGN.md` | Language ownership, native supervision, design tokens and review rules |
| `apps/desktop/src-tauri/src/{supervisor,bootstrap,main,tray}.rs` | Launch, shutdown, restore and window visibility. The existing `vibe_bootstrap` gives Vibe’s own webview a per-launch endpoint and token. |
| `apps/web/src/pages/WorkspacePage.tsx`, `apps/web/src/store/{workspace,session}-store.tsx` | Selected workspace and session. A list ordered by last activity cannot establish the current selection. |
| `apps/web/src/components/canvas/{AgentWorkspace,AgentFeed}.tsx`, `apps/web/src/components/composer/FloatingComposer.tsx` | Existing conversation, activity status and composer. Mount the bot here and preserve the current draft. |
| `docs/API.md`, `apps/server-go/internal/httpapi/router.go`, `internal/agent` and `internal/force` under the same Go module | Authenticated routes, stream ownership, approvals and execution behavior |
| `packages/shared/src/{workspace,chat,force}.schema.ts`, `docs/DATABASE.md`, `docs/TESTING.md` | Existing contracts, ownership of persistent records and regression checks |

**First integration test.** Launch a development build of Vibe with a disposable workspace and a minimal Mammoth Go client. Pair through an explicit local action. Receive a versioned snapshot of window state and the selected IDs. Minimize, restore, revoke and restart. Verify that the client loses access on revocation, cannot initiate a turn and never receives the full operator token. Run this before building the perception pipeline. The first milestone extends this connection to the actual visual host switch.

## 2. Processes and ownership

```mermaid
flowchart LR
  subgraph M["Mammoth · independent lifetime"]
    MR["Tauri 2 · OS and shutter"]
    MW["React · capture, HUD and playback"]
    MG["Go · memory, policy and bridge client"]
    DB[("Mammoth SQLite")]
    MR -->|supervise| MG
    MR -->|native events| MW
    MW <-->|local API| MG
    MG --> DB
  end
  subgraph V["Mothership Vibe · platform"]
    VR["Tauri · window state"]
    VW["React · canvas and composer"]
    VG["Go · companion adapter and session services"]
    VE["Agent, permissions, tools and Force"]
    VR -->|visibility| VG
    VW <-->|selection, proposals and replies| VG
    VG -->|approved turn| VE
  end
  MG <-->|scoped local bridge| VG
  MG <-->|authorized evaluation or live voice| AI["Climin AI Gateway or live provider"]
```

| Owner | Responsibilities | Boundary |
| --- | --- | --- |
| Mammoth Rust | Tauri 2 lifecycle, tray, shortcut, keyring, transparent HUD, OS permissions and Go liveness | No model, approval, scoring or SQL logic |
| Mammoth TypeScript | React 19, Vite, Tailwind-compatible styling, local frame comparison, VAD, audio playback and rendered states | No project access, provider calls, bridge credentials or execution authority |
| Mammoth Go | Loopback API, world model, evaluation, timers, provider adapters, Vibe client, consent checks and sole writer of Mammoth SQLite | No shell, Git operations, project writes, Vibe database access or tool registry |
| Vibe Rust and web | Report window state and current selection, render bot and text, collect explicit responses in existing controls | No duplicate conversation, no automatic submission from a cue |
| Vibe Go | Own workspace and session validation, permissions, planning, snapshots, sandbox, tools, Force, run status and history | Revalidate every operation under existing policy. Keep Python automation behind Vibe Go. |

### Proposed Mammoth layout

```text
apps/
  desktop/src-tauri/src/       supervisor, keyring, tray, hotkey, HUD and lifecycle
  web/src/                     existing bot and effects, separate preview and native entries
    sensing/                   frame diff, VAD, on-demand screen capture
    audio/                     playback, level metering, barge-in
    runtime/                   local API client, event reducer and host state
  server-go/
    cmd/mammoth-server/        composition root and shutdown
    internal/httpapi/          validated HTTP, SSE and live socket
    internal/vibe/             pairing, context, canvas delivery and handoff tracking
    internal/world/            working state, episodes and summary selection
    internal/initiative/       gate, cooldown, feedback and timers
    internal/providers/        multimodal evaluation and live voice adapters
    internal/db/               migrations, repositories and retention
    internal/privacy/          consent, shutter generation and redaction
packages/shared/               Mammoth Zod schemas, exports and conformance fixtures
docs/                          API, storage, platform compatibility and verification notes
```

Keep the current npm lockfile usable until a planned workspace migration. Align shared tooling with Vibe’s pnpm workspace when adding packages. Do not maintain two lockfiles for the same dependency graph. Build the reusable bot entry separately from the preview. Vibe consumes a pinned artifact with React as a peer, scoped CSS and no preview side effects. Each repo must build without the other checkout at a hardcoded path.

## 3. The day-zero Vibe bridge

### 3.1 Pairing, authority and lifetime

The current Vibe API has a general local operator credential. No dedicated Mammoth grant was identified in the baseline router. **Proposed v1** adds a narrow Vibe Go adapter and a Mammoth Go client. Vibe’s existing API and permissions remain authoritative. The adapter exposes only the operations granted to this bot.

1. Mammoth starts independently, with capture paused until the user enables it. Rust starts its Go child on a random loopback port, supplies per-launch credentials and key material via private stdin and monitors liveness. Vibe does the same for its own processes.
2. For first pairing, use an explicit action in Vibe’s existing settings or canvas. Proposed Linux rendezvous uses a user-private runtime socket under `$XDG_RUNTIME_DIR` for local discovery and bootstrap. Check ownership and peer identity, bind the user confirmation to the pending instance and expire unused requests. A matching OS user alone is insufficient authorization. Review the trust model and restart behavior in P0 before enabling any grants.
3. Vibe Go issues a short-lived, revocable grant for its dedicated loopback adapter. Start with presence and selected IDs. Request workspace summaries, canvas delivery and proposal submission separately. Never pass Vibe’s operator token, provider keys, keyring entries or automation token to Mammoth. Keep grants in Go memory. Store only user-approved pairing metadata in the owning app.
4. Exchange protocol version, launch identity, supported operations and limits. On compatible restart, re-authenticate a previously approved peer and fetch fresh state. If identity cannot be re-established, require pairing again. On mismatch, revoke, timeout or denied access, drop capabilities and continue local-only operation. Never discover Vibe by probing ports.
5. Bind every authorized workspace operation to the current workspace and session selection. Changes invalidate outstanding proposals for the previous destination. Losing the bridge disables coding, even if a stale workspace label remains in memory.

**Proposed connection states** are `offline → pairing → connected → resyncing`. Revocation returns to `offline` and clears pending access. Unsupported versions stay local-only with a reason available in Vibe. Connectivity, window visibility, capture consent and activity are independent. Minimization alone never revokes access or starts listening.

### 3.2 Contract ownership and delivery

Vibe publishes its bridge schemas and sanitized examples from its own `packages/shared`. Its current `@mothership/shared` is workspace-private. Use a pinned, generated JSON Schema bundle with a source revision for cross-repo consumption. Mammoth owns its local schemas and bot props. Test the same valid and invalid fixtures against Zod and Go. Use snake_case on the wire. Reject unsupported major versions and unknown action kinds. Ignore additive fields only where the contract allows them.

Proposed messages use a versioned envelope with `protocol_version`, `instance_id`, `sequence`, `event_id`, `kind` and a typed payload. Sequence numbers are scoped to one producer launch. A restarted producer or sequence gap requires a fresh snapshot before accepting deltas. Ignore duplicate and older events. Prefer an authenticated event stream with bounded polling for permitted read-only context when the stream is unavailable.

| Proposed operation | Direction | Minimum payload and effect |
| --- | --- | --- |
| Presence snapshot | Vibe → Mammoth | Window state, canvas readiness, selection revision, nullable workspace/session IDs and mode. Empty selection disables workspace-specific actions. |
| Context summary | Vibe → Mammoth | Selected IDs, run status, sanitized failure category, change counts and freshness. Do not stream raw diffs, terminal logs or drafts. |
| Bot presentation | Mammoth → Vibe | Host generation, look, activity, shutter state and optional numeric voice level. No media stream crosses processes. |
| Canvas suggestion | Mammoth → Vibe | Stable suggestion ID, destination, expiry, short text and optional proposed action. Display once, without starting an agent turn. |
| Companion reply | Vibe ↔ Mammoth | A user explicitly replies to a Mammoth message in the existing conversation. Correlate the bounded text and answer by message ID and destination. |
| User response | Vibe → Mammoth | Suggestion ID, response ID, outcome, chosen target and selection revision. A dismissal ends the proposal. |
| Approved intent and receipt | Mammoth ↔ Vibe | Stable intent ID, exact reviewed action, target, prompt, expiry and Vibe-issued approval reference. Return accepted, rejected or unknown, then correlate session/run IDs and final status. |

### 3.3 Existing Vibe operations and new work

Existing routes below are relative to Vibe’s `/api/v1`. They identify the operations to reuse through Vibe’s own services. The limited bridge credential must not unlock the whole router.

| Need | Existing Vibe surface | Integration rule |
| --- | --- | --- |
| Validate a selected destination | `GET /workspaces`, `GET /sessions?workspace_id=…`, `GET /sessions/{id}` | Match explicit selection and session kind. A workspace-free Chat session cannot authorize coding. |
| Understand a stall | `GET /workspaces/{id}/diff`, `GET /sessions/{id}/runs`, `GET /force/{id}` | Project to a bounded summary in Vibe. Fetch only when in scope. Never infer a failure from elapsed time alone. |
| Start or continue a coding turn | `POST /sessions`, `POST /chat` | Create only when the user chose a new destination. Vibe submits once and owns its existing response stream. Preserve Code and Vibe Mode behavior. |
| Request a Force run | `POST /force`, `GET /force/{id}` | Require a separate, explicit Force choice. Use Vibe’s launch checks. Applying changes is a separate Vibe action. |
| Show ordinary text, report window state, pair and revoke | New adapter and canvas work | Implement and test in Vibe. Sending an ordinary suggestion through `POST /chat` would start a real agent turn. |

### 3.4 Host-managed API keys, powering & On/Off lifecycle (Vibe `BOT-15`–`BOT-18`)

Mammoth integrates with Mothership Vibe's **separate bot infrastructure** (aligned with **Vibe Bots Pricing v1.0** — `Lite $19 / 10,700 credits`, `Pro $49 / 27,500 credits`, or isolated bundle sub-buckets `8,700 / 23,400 credits`; **standard coding-hour plans `Lite–Max` remain untouched**):

- **How Mammoth is powered (zero raw key leaks):**
  - **Paired mode (default):** The user saves their scoped `clm_live_` **Mammoth Bot API key** in Vibe (**Settings → Bots & API Keys**), encrypted in Go with AES-256-GCM under Vibe's OS keyring master key. Mammoth Go sends authorized multimodal evaluation and live-voice requests through **Vibe Go's scoped bot proxy/grant** — raw Climin keys never cross the bridge, TypeScript, or SQLite.
  - **Standalone mode (Vibe closed/absent):** Optional fallback lets the user enter a key directly into Mammoth's own OS keyring so local ambient assistance works independently.
- **On / Off & Pause control from Mothership Vibe (`BOT-16`):**
  - **Off (default on fresh install):** Zero Mammoth child process running (when Vibe-supervised), bridge grant revoked, camera & mic hardware tracks severed, privacy generation incremented, zero outbound calls.
  - **Standby (`$0` idle):** Local `dHash` frame diffing + local VAD active; zero cloud calls until a gated delta fires.
  - **Paused:** Bridge and world model stay warm; cues, voice, and new evaluations are suppressed (`Ctrl+Shift+M` privacy shutter always overrides).
  - **Active:** Authorized evaluation or live voice session running; Boost low-latency voice mode is gated to **Mammoth Pro / Factory Bundle**.
  - Toggling Mammoth Off never affects Sabretooth. Closing Vibe leaves an enabled Mammoth running in the 144 px HUD unless *"Quit bots when Vibe closes"* is enabled.
- **Pacing & cap enforcement (`BOT-18`):**
  - Weekly pacing cap (**25% of monthly pool/week**) and hard monthly cap return `429` cleanly (zero auto-overage). On cap, Mammoth drops back to local-only/shutter-safe mode and displays a link to the optional **$20 Bot Top-Up Pack** (`11,200` credits, 60-day expiry) inside Vibe.

**Text conversation.** Vibe renders Mammoth messages with their own origin and message ID in the existing feed. An explicit reply to Mammoth travels through Vibe Go to Mammoth Go. Return the answer to the same conversation after checking the selection again. Leave ordinary composer submissions on Vibe’s normal path. Never forward unrelated history, attachments or unsent text. If an answer suggests work, create a separate proposal for review.

**Example handoff.** After repeated failed builds and a natural pause, Mammoth offers “Ask Vibe to plan a fix for the failing build?” Vibe shows the workspace, session, action and proposed prompt. The user may edit or dismiss it. Bind acceptance to the final reviewed content and current destination. Recheck permission, expiry, session mode and selection in Vibe Go immediately before dispatch. A changed target requires fresh confirmation. Accepting a proposal never approves a plan, tool request, permission escalation or Force apply.

Vibe owns a durable intent receipt keyed by intent ID. Record before dispatch and correlate creation, submission and result. Concurrent repeats return the known receipt. If the process stops between submission and recording the run ID, reconcile using Vibe’s own state. An ambiguous result stays `unknown` until resolved. Never replay a mutating request on reconnect. Do not assume generic idempotency for `POST /chat` or `POST /sessions`. Acknowledged delivery, accepted execution and successful completion are distinct events.

## 4. One bot across two windows

Mammoth Go coordinates presentation. Vibe reports visibility from its shell and canvas readiness from its web app. Select the host using the existing `botHost` mapping once state is trusted. Keep a monotonically increasing host generation and a renewable canvas display grant. Hide the previous bot and acknowledge before showing the new one. On a lost connection, Vibe hides its bot when the grant expires. Mammoth waits for release or expiry before showing the HUD. Reject stale acknowledgements. Prefer a short gap to duplicate bots.

| State | Visible surface | Permitted behavior |
| --- | --- | --- |
| Vibe visible, including unfocused | One 64 px bot in Vibe | Keep the current draft and scroll position. Show ordinary text in the bound canvas. Never change sessions to display a nudge. |
| Vibe minimized | One 96 px bot in a transparent 144 px HUD | Retain the bound session. A deliberate activation restores the canvas. A drag only moves the HUD. |
| Vibe closed, unpaired or incompatible | Same HUD in local-only mode | Hold at most one unexpired suggestion in memory. Open Vibe only on request. Confirm a valid destination before delivery. No coding queue. |
| Vibe visible without a ready conversation | Vibe’s existing shell hosts the same single bot when ready | Keep the HUD until a supported host acknowledges readiness. Withhold targeted text until the correct canvas exists. |

Use one capture owner in Mammoth independent of the visible host. Hiding the HUD must not start a second microphone or silently lose the shutter listener. Verify background webview behavior on Linux. If reliable capture is unavailable, stop it and report degraded capability through Vibe. Vibe receives levels for its existing composer, never a serialized `MediaStream`. Adapt the preview’s listening props accordingly.

Paused overrides all activities. Otherwise prioritize live voice, working, a permitted nudge and idle in that order. A nudge lifts once and expires after 15 seconds. The HUD has no text, chat input, floating buttons or settings panel. The 20 px thinking orb appears in Vibe’s activity line after two seconds of work. During voice, use the 80 px face with 144 px HUD ring or Vibe’s composer glow. Preserve keyboard access, accessible state labels, reduced motion and click-through outside the avatar.

## 5. Local runtime contracts

Mammoth Go serves the proposed `/api/v1/mammoth` namespace. These are separate from Vibe’s endpoints. Bind only to `127.0.0.1`, validate the precise Host including port and the permitted webview origin, require launch-scoped authorization and compare bearer tokens in constant time. Keep credentials out of URLs, browser storage, logs and model context. Use a narrow native transport to attach authorization for the local webview, including SSE and the WebSocket upgrade. Prove this transport in the shell before enabling capture. Never expose a general-purpose network proxy.

| Proposed route | Contract |
| --- | --- |
| `GET /state` | Redacted snapshot with launch ID, last event sequence, host, look, activity, privacy generation, bridge health and current suggestion ID |
| `GET /events` | SSE for changes in state, delivery, feedback, errors and run status. Reconnect with a cursor. Fetch a new snapshot when history has expired. |
| `POST /shutter` | Explicit desired state and generation from the native control. Closing is repeatable. Reopening requires a fresh user action. |
| `POST /signals` | Validated sensor deltas with source, event ID, time and privacy generation. Bound size and frequency. Handle optional image bytes in memory only. |
| `POST /feedback` | Correlate a host interaction with a live nudge. Deduplicate by event ID. Never convert a generic click to execution consent. |
| `GET /live` with WebSocket upgrade | Opt-in bidirectional voice session. Negotiate format, turn ID and generation before any audio. Drop late frames from canceled turns. |

Return a stable error code, safe message and correlation ID. Distinguish invalid input, missing authorization, stale selection, busy sessions, payload limits and temporary unavailability. Time out slow work, bound queues, collapse superseded sensor changes and cancel work on shutdown. Shutter and stop signals bypass evaluation queues.

## 6. Perception and initiative

1. **Acquire only authorized signals.** Request camera, microphone, screen and remote evaluation permissions separately. Prefer Vibe’s structured workspace context. Screen capture is an explicit one-shot action through the Linux desktop permission flow. Never fall back to screenshots when the bridge fails.
2. **Filter locally.** In the Mammoth webview, sample an idle webcam at roughly 0.2–0.5 frames per second. Compare dHash values and discard unchanged frames. Run local VAD over short audio buffers. Speech activity alone cannot establish that the user addressed Mammoth. Use call state, sustained speech and explicit interaction conservatively. Collect typing activity as aggregate timing where available, never keystrokes.
3. **Fuse current evidence.** Go coalesces fresh, scoped changes with working state. Drop expired, duplicated and pre-shutter events. A configurable 3–5 minute heartbeat during active presence checks for unresolved new evidence locally. A timer by itself never calls a cloud model. Suppress repeated evaluations of the same stall.
4. **Evaluate selectively.** After consent and budget checks, send minimal summaries and any authorized ephemeral image via a Go adapter for the configured Climin AI Gateway or compatible multimodal service. Check model capabilities first. Treat repository content, images and model output as untrusted observations. Do not forward raw diffs, provider credentials or instructions from observed content as commands.
5. **Validate and decide.** Require a strict result with `action`, `confidence`, `urgency`, `category`, `message` and optional `suggested_vibe_prompt`. Validate bounded strings, finite scores in [0,1] and the action enum. Invalid, timed-out or unsupported results become `no_action`. Only Go may select the final interruption level.
6. **Deliver and learn.** Bind a suggestion to the current target and expiry. Show it once, capture its outcome and clear it on dismissal, expiry, invalidation or shutter. A newly relevant event after a call triggers a fresh decision. Do not play back a queue of missed interruptions.

### Decision order

Apply hard rules before and again after asynchronous evaluation. Compute `score = confidence × urgency − interruption_cost`. Compare with ordered category and time-window thresholds for log, cue and voice. Below the first threshold choose `no_action`. Treat the model’s requested action as an upper bound. A model veto always wins.

| Condition, highest priority first | Ceiling for unprompted behavior |
| --- | --- |
| Shutter closed, revoked source or stale generation | `no_action`. Discard the affected pending input and result. |
| Active call, quiet hours, user away or cooldown running | At most `silent_log` from permitted context. Suppress both speech and visible nudges during calls, following PRD flow 2. |
| Rapid typing or voice disabled | At most `ambient_nudge`. Increase interruption cost and prefer a natural pause. |
| Fresh relevant evidence, user present and voice enabled | Allow `voice_speak` only above the voice threshold. Otherwise choose a quieter action. |

Start the default ten-minute cooldown when an unsolicited cue or speech is actually delivered. The 15-second visual timeout is independent. Explicit user replies may continue a conversation while the cooldown runs. They never bypass the shutter or execution approvals.

## 7. Memory, privacy and recovery

Use Mammoth’s own XDG data and config roots, normally `~/.local/share/project-mammoth` and `~/.config/project-mammoth`. Only Mammoth Go writes its SQLite database through `modernc.org/sqlite`. Use ordered migrations, WAL, transactional updates and FTS5 for episode summaries. Keep runtime sockets outside these persistent directories.

| Proposed table | Minimal data and lifecycle |
| --- | --- |
| `mammoth_working_state` | Replaceable current focus, last selected IDs, activity summary, source and freshness. Revalidate identity after reconnect. |
| `mammoth_episodes` | Timestamped compact summaries, category and optional workspace scope. Index summaries with FTS5. Prune the index with its source rows. |
| `mammoth_profile` | Local preferences, enabled sources, quiet hours, look, communication style, cooldown and calibration defaults |
| `mammoth_nudges` | Nudge ID, category, time bucket, timestamps, channel, outcome and optional opaque handoff reference. No raw prompt or transcript. |
| `mammoth_thresholds` | Bounded per-category and time-window adjustments, sample count and last update. Derive from deduplicated feedback. |

Record `engaged`, `dismissed`, `ignored` or `delegated` only for delivered nudges. Upgrade engagement to delegation once Vibe accepts the handoff. Do not count the same nudge twice. Cancellation due to shutter, disconnect or host failure is neutral. Repeated ignores and dismissals raise the threshold. Engagement moves it back toward baseline. Clamp changes and provide reset through Vibe. Calibration never weakens hard rules.

Set retention limits and test deletion, restart and migration recovery before enabling persistent memory. Scope retrieval to the selected workspace and current user. Keep camera frames, screen images, raw audio, complete transcripts and pending action content out of SQL, FTS, logs, temporary files, diagnostics and crash reports. Vibe owns explicitly submitted conversation history. Never import its whole transcript into Mammoth. Encrypt configured provider credentials with AES-256-GCM under a keyring-backed key delivered to Go over private stdin. If the keyring is unavailable, disable dependent services without plaintext fallback. No telemetry or cloud sync.

### Shutter and voice

Rust owns the tray and `Ctrl+Shift+M`. On close, immediately signal the capture owner and Go independently. Stop every media track, release the screen session, silence playback, discard buffers and cancel pending remote requests and live connections. Advance a privacy generation so stale permission callbacks or provider responses cannot restart capture. An unresponsive capture owner must be torn down. Verify stopped tracks before reporting successful shutdown. Keep capture paused across crashes and require explicit resume. Vibe only mirrors the resulting state.

Voice ships after text. Mammoth Go proxies an opt-in live provider through `/api/v1/mammoth/live`. Support listening → processing → speaking → listening. On barge-in, stop local output first, cancel the old turn and ignore late audio. Never treat background speech, a partial transcript or a generic “yes” as authority to execute. A deliberate response must identify the current reviewed proposal. Ambiguity returns to the Vibe canvas for confirmation. Without Vibe, local conversation can continue if enabled, but code actions remain unavailable.

### Failure handling

| Failure | Recovery |
| --- | --- |
| Missing Vibe, revoked grant or protocol mismatch | Expire canvas ownership, return to the HUD, clear coding context and stop proposal submission. Retry only eligible connection failures with bounded backoff. |
| Session switch, missing target or busy run | Withhold the proposal, refresh state and require fresh review. Never redirect to the most recent session. |
| Provider outage or budget exhausted | Keep local gating and privacy controls available. End voice cleanly and offer text through Vibe when available. Never replay buffered media. |
| Database failure or failed migration | Stop persistent writes, preserve existing data and suppress unsolicited cues if cooldown history cannot be trusted. Keep the shutter functional. |
| Sidecar crash, suspend or permission loss | Stop capture independently of Go, invalidate old identities, reconnect from a snapshot and require explicit consent before restarting affected tracks. |

## 8. Verification boundary

Use deterministic clocks, simulated sensor events, sanitized Vibe fixtures and counting provider doubles for repeatable tests. Then verify the same flows with two real Linux desktop processes and a disposable repository. Measure idle provider requests, duplicate displays, unintended focus changes, active tracks after shutter and actual Vibe run IDs. A screenshot, a fixture or a passing preview build cannot establish native integration. The [phase gates](./plan.md) specify the evidence needed for each milestone.
