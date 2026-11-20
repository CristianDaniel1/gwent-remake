import type { PlayerId } from '@gwent/engine';
import { AnimatePresence, m } from 'motion/react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { EMOTE_DISPLAY_MS } from '../constants/emotes';
import { EMOTE_BUBBLE_POSITIONS } from '../data/emotes';
import { useOnlineStore } from '../store/online.store';

interface EmoteBubbleProps {
  player: PlayerId;
  position: 'top' | 'bottom';
  name: string;
}

export const EmoteBubble = ({ player, position, name }: EmoteBubbleProps) => {
  const { t: translate } = useTranslation();
  const shown = useOnlineStore((store) => store.emotes[player]);
  const clearEmote = useOnlineStore((store) => store.clearEmote);

  useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => clearEmote(player, shown.seq), EMOTE_DISPLAY_MS);
    return () => clearTimeout(timer);
  }, [shown, player, clearEmote]);

  return (
    <div
      aria-live="polite"
      data-testid={`emote-${position}`}
      style={EMOTE_BUBBLE_POSITIONS[position]}
      className="pointer-events-none absolute z-40"
    >
      <AnimatePresence>
        {shown && (
          <m.p
            key={shown.seq}
            initial={{ opacity: 0, y: 8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="rounded-[0.8cqw] rounded-bl-none border border-gold/70 bg-ink/95 px-[0.9cqw] py-[0.35cqw] text-[1.15cqw] whitespace-nowrap text-gold-light shadow-[0_0_0.6cqw_black]"
          >
            <span className="sr-only">{name}: </span>
            {translate(`online.emotes.${shown.emote}`)}
          </m.p>
        )}
      </AnimatePresence>
    </div>
  );
};
