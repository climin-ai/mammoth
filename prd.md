# PRD — Project Mammoth

**Product:** Project Mammoth (codename) — Proactive, ambient, multimodal desktop AI companion that takes initiative without waiting for prompts or explicit goals\
**Sibling & Execution Loop:** Mothership Vibe ([climin-ai/mothership-vibe](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2Fclimin-ai%2Fmothership-vibe)) — Linux desktop AI coding agent\
**Repository:** Standalone repository (separate folder and repo; integrates with Mothership Vibe from Day 0)\
**Status:** v0.1 — MVP Product Requirements Document\
**Owner:** Climin AI · **Last updated:** 2026-12-26

## 1. Problem Statement

Today's AI agents fall into two reactive categories:

1. **Task-based coding agents** (Codex, Claude Code, OpenCode, Mothership Vibe) — powerful when given a prompt, but completely inert the moment a task finishes. They have no awareness of what happens between prompts.
2. **Persistent goal-based agents** — always-on workers that run loops toward an assigned objective, yet still require a human to define the goal, configure the schedule, and explicitly ask for help.

Neither paradigm delivers an **ambient, initiative-taking collaborator** that:

* understands the user's live world through native multimodal perception (vision, audio, and active coding context) without requiring a prompt or task queue,
* maintains a structured, persistent model of what the user is doing, where they are stuck, and what they care about across sessions,
* exercises strict judgment about **when to stay silent vs. when to step in**, using a graduated nudge ladder instead of noisy notifications, and
* loops seamlessly into an already-hardened coding agent (**Mothership Vibe**) whenever a proactive observation turns into real code execution.

**Project Mammoth** is that ambient layer: a standalone, local-first Linux desktop companion built in its own repository, engineered from Day 0 to observe, reason, guide proactively by voice or ambient cue, and delegate coding execution back to Mothership Vibe.

## 2. Target Users & Personas

### Persona 1 — The Solo Founder / Indie Builder (Primary v0.1 User)

* Builds across multiple repositories on Linux, often switching between coding, architecture, debugging, and planning.
* Wants an always-available co-pilot that notices when they have been staring at the same failing test or dirty diff for 15 minutes, offers a crisp spoken or visual nudge during a natural pause, and can hand the fix straight to Mothership Vibe.
* Cares about: zero friction (no prompt required), strict local privacy, hard camera/mic shutter control, low token burn, and zero notification spam.

### Persona 2 — The Deep-Focus Engineer

* Spends long uninterrupted blocks in an IDE, terminal, and browser; hates popups, Slack pings, or voice assistants that talk over calls or mid-thought coding.
* Wants an agent that defaults to silence, quietly logs context and prepares helpful briefs in the background, and only speaks when the expected value clearly outweighs the interruption cost.

### Persona 3 — The Vibe Coder / Guided Builder

* Builds apps conversationally and sometimes gets stuck without knowing the right technical question to ask.
* Wants a companion that can see their screen/workspace state and human reactions, proactively suggest the next step in plain language, and kick off a safe Mothership Vibe plan or session on approval.

## 3. Goals & Non-Goals

### Goals (v0.1 MVP)

* **G1 — Zero-prompt initiative:** Mammoth continuously maintains a live world model and initiates helpful nudges or conversations without waiting for a user prompt or assigned goal.
* **G2 — Multimodal-native, locally gated:** Uses native multimodal models (vision + audio in, low-latency voice out) for understanding and guidance, fronted by a zero-cost local gating layer (frame diffing + voice activity detection) so idle time consumes zero cloud tokens.
* **G3 — Respectful interruption policy:** Every candidate initiative passes an explicit salience and interruption gate (`Score = P(helpful) * Urgency - InterruptionCost`) and routes through a 3-tier ladder: **Silent Log**, **Ambient Cue**, or **Spoken Voice**.
* **G4 — Native floating companion UI:** Ships as a lightweight, frameless, translucent, always-on-top Linux desktop orb with 4 clear visual states and an instant hardware-closing privacy shutter hotkey.
* **G5 — Day-0 Mothership Vibe loop:** Connects to a local Mothership Vibe instance over its authenticated loopback API to fuse live coding context (active workspace, git diff, session status) and delegate approved coding actions into Vibe's sandboxed agent loop.
* **G6 — Local-first privacy & zero raw media retention:** No accounts, no cloud telemetry, secrets encrypted in the OS keyring; raw webcam frames and audio buffers stay ephemeral in memory and are never written to disk.
* **G7 — Self-calibrating feedback loop:** Implicitly tracks whether each nudge is engaged, dismissed, or ignored, adjusting category and time-window thresholds automatically.

### Non-Goals (v0.1 MVP)

* Replacing Mothership Vibe's coding tools, git worktrees, Force runtime, or bubblewrap/Landlock command sandbox (Mammoth delegates code execution to Vibe).
* Autonomous background file edits or shell execution without explicit user confirmation or Vibe handoff.
* Always-streaming raw 30 FPS video or continuous un-gated audio to cloud APIs.
* Cloud-hosted multi-user accounts, mobile apps, or Windows/macOS packaging (Linux desktop first; keep architecture portable).
* Storing raw video recordings or full audio transcripts permanently on disk.

## 4. Locked Architecture & Day-0 Mothership Vibe Bridge

Project Mammoth lives in its **own standalone repository** with its own `PRD.md`, `ARCHITECTURE.md`, `PLAN.md`, and XDG directories (`~/.local/share/project-mammoth`, `~/.config/project-mammoth`), while adopting Mothership Vibe's proven polyglot ownership model so code, contracts, and mental models stay aligned across both repos.

| Layer | Locked v0.1 Choice | Responsibility |
| :--- | :--- | :--- |
| **Desktop Shell** | **Tauri 2 (Rust)** | Frameless, transparent, `alwaysOnTop` floating orb window, system tray, global privacy shutter hotkey, OS keyring master key, and Go sidecar supervision. No business logic. |
| **Companion UI & Local Gate** | **React 19 + Vite + Tailwind + TypeScript** | 4-state floating orb + ambient nudge pill, local browser-side VAD (microphone) and low-FPS perceptual frame-diffing (webcam/screen), Web Audio playback. Talks only to Go on loopback. |
| **Shared Contracts** | **Zod schemas (`packages/shared`)** | Single source of truth for orb states, sensory delta payloads, nudge cards, feedback events, and Vibe Bridge payloads. |
| **Proactive Brain & DB** | **Go sidecar (`modernc.org/sqlite`, WAL + FTS5)** | Sole SQLite writer, world-model manager, salience & interruption gate, Mothership Vibe loopback client, encrypted provider key store, and LLM/Live-audio proxy. |
| **AI Model Layer** | **Climin AI Gateway + Native Multimodal Live/Realtime API** | Vision + context evaluation via OpenAI-compatible multimodal endpoints (matching Vibe's `ImagePart` pattern) plus Go-proxied bidirectional WebSocket streaming for low-latency voice replies. |

### Day-0 Integration Loop with Mothership Vibe

Mammoth runs standalone when Mothership Vibe is closed, and automatically upgrades to **Coding-Aware Mode** when a local Mothership Vibe instance is reachable:

1. **Context Ingestion (Mothership Vibe to Mammoth):** Mammoth's Go backend polls or subscribes to Mothership Vibe's loopback API (`/api/v1/workspaces`, `/api/v1/sessions`, `/api/v1/workspaces/{id}/diff`, `/api/v1/force/{id}`) using a user-configured or local bootstrap bridge. This gives Mammoth structured awareness of the active repo, dirty diffs, and recent agent runs without having to OCR the screen.
2. **Action Delegation (Mammoth to Mothership Vibe):** When Mammoth proactively spots an issue (e.g., a recurring error, an unaddressed diff risk, or a next slice in `PLAN.md`) and the user accepts the nudge, Mammoth hands off a structured intent to Mothership Vibe to open or continue a session, propose a Vibe Mode plan, or launch a Force run—preserving Vibe's folder jail, permission ruleset, and per-turn git snapshots.
3. **Shared Security Posture:** Both apps enforce loopback-only sidecars (`127.0.0.1`), exact `Host` checks, per-launch bearer tokens, and OS keyring master keys. Secrets never cross into TypeScript.

## 5. Core Features (v0.1 MVP)

### A. Floating Companion Shell & Privacy Shutter

* **A1. Frameless translucent orb:** Draggable, corner-dockable, `alwaysOnTop` Tauri 2 window that stays click-through when idle and never steals focus during typing.
* **A2. Four explicit visual states:**
  * **Paused / Privacy Shutter (Dim Gray):** Camera and microphone hardware tracks are closed; zero capture occurs.
  * **Observing (Subtle Breathing Ring):** Local gating active; zero cloud traffic unless a meaningful delta triggers evaluation.
  * **Ambient Nudge (Soft Pulse + Compact Pill):** Displays a 1-line proactive insight with quick actions (`Talk`, `Send to Vibe`, `Dismiss`); auto-fades after 15 seconds if ignored.
  * **Speaking / Conversing (Animated Waveform):** Active low-latency voice session with instant barge-in when the user speaks.
* **A3. Hard privacy controls:** Global shortcut (default `Ctrl+Shift+M`) and system tray menu immediately sever camera/mic streams and toggle the privacy shutter.

### B. Multimodal Senses & Local Zero-Cost Gating

* **B1. Webcam presence & state sampler:** Captures low-FPS frames (e.g., 0.2–0.5 FPS when idle), computes a local perceptual hash (`dHash`) diff, and only emits a compressed frame to Go when presence, posture, or scene changes significantly.
* **B2. Microphone & local VAD:** Runs lightweight voice activity detection locally to distinguish silence, direct user speech to Mammoth, and continuous background speech (e.g., phone/video calls) so Mammoth never interrupts a call.
* **B3. Optional screen context & Vibe fusion:** Uses Mothership Vibe workspace/diff telemetry as the primary zero-friction coding signal on Linux/Wayland, with opt-in on-demand screen snapshots when the user wants visual help outside the IDE.

### C. World Model & Episodic Memory (Go + SQLite)

* **C1. Three-layer local state:**
  * `mammoth_working_state`: Current focus, active workspace (from Vibe), detected user state (focused, stuck, away, on-call), and recent sensory summaries.
  * `mammoth_episodes`: Timestamped rolling summaries of key moments (FTS5-indexed) so Mammoth retains continuity across hours and days without keeping infinite live context.
  * `mammoth_profile`: User preferences, active projects, quiet hours, and communication style.
* **C2. Ephemeral media guarantee:** Raw image frames and PCM audio chunks are processed in memory and discarded immediately after evaluation; only compact text summaries are persisted to SQLite.

### D. Salience Engine & Interruption Gate

* **D1. Event-triggered + heartbeat evaluation:** Wakes the multimodal reasoning model only when a gated sensory delta or Vibe workspace event fires, or on a slow fallback reflection tick (configurable, default 3–5 minutes of active presence).
* **D2. Structured self-veto:** Every evaluation returns a strict JSON decision schema (`action: "no_action" | "silent_log" | "ambient_nudge" | "voice_speak"`, `confidence`, `urgency`, `category`, `message`, `suggested_vibe_prompt`). Default bias is `no_action`.
* **D3. Interruption cost scoring:** Go computes: `Score = (Confidence * Urgency) - InterruptionCost` where `InterruptionCost` increases dynamically during rapid typing, active calls, or recent nudges.
* **D4. Hard guardrails:** Configurable minimum cooldown between unprompted nudges (default 10 minutes), automatic downgrade from `voice_speak` to `ambient_nudge` during active typing or calls, and quiet-hours enforcement.

### E. Native Voice Interaction & Barge-In

* **E1. Go-proxied live audio/vision relay:** Exposes a loopback WebSocket (`/api/v1/mammoth/live`) that bridges audio and image frames between the orb webview and the configured multimodal Live/Realtime provider without exposing API keys to the frontend.
* **E2. Natural turn-taking:** Supports instant barge-in (stopping playback immediately if local VAD detects the user speaking) and seamless transition from an unprompted nudge into a short voice conversation.

### F. Implicit Feedback & Self-Calibration

* **F1. Outcome tracking:** Every nudge is recorded in `mammoth_nudges` with its outcome: `engaged` (user replied or clicked), `delegated` (sent to Mothership Vibe), `dismissed` (explicitly closed), or `ignored` (faded out).
* **F2. Adaptive thresholds:** Repeated dismissals or ignores in a category (e.g., break reminders vs. debugging hints) automatically raise that category's minimum score threshold in SQLite; engagement lowers it back toward baseline.

## 6. Key End-to-End User Flows

### Flow 1 — Proactive Coding Unblock (Mammoth + Mothership Vibe Loop)

1. User spends 12 minutes alternating between a failing build and a dirty diff in Mothership Vibe; webcam shows visible fatigue/staring, then user leans back and pauses.
2. Local gate detects the natural pause and sends a delta to Go; Go fuses the frame with Vibe's latest diff/session summary.
3. Salience engine scores high helpfulness + low interruption cost, emitting an **Ambient Nudge** pill (or soft voice cue): *"Looks like that Go migration lock has been tripping tests for a while—want me to queue a Vibe fix plan?"*
4. User says *"Yeah, send it to Vibe"* (or clicks `Send to Vibe`). Mammoth posts the structured prompt to Mothership Vibe's session API, and Vibe takes over safely inside its sandbox.

### Flow 2 — Call Suppression & Silent Prep

1. User joins a video call; local VAD detects sustained speech and webcam confirms active conversation.
2. Interrupt Gate raises `InterruptionCost` to maximum.
3. Mammoth notices a relevant note or workspace detail, logs it as `silent_log`, and holds it quietly until the call ends and a natural pause occurs.

### Flow 3 — Instant Privacy Shutter

1. User enters a sensitive workflow (passwords, private conversation) and presses `Ctrl+Shift+M`.
2. Rust notifies the orb webview and Go via `/api/v1/mammoth/shutter`; camera and mic tracks immediately stop, hardware LED turns off, and the orb switches to solid dim gray until manually resumed.

## 7. Security, Privacy & Trust Invariants

* **Local-only storage:** All world-model tables and feedback logs live in local SQLite under XDG data directories. No external telemetry or cloud sync.
* **Zero raw media persistence:** Webcam frames, screen snapshots, and audio streams are never saved to disk.
* **Secrets isolation:** Provider API keys are encrypted at rest (AES-256-GCM) with a master key stored in the OS keyring and handed to Go over stdin only.
* **Loopback enforcement:** All HTTP, SSE, and WebSocket endpoints bind strictly to `127.0.0.1` with exact `Host` validation and per-launch timing-safe bearer tokens.
* **Execution safety:** Mammoth never executes shell commands or writes project files directly in v0.1; all code mutations route through Mothership Vibe's permission ruleset, sandbox, and snapshot system.

## 8. v0.1 Delivery Milestones

| Milestone | Scope | Exit Criteria (Definition of Done) |
| :--- | :--- | :--- |
| **M1 — Floating Orb & Repo Scaffold** | Standalone repo setup (`packages/shared`, `apps/desktop`, `apps/web`, `apps/server-go`), Tauri 2 transparent `mammoth-orb` window, 4 visual states, tray menu, and global privacy shutter hotkey. | Orb launches on Linux desktop, stays on top without stealing focus, cycles all 4 states cleanly, and `Ctrl+Shift+M` toggles privacy shutter. |
| **M2 — Go Brain, SQLite World Model & Interrupt Gate** | SQLite migrations (`working_state`, `episodes`, `nudges`, `profile`), `/api/v1/mammoth/*` loopback API (HTTP + SSE), salience scoring, cooldowns, and call/flow suppression logic. | Unit-tested gate correctly routes simulated events to `no_action`, `silent_log`, `ambient_nudge`, or `voice_speak` with cooldown and feedback persistence. |
| **M3 — Local Senses & Day-0 Vibe Bridge** | Local webcam `dHash` sampler + Silero/WebRTC VAD in `apps/web`, Go client polling Mothership Vibe's loopback workspace/diff APIs, and first end-to-end proactive vision + coding nudges with `Send to Vibe` handoff. | Zero idle cloud calls when static/silent; real proactive nudge fires on a workspace stall and hands off cleanly to a Mothership Vibe session. |
| **M4 — Live Voice Replies & Self-Calibration** | Go-proxied bidirectional WebSocket (`/api/v1/mammoth/live`) to a multimodal Live/Realtime API, voice playback with instant barge-in, and implicit feedback threshold tuning. | User can hear a proactive voice check-in during a pause, interrupt mid-sentence, hold a natural multi-turn voice exchange, and see ignored categories quiet down automatically. |

## 9. Climin AI Gateway Pricing & Scoped API Access (Locked v1.0 · 2026-12-26)

Separate from standard Climin coding-hour plans (`Lite $12 – Max $99/mo`, untouched). Local `dHash` + VAD idle observing burns **$0** cloud tokens; only active evaluations and live voice sessions draw from the pool (hard 25%/week pacing cap, zero auto-overage).

| Plan | Price (USD) | Compute Pool | Weekly Cap | Includes |
| :--- | ---: | ---: | ---: | :--- |
| **Mammoth Lite** | **\$19 / mo** | 10,700 credits | 2,675 / wk | Est. ~2–3 active voice/vision hrs/mo\* · scoped `clm_live_` Bot API key (ZDR) |
| **Mammoth Pro** | **\$49 / mo** | 27,500 credits | 6,875 / wk | Est. ~6–8 active voice/vision hrs/mo\* · Boost low-latency voice · scoped Bot API key |
| **Vibe Bots Starter Bundle** | **\$39 / mo** | 8,700 Mammoth + 13,200 Sabretooth | Isolated | Saves \$9/mo · separate sub-buckets so loops never drain voice quota |
| **Vibe Bots Factory Bundle** | **\$109 / mo** | 23,400 Mammoth + 37,700 Sabretooth | Isolated | Saves \$19/mo · Boost voice + Boost reasoning |
| **Bot Top-Up Pack** | **\$20 one-time** | 11,200 credits | 60-day expiry | Optional escape hatch · exact micro-unit metering (`$0.000001`) |

\* *Beta calibration estimate; lock exact advertised hours after benchmarking the chosen live-voice provider's `$/min` rate.* Canonical spec: `Climin AI/docs/business/04-vibe-bots-pricing-v1.0.md`.

### Vibe Host Infrastructure (`BOT-15`–`BOT-18`)
- **API Key Wiring:** Scoped `clm_live_` Mammoth key lives encrypted in **Mothership Vibe → Settings → Bots & API Keys** (OS keyring + AES-256-GCM in Go); paired Mammoth calls models via Vibe Go's scoped proxy (standalone OS-keyring fallback when Vibe is absent).
- **On / Off Controls:** Independent **Off / Standby (`$0` idle) / Paused / Active** switch in Vibe Settings & Cockpit (defaults **Off**). Turning Off revokes grants, closes camera/mic tracks, advances privacy generation, and stops all cloud calls without affecting Sabretooth.
- **Meters & Top-Ups:** Vibe surfaces active-hour estimates, 25%/week pacing countdown, **Boost Voice** toggle (`Mammoth Pro`), and clean `429` capped state with optional `$20` Top-Up link (zero auto-overage).