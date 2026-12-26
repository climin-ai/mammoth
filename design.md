# Mammoth design

**Mammoth has one visible identity, the bot.** Mothership Vibe owns the conversation. Text replies, questions, plans and approvals belong in its existing canvas. Later, Mammoth can also speak. The bot stays available when Vibe is minimized or closed.

This is the UI direction for the [PRD](./prd.md) and [platform reference](./referance.md). It replaces the earlier floating text pill, separate action buttons and waveform panel. Keep the underlying privacy, interruption and approval rules.

## Appearance

Mammoth and [Sabretooth](https://github.com/climin-ai/sabretooth) share Vibe’s canvas, avatar components, sizing, motion and focus behavior. Keep the silhouettes and colors distinct across hosts. Mammoth starts with a blue Clover for ambient assistance. Sabretooth starts with an amber Cat with two fangs for goal-driven engineering. Give each its own accessible name and state. A sleeping Mammoth means the privacy shutter is closed. A sleeping Sabretooth means a goal is paused.

![Four alternate Mammoth looks, from left to right, blue Clover, green Flower, pale Ghost and pink Square](./docs/bot-reference.png)

Show **one** character at a time. The labels, dark backdrop and four-column arrangement belong to the reference image. The shipped HUD has a transparent background and no border, title bar, speech bubble, toolbar or second chat window.

Use a glossy, softly rounded body, light from the upper left and two dark oval eyes. Keep the same shape and color across hosts and throughout a conversation. Start with blue Clover. Green Flower, pale Ghost and pink Square are alternate configurations. Do not add a picker to the HUD.

## Where the bot lives

| Vibe window | Bot location | Replies and actions |
| --- | --- | --- |
| Visible | One 64 px avatar in the existing canvas | Show text in the current conversation. Use Vibe’s composer, history and approval controls. Hide the desktop HUD. |
| Minimized | One 96 px avatar in a transparent 144 px floating area | Keep text in the same session. A deliberate activation restores Vibe to that conversation. |
| Closed | The same floating avatar, owned by Mammoth | Keep local companion features available. Hold a pending suggestion locally. Open Vibe only on request, reconnect and confirm the destination before sending. |

A background window still counts as visible until minimized. Switching hosts must preserve the chosen look, privacy state and conversation identity. Hide the old host before showing the new one. A nudge must never raise Vibe, move keyboard focus or authorize code execution.

The Linux shell should keep the HUD above other windows, allow dragging to a screen edge and pass clicks outside the bot through to the desktop. A drag must never count as activation. Provide keyboard access through Vibe and retain the global privacy shortcut. No extra Mammoth settings window.

## How the bot communicates

| Activity | Visible behavior |
| --- | --- |
| Idle | Gentle gaze and blinking. No repeated jumps or permanent halo. |
| Nudge | Lift once and settle slightly higher. Return to idle after 15 seconds if ignored. Show the suggestion only in Vibe’s canvas. Respect calls, quiet hours and cooldowns. |
| Working | Use the working pose. For work lasting at least two seconds, Vibe can show a 20 px thinking orb in its existing activity line. Clear it on completion or cancellation. |
| Listening, later | The HUD ring responds to an authorized microphone stream. Inside Vibe, the existing composer gets the voice glow instead. |
| Processing voice, later | Let the ring settle or the composer beam travel while waiting for the reply. |
| Speaking, later | Drive the effect with playback level from 0 to 1. Stop playback and change state immediately on interruption. |
| Privacy shutter | Close camera and microphone tracks, stop playback and remove voice effects. Show a dim gray sleeping face until explicitly resumed. |

Keep the avatar still during voice mode. The HUD uses an 80 px face inside a 144 px ring. No glow on top of the ring. Voice remains opt-in. Always-on availability never implies permission to capture audio or video.

Give the bot an accessible name with its current state. Preserve focus outlines, Vibe’s accessible status text and reduced-motion support. Use a still raised pose for reduced-motion nudges. The host owns the shutter shortcut (`Ctrl+Shift+M`), capture lifecycle and session status. Freezing an animation cannot close a hardware track.

## Components and integration

The [React entry point](./apps/web/src/index.ts) exports the reusable pieces. Check Vibe’s `apps/web/src/components/canvas/AgentWorkspace.tsx`, `AgentFeed.tsx` and `apps/web/src/components/composer/FloatingComposer.tsx` before connecting them. Follow Vibe’s theme and layout in those surfaces.

| Component | Package | Use |
| --- | --- | --- |
| [MammothBot](./apps/web/src/MammothBot.tsx) | [bot-avatars](https://libraries.dev/bots.html) | Eyes-only plastic avatar. Override Square’s default blue with pink `#F36FCE`. |
| HUD voice effect in MammothBot | [voice-ring](https://libraries.dev/voice-ring.html) | Listen, process and speak in the bot’s existing footprint. |
| [CanvasVoiceGlow](./apps/web/src/CanvasEffects.tsx) | [voice-glow](https://libraries.dev/voice.html) | Wrap the existing rounded composer. Version 0.2.1 supports the requested `processing` prop. |
| [CanvasThinkingOrb](./apps/web/src/CanvasEffects.tsx) | [thinking-orbs](https://libraries.dev/orbs.html) | Inline progress beside Vibe’s existing activity text. |

### Preview and verification

From `apps/web`, run `npm ci` on a fresh checkout, then `npm run dev`. The preview shows one bot against a dark test background. Try `?look=square`, `?state=paused` or `?look=ghost&state=speaking`. Speaking uses a simulated level. The preview requests no hardware access. Run `npm run build` to type-check and bundle it.

The components take state from their host. The preview does not implement a native window, Vibe connection or live voice service. Before shipping, test a real visible → minimized → closed → reopened cycle. Verify one bot throughout, no unsolicited focus changes, one copy of each reply, no edits while disconnected and immediate shutter operation in both hosts.
