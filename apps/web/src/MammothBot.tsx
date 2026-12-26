import { BotAvatar } from 'bot-avatars';
import { VoiceRing } from 'voice-ring';
import './bot.css';

export const looks = ['clover', 'flower', 'ghost', 'square'] as const;
export type Look = (typeof looks)[number];
export type VoiceActivity =
  | { state: 'listening'; stream: MediaStream }
  | { state: 'processing' }
  | { state: 'speaking'; level: number | (() => number) };
export type Activity = VoiceActivity | { state: 'idle' | 'nudge' | 'working' | 'paused' };

export type VibeWindow = 'visible' | 'minimized' | 'closed';
export function botHost(windowState: VibeWindow) {
  return windowState === 'visible' ? 'canvas' : 'hud';
}

type Props = {
  host: ReturnType<typeof botHost>;
  look?: Look;
  activity: Activity;
  onOpenCanvas?: () => void;
};

const labels = {
  paused: 'privacy shutter closed',
  idle: 'idle',
  nudge: 'suggestion available',
  working: 'working',
  listening: 'listening',
  processing: 'processing voice',
  speaking: 'speaking',
};

export function MammothBot({ host, look = 'clover', activity, onOpenCanvas }: Props) {
  const { state } = activity;
  const voice = state === 'listening' || state === 'processing' || state === 'speaking';
  const ring = host === 'hud' && voice;
  const label = 'Mammoth, ' + labels[state];
  const visual = (
    <span className="mammoth-bot" data-state={state} data-host={host} aria-hidden="true">
      {ring && (
        <VoiceRing
          size={144}
          state={state}
          stream={activity.state === 'listening' ? activity.stream : undefined}
          level={activity.state === 'speaking' ? activity.level : undefined}
          theme="auto"
        />
      )}
      <BotAvatar
        key={state === 'paused' ? 'asleep' : voice ? 'voice' : 'awake'}
        type={look}
        color={look === 'square' ? '#F36FCE' : undefined}
        face="eyes"
        shading="plastic"
        size={host === 'canvas' ? 64 : ring ? 80 : 96}
        state={state === 'paused' ? 'sleeping' : state === 'working' ? 'working' : 'default'}
        paused={state === 'paused' || voice}
        jumpEvery={0}
        interactive={false}
      />
    </span>
  );

  return onOpenCanvas ? (
    <button type="button" className="mammoth-target" aria-label={label + '. Open Vibe canvas'}
      onClick={onOpenCanvas}>
      {visual}
    </button>
  ) : (
    <span role="img" aria-label={label}>{visual}</span>
  );
}
