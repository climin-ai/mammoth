# Mammoth development reference

**[Mothership Vibe](https://github.com/climin-ai/mothership-vibe) is Mammoth’s core platform.** Build Mammoth as Vibe’s native bot from day one. Every milestone starts with a review of the relevant Vibe code and ends with a check that the two products still work together.

The [Mammoth PRD](./prd.md) defines the companion experience. This reference defines how to develop it alongside Vibe. The native integration is a design goal. The bridge still needs to be built.

## What belongs where

**Mammoth and [Sabretooth](https://github.com/climin-ai/sabretooth) are sibling bots built for Mothership Vibe.** Both belong in Vibe’s existing canvas and follow the same [UI component and host conventions](./design.md). Mammoth’s blue Clover offers help when the moment is right. Sabretooth’s amber Cat follows an explicit Goal Contract, tracks budgets and verifies results. Keep their identities, state and permissions separate. Neither bot depends on the other to work.

Mammoth has its own repository, Linux desktop process and local data. It owns the orb, privacy shutter, sensory input, memory, interruption decisions, voice and feedback. It can keep helping when Vibe is closed.

Vibe owns workspace and session identities, coding plans, tools, approvals, sandboxing, Git snapshots, worktrees and Force runs. **All coding actions go through Vibe.** Mammoth never runs project commands, edits project files or opens Vibe’s database directly. If Vibe disconnects, disable coding actions and keep the companion available.

## Start each feature from Vibe’s source

Open the [Vibe repository root](https://github.com/climin-ai/mothership-vibe) alongside Mammoth. Read Vibe’s `AGENTS.md`, `languages.md` and `ARCHITECTURE.md`, then inspect the relevant implementation and tests. Use the same stack, language boundaries and compatible dependency versions. Reuse an existing component, schema or service before building another one.

| Vibe source | How Mammoth uses it |
| --- | --- |
| `apps/desktop/src-tauri` | Follow Tauri 2 and Rust patterns for windows, tray, shortcuts, keyring and sidecar supervision. Keep decisions in Go. |
| `apps/web` and `DESIGN.md` | Use React 19, TypeScript, Vite, Tailwind and Vibe’s design tokens and controls. Adapt them for the orb, local media gating and accessible nudges. |
| `packages/shared/src` and `docs/API.md` | Use Vibe’s Zod contracts for Vibe data. Define Mammoth’s sensory events, nudge states and feedback in Mammoth’s own `packages/shared`. |
| `apps/server-go` and `docs/DATABASE.md` | Follow Go and SQLite conventions. Mammoth’s Go sidecar alone writes its own database and handles the Vibe connection, provider traffic and interruption policy. |
| `apps/automation-py` | Delegate existing workflows through Vibe’s Go services. Keep the automation runtime in Vibe. |

For shared code, use a versioned package or generated contract from the owning repo. Vibe’s `@mothership/shared` is currently a private workspace package. Agree on how to distribute the required schemas before depending on them across repos. Avoid hand-copied definitions and absolute paths to a developer’s checkout.

## Native integration loop

The routes below were checked against Vibe [v0.4.0, revision 97e70fb](https://github.com/climin-ai/mothership-vibe/commit/97e70fbb28d199ee692ce313444b8555460a76b69af137625e23469766dba06e). Recheck `docs/API.md` and `apps/server-go/internal/httpapi/router.go` when changing the bridge. Paths are relative to `/api/v1`.

1. **Connect.** Define a user-authorized way for Vibe to give Mammoth’s Go sidecar a local connection and limited access. Vibe’s existing `vibe_bootstrap` serves its own webview. Cross-app pairing and revocation remain open work. Preserve loopback-only binding, exact Host checks and per-launch authentication. Keep bridge credentials out of Mammoth’s UI, logs and persistent storage.
2. **Read context.** Use `GET /workspaces` and `GET /sessions?workspace_id=…` to resolve the user’s chosen context. Confirm the target if it is ambiguous. A recent session alone does not establish focus. Request `GET /workspaces/{id}/diff`, `GET /sessions/{id}/runs` or `GET /force/{id}` only when relevant.
3. **Offer help.** Combine minimal context with local signals. Respect the shutter, quiet hours, calls and cooldowns. A repeated failing build might warrant “Send a fix plan to Vibe?” A dismissal or silence ends the proposal. Keep raw media out of storage and the handoff.
4. **Hand off on approval.** Show the workspace, intended action and prompt. On explicit acceptance, revalidate the target, then use an existing session or create one with `POST /sessions`. Submit the turn through `POST /chat`. Launch `POST /force` only for an explicitly approved Force run. Vibe still enforces its own plan, tool and execution approvals.
5. **Report the outcome.** Track the returned session or run. Distinguish acceptance from completion. If the connection drops, reconcile status before retrying to avoid duplicate work. After a restart or workspace switch, refresh context before offering another action.

## Keep Vibe in every milestone

| PRD milestone | Integration check |
| --- | --- |
| M1 · Shell | Compare both repository layouts and desktop lifecycles. Define pairing and offline behavior. Verify the orb and shutter work with Vibe open and closed. |
| M2 · Brain | Test the Go client boundary with fixtures based on Vibe contracts. Cover missing access, stale sessions, interrupted connections and suppression of unwanted nudges. |
| M3 · Bridge | Run both apps against a disposable workspace. Verify that dismissing a nudge starts nothing, accepting creates one intended handoff and a Vibe denial is respected. |
| M4 · Voice | Repeat the handoff by voice. Test interruption, ambiguous consent, Vibe restart and shutter activation. Confirm that no raw media persists. |

For each change, record the Vibe revision reviewed, what was reused, any required change in either repo and the checks actually run. If a shared contract changes, update its owner, consumer, tests and documentation together. For a companion-only change, briefly explain why Vibe’s behavior is unaffected. Mark fixture-only checks separately from a live two-app test.
