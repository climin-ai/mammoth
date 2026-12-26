# Mammoth development plan

**Target · Linux v0.1** · [Architecture](./architecture.md) · [PRD](./prd.md) · [Vibe reference](./reference.md) · [Design](./design.md)

**Start with P0.1.** The first working integration is a read-only exchange between a real Vibe build and Mammoth. Establish that connection before building sensors, model calls or coding delegation. Every phase includes a Vibe check.

## How to work this plan

- **M** means a change in Mammoth. **V** means a change in Mothership Vibe under its own contribution rules and roadmap. **Both** requires a coordinated change or verification in both checkouts. A Vibe task here describes a dependency. It does not mean the feature already exists in Vibe.
- Start each phase by recording both revisions, local changes relevant to the test and the Vibe source being reused. Update the owning schema, consumer, tests and documentation together. For a Mammoth-only change, record the observable Vibe behavior that must stay unchanged.
- Work in ID order unless a task has independent prerequisites. Keep each box open until its stated behavior has been checked. A blocked platform change stays open even if a fixture passes. Complete each exit check before claiming the milestone.
- Use disposable workspaces, synthetic media and test accounts for development. Record whether evidence came from a fixture, two local processes, real desktop windows or an authorized live provider. Never copy private prompts, credentials, media or project diffs into test records.

| Phase | Depends on | Delivery checkpoint |
| --- | --- | --- |
| P0 · Platform connection | Existing preview and Vibe checkout | Paired read-only presence from real Vibe |
| P1 · Native shell | P0 | M1 · One bot, independent lifetime and shutter |
| P2 · Memory and decisions | P1 | M2 · Deterministic local initiative |
| P3 · Canvas and context | P2 | M3 · Text and workspace awareness |
| P4 · Perception and evaluation | P3 | M3 · Useful proactive signal without idle traffic |
| P5 · Approved execution | P3 and P4 | M3 · Verified coding handoff |
| P6 · Voice and feedback | P5 | M4 · Barge-in and bounded adaptation |
| P7 · Release checks | P6 | Linux v0.1 candidate |

### Existing baseline

- [x] **B.1 · M** Record the PRD, Vibe ownership rules, one-bot design and [visual reference](./docs/bot-reference.png).
- [x] **B.2 · M** Build a local React preview with four configurable looks and a voice ring. Verify the composer glow and delayed thinking orb in browser fixtures. These checks cover presentation only.

## P0 · Connect to Mothership Vibe from day zero

**Goal:** Prove the platform boundary with no camera, microphone, provider or project mutation.

- [ ] **P0.1 · Both** Create a compatibility record in `docs/compatibility.md`. Compare Vibe’s `AGENTS.md`, `languages.md`, `ARCHITECTURE.md`, API router, bootstrap and canvas sources with [architecture §1](./architecture.md#1-starting-point-and-first-integration). Record observed routes, private package constraints, missing operations and the matching Vibe task IDs.
- [ ] **P0.2 · Both** Build the existing preview and a baseline Vibe checkout. Open two disposable project folders as separate Vibe workspaces. Create a workspace-free Chat session and a Code session. Record selection changes, minimize/restore behavior and shutdown. Keep project data out of fixtures.
- [ ] **P0.3 · M** Add `packages/shared`, a minimal Go module and `cmd/mammoth-server`. Align workspace tooling and versions with Vibe, migrate the preview lockfile once and preserve a clean-checkout preview build. Keep desktop preview fixtures separate from production startup.
- [ ] **P0.4 · Both** Define bridge v1 in Vibe’s shared package. Export a versioned schema bundle and sanitized fixtures for hello, capabilities, presence, selection, expiry and revocation. Validate from Mammoth Go and TypeScript. Test malformed payloads, unknown versions, new launch IDs and event gaps.
- [ ] **P0.5 · Both** Review pairing and reauthentication with Vibe’s owner. Specify how a local peer proves its identity, where the user approves access, how grants expire and how revocation works. Test a wrong peer and a stale request. Document the decision before accepting real grants.
- [ ] **P0.6 · V** Add the restricted development adapter in Vibe Go, native window-state reporting and selected IDs from Vibe’s stores. Expose only presence and selection after consent. Verify the grant cannot access ordinary operator routes or submit actions.
- [ ] **P0.7 · M** Implement the Go connection client in `internal/vibe`. Pair, read a snapshot, follow ordered updates, discard stale events and reconnect with bounded backoff. Support either startup order. Keep the main Vibe bearer token out of Mammoth.
- [ ] **P0.8 · Both · Exit** Run both processes. Change workspace, clear selection, minimize, restore, revoke, restart and reconnect. Confirm Mammoth sees the right IDs, rejects stale access, runs locally when disconnected and creates zero sessions, turns and provider calls. Save a sanitized event trace.

## P1 · Native shell, host switching and privacy · M1

**Goal:** A single native bot survives the full Vibe window lifecycle.

- [ ] **P1.1 · M** Scaffold Tauri 2 in `apps/desktop/src-tauri`. Adapt Vibe’s supervision and keyring patterns. Start one Go sidecar, pass bootstrap material privately, handle late readiness and stop the child on Mammoth quit. Quitting Vibe must leave Mammoth alive.
- [ ] **P1.2 · M** Implement the loopback transport and `/state`, `/events`, `/shutter` contracts. Verify exact Host, allowed origins, per-launch authorization, bounded requests and SSE resync. Test wrong credentials and a previous launch token without writing either to logs.
- [ ] **P1.3 · Both** Package [the component exports](./apps/web/src/index.ts) independently of the preview. Consume a pinned build in Vibe without duplicate React runtimes or global styles. Check both themes, four looks, reduced motion, accessible names and the two-second activity delay.
- [ ] **P1.4 · V** Mount a single 64 px bot using Vibe’s existing workspace and canvas layout. Report readiness, release and visibility. Test navigation across Chat, Code, Vibe Mode and a screen without an active session. Keep drafts, focus and existing controls intact.
- [ ] **P1.5 · M** Build the transparent, frameless `mammoth-orb` HUD with a 96 px avatar in a 144 px area. Implement edge docking, monitor changes, drag versus click and click-through outside the bot. Remove the preview backdrop and URL state from native builds.
- [ ] **P1.6 · Both** Implement host generations, acknowledgement and expiry. Simulate rapid minimize/restore, delayed messages, an unfocused visible window and a crashed peer. A stale host must disappear before its replacement appears. Only deliberate activation may raise Vibe.
- [ ] **P1.7 · M** Wire tray and `Ctrl+Shift+M` to native controls and the capture owner. Start paused. Stop synthetic tracks, playback and queued work even if the Go child is unavailable. Require manual resume. Include unsupported shortcut handling in the Linux test notes.
- [ ] **P1.8 · Both · Exit** On Linux, demonstrate visible → minimized → closed → reopened with one bot, the same look and no unsolicited focus changes. Exercise paused, observing, nudge and conversation visuals using synthetic signals. Verify the shortcut from each host. Defer hardware proof explicitly to P4.

## P2 · Local memory and interruption policy · M2

**Goal:** Reproduce every decision with local fixtures and a controlled clock.

- [ ] **P2.1 · M** Define Zod contracts for activity, privacy generation, sensory delta, decision, nudge, feedback and health. Document field limits, errors, ordering and cancellation in `docs/api.md`. Run shared positive and negative examples through Go and TypeScript.
- [ ] **P2.2 · M** Implement XDG roots, SQLite migrations, WAL, FTS5 and a single Go writer. Document the tables in [architecture §7](./architecture.md#7-memory-privacy-and-recovery), retention defaults and deletion behavior in `docs/database.md`. Test first run, upgrade, rollback on failure and restart.
- [ ] **P2.3 · M** Build the working-state reducer and scoped episode retrieval. Expire stale evidence and isolate workspace histories. Test an empty profile, deleted workspace and retrieval after pruning. Verify FTS results disappear with deleted records.
- [ ] **P2.4 · Both** Replay P0 selection fixtures through the reducer. Change sessions while evaluation is pending, lose Vibe and reconnect with a new launch identity. Assert previous context cannot surface in the new destination.
- [ ] **P2.5 · M** Implement event coalescing, active-presence heartbeat and cancellation. Advance a fake clock through multiple 3–5 minute ticks with no new evidence. Assert the counting provider receives zero requests.
- [ ] **P2.6 · M** Validate strict model decisions. Implement scoring, ordered thresholds, cooldown and hard ceilings in Go. Test all four actions, invalid scores, explicit veto, typing, calls, quiet hours across midnight, absence and shutter during evaluation.
- [ ] **P2.7 · M** Implement `/signals`, `/feedback` and nudge lifecycle. Persist a single outcome per delivered nudge, expire ignored cues after 15 seconds and preserve the default ten-minute cooldown across restart. Cancellations must not train the profile.
- [ ] **P2.8 · Both · Exit** Replay a stall, an active call and a shutter event against the development bridge. Verify only permitted activity reaches each host, nothing triggers Vibe execution and restarting Mammoth restores safe state without replaying expired cues.

## P3 · Native canvas text and workspace context · M3, part 1

**Goal:** Deliver useful text inside Vibe before enabling voice or coding actions.

- [ ] **P3.1 · V** Extend the adapter with scoped context summaries derived from the selected workspace, session, diff, run and Force services. Return change counts, outcome categories and freshness. Exclude raw patches, credentials, drafts and unrelated sessions.
- [ ] **P3.2 · M** Implement bounded refresh and event resumption. Handle missing workspace, no Git repository, Chat without a workspace, stale run, access denial and unsupported Force. Verify no direct file reads or database sharing.
- [ ] **P3.3 · Both** Add versioned suggestion, text reply, acknowledgement, dismissal and expiry contracts. Distinguish a display-only message from an actionable proposal. Bind each to a stable ID, destination, selection revision and deadline.
- [ ] **P3.4 · V** Render Mammoth text and responses in the existing canvas using Vibe’s feed, composer and accessibility conventions. Keep input drafts and attachments untouched. Dismissal, display and restoring the window must never invoke `POST /chat`.
- [ ] **P3.5 · Both** Keep the conversation bound while minimized. When closed, hold only a fresh local suggestion. Test restoration, expired suggestions, a different active session, duplicate acknowledgements and a disconnected bridge. Require explicit destination choice where necessary.
- [ ] **P3.6 · Both** Route an explicit reply to Mammoth through the existing composer and return a fixture answer to the same conversation. Verify normal Vibe submissions still use the existing engine. Switch sessions mid-reply and prove another conversation never receives the answer.
- [ ] **P3.7 · Both · Exit** Inject a synthetic repeated build failure into a disposable workspace. Show one suggestion in the correct conversation. Dismiss it, ignore it and open the HUD in separate trials. Verify one bot, no floating text, no duplicate history entries and no agent run.

## P4 · Sensing and proactive evaluation · M3, part 2

**Goal:** Turn permitted local changes into a helpful suggestion without idle cloud traffic.

- [ ] **P4.1 · Both** Add separate opt-ins through Vibe’s existing settings for camera, microphone, one-shot screen context and remote evaluation. Record permission states in Mammoth. Test refusal, revocation, reconnect and startup without Vibe. No permission follows from pairing alone.
- [ ] **P4.2 · M** Implement low-rate camera sampling and dHash comparison in the Mammoth webview. Test unchanged frames, lighting changes, meaningful motion and a missing device. Bound compression and in-memory lifetimes. Verify a hidden HUD does not silently break capture.
- [ ] **P4.3 · M** Integrate local VAD and bounded audio buffers. Separate silence, direct interaction and possible calls conservatively. Verify sustained conversation suppresses all unsolicited interruptions. Add explicit one-shot Linux screen capture with cancel and permission-denied cases.
- [ ] **P4.4 · M** Implement Go provider adapters for explicit text replies and proactive evaluation. Add keyring-backed encryption, model capability checks, budget limits, timeouts and response validation. Start with a counting fake. Test absent keys, unavailable vision, malformed replies and model output containing attempted actions.
- [ ] **P4.5 · Both** Fuse authorized sensory changes with fresh Vibe summaries. Recheck privacy, consent and selection after every remote response. Verify repeating a build error plus a natural pause can produce a cue, while elapsed time or an unchanged diff alone cannot.
- [ ] **P4.6 · M** Exercise actual authorized devices on Linux. Close the shutter during permission prompts, sampling, upload and restart. Verify all tracks stop, streams close, late callbacks are discarded and no raw media reaches storage, logs or diagnostics.
- [ ] **P4.7 · Both · Exit** Run an idle observation across at least two configured heartbeat intervals and record zero provider calls. With approved test inputs, demonstrate a real proactive nudge, a silent call period and a fresh decision after the call. Record live provider evidence separately from mocked runs.

## P5 · Approved delegation to Vibe · M3, part 3

**Goal:** One explicit approval produces at most one intended Vibe operation.

- [ ] **P5.1 · Both** Define intent, approval, denial, receipt and status schemas. Include existing or new session, requested mode, workspace, reviewed prompt, expiry, selection revision and stable intent ID. Keep proposed code changes separate from informational replies.
- [ ] **P5.2 · V** Show the exact action and destination in the existing canvas. Support review, edit, accept and dismiss. Bind the final content to a short-lived approval. Invalidate it on target changes, prompt edits after approval, expiry or revocation.
- [ ] **P5.3 · V** Add durable deduplication and status lookup in Vibe Go. Resolve the approved session or create it once. Route the turn through the existing chat engine. Retain Vibe’s stream, permission requests, sandbox, folder restrictions, snapshots and plan review.
- [ ] **P5.4 · Both** Implement tracking in Mammoth Go. Distinguish pending, accepted, running, completed, denied, canceled, failed and unknown. Reconcile by intent ID after interrupted responses. Never automatically resend an uncertain write. Mark a nudge delegated only after acceptance.
- [ ] **P5.5 · V** Support a separately confirmed Force launch using Vibe’s own readiness, workspace and policy checks. Verify the ordinary fix-plan path never starts Force. A launch must never imply approval to apply or publish changes.
- [ ] **P5.6 · Both** Exercise concurrent clicks, stale prompts, wrong workspace, active session conflict, denial and disconnect immediately before and after dispatch. Count actual Vibe sessions and runs. Verify Vibe’s default Chat, Code and Vibe Mode permissions remain unchanged.
- [ ] **P5.7 · Both · Exit** Complete PRD flow 1 in a disposable repository. Reproduce a failing build, wait for a permitted cue, review the prompt, accept and observe one Vibe run. Repeat with denial and a closed Vibe. Confirm no unapproved changes. Record Vibe’s review and recovery behavior.

## P6 · Live voice, interruption and self-calibration · M4

**Goal:** Add optional spoken replies without creating another interface or weakening consent.

- [ ] **P6.1 · M** Define the authenticated `/live` WebSocket format, stream limits, turn IDs, cancellation and provider capability negotiation. Implement the Go relay and Web Audio playback. Test unavailable credentials, provider disconnect, silence and slow consumers.
- [ ] **P6.2 · Both** Keep capture in Mammoth. Adapt the current listening props to accept a numeric level for Vibe. Feed the HUD ring or Vibe composer glow according to host. Verify only one effect is active and no microphone stream or raw audio crosses the Vibe bridge.
- [ ] **P6.3 · M** Implement natural turn-taking and barge-in. Stop playback locally before waiting for remote cancellation. Discard late frames and measure interruption delay. Test switching hosts while speaking, user interruption, permission loss and shutter at every voice state.
- [ ] **P6.4 · Both** Match an explicit spoken response to one current reviewed proposal. Route uncertainty to Vibe for confirmation. Test background speech, partial recognition, generic assent, an expired proposal and a changed workspace. Keep Vibe tool and Force approvals separate.
- [ ] **P6.5 · M** Implement bounded adjustments by category and time window. Replay ignored, dismissed, engaged and delegated sequences. Verify adjustments persist, duplicate events do not bias them, hard limits never move and reset restores baseline.
- [ ] **P6.6 · Both · Exit** Demonstrate an opted-in, multi-turn spoken exchange, barge-in, visual continuity during minimize/restore and one authorized handoff. Disable voice and repeat through text. Prove repeated dismissals reduce interruptions and raw audio is absent from persistent records.

## P7 · Linux verification and release readiness

**Goal:** Establish which combinations of Mammoth, Vibe and Linux desktop environments actually work.

- [ ] **P7.1 · Both** Run paired clean builds at recorded revisions. Regenerate contract artifacts and check for drift. Exercise the supported Vibe version, an incompatible version, no Vibe and independent upgrades in both orders. Confirm unsupported versions stay local-only.
- [ ] **P7.2 · M** Package the Rust shell, production web assets, Go sidecar and required local sensing assets. Reuse Vibe’s Linux packaging conventions where appropriate. Verify clean install, upgrade, migration recovery, removal and user-data preservation in isolated test environments.
- [ ] **P7.3 · Both** Test Linux Wayland and X11 where available, including monitor scaling, edge docking, focus, click-through, keyboard access, reduced motion, shortcut registration, suspend/resume and tray availability. Document unsupported behavior and safe fallbacks.
- [ ] **P7.4 · Both** Measure idle CPU, memory, provider traffic, event volume, reconnect time and voice interruption delay. Record hardware and test duration. Verify zero cloud calls during unchanged idle periods and no duplicate windows, orphan sidecars or runaway retries.
- [ ] **P7.5 · Both** Review permissions, storage and diagnostic redaction with synthetic markers. Test keyring failure, revoked access, app crashes, stale grants, data deletion and interrupted handoffs. Verify the shutter works independently of the bridge and provider.
- [ ] **P7.6 · Both · Exit** Run the acceptance matrix below on the candidate builds. Record open limitations, supported versions and rollback instructions. Update README, architecture, design, compatibility notes and the plan together. Keep any unverified gate open.

## Acceptance matrix

| PRD coverage | Demonstration | Required evidence |
| --- | --- | --- |
| G1, G3 · Initiative and restraint | Repeated failure, pause, cue, cooldown, quiet hours and call suppression | Timed decisions with reasons and observed delivery counts |
| G2 · Local gate | Static scene, silence, unchanged workspace, then one meaningful change | Provider request counts split by idle and active intervals |
| G4 · One bot | Canvas, minimized HUD, closed HUD and restored session | Linux window trace, focus checks and screenshots with synthetic data |
| G5 · Vibe loop | Pair, revoke, re-pair, accept, dismiss, deny and interrupt a handoff | Both revisions, selection trace and Vibe session/run counts |
| G6 · Privacy | Shutter during capture, playback and provider work, then restart | Track state, closed streams, storage and redacted log inspection |
| G7 · Adaptation | Repeat negative feedback, then engagement and reset | Threshold history by category and time bucket with guardrails intact |
| M4 · Voice | Opt in, speak, interrupt, switch hosts and disable voice | Measured stop delay, discarded late frames and text fallback |

## Verification record

The current preview supports `npm ci` and `npm run build` from `apps/web` and the [visual checks in design.md](./design.md#preview-and-verification). Keep this section current after the workspace migration. Once the corresponding modules exist, run Go tests and vet in each changed Go module, Rust formatting and tests in each changed Tauri crate, and component and contract tests in the owning workspace. Vibe currently provides `pnpm check:languages`, `pnpm typecheck`, `pnpm test:shared` and `pnpm test:web`. Run the suites relevant to each change and record any skipped checks.

Use one record per task in the change description or linked verification notes.

```text
Task ID and date
Mammoth revision and Vibe revision, including relevant local changes
Platform source reused and contract version
Environment and evidence type
Checks run, expected result and observed result
Sanitized evidence location
Unverified cases, blockers and next task
```
