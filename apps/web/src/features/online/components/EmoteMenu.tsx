import { EMOTE_IDS, type EmoteId } from '@gwent/shared';
import { MessageCircle } from 'lucide-react';
import { useEffect, useId, useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useShallow } from 'zustand/react/shallow';
import { EMOTE_COOLDOWN_MS } from '../constants/emotes';
import { EMOTE_BUTTON_POSITION, EMOTE_OPTION } from '../constants/styles';
import { useOnlineStore } from '../store/online.store';

export const EmoteMenu = () => {
  const { t: translate } = useTranslation();
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const [coolingDown, setCoolingDown] = useState(false);
  const { sendEmote, opponentMuted, toggleOpponentMuted } = useOnlineStore(
    useShallow((store) => ({
      sendEmote: store.sendEmote,
      opponentMuted: store.opponentMuted,
      toggleOpponentMuted: store.toggleOpponentMuted,
    })),
  );

  useEffect(() => {
    if (!coolingDown) return;
    const timer = setTimeout(() => setCoolingDown(false), EMOTE_COOLDOWN_MS);
    return () => clearTimeout(timer);
  }, [coolingDown]);

  const send = (emote: EmoteId) => {
    setOpen(false);
    setCoolingDown(true);
    void sendEmote(emote);
  };

  const keepKeysInMenu = (event: KeyboardEvent) => {
    event.stopPropagation();
    if (event.key === 'Escape') setOpen(false);
  };

  return (
    <div style={EMOTE_BUTTON_POSITION} className="absolute z-30" onKeyDown={keepKeysInMenu}>
      <button
        type="button"
        aria-label={translate('online.emotes.menu')}
        title={translate('online.emotes.menu')}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((current) => !current)}
        className="flex size-full cursor-pointer items-center justify-center text-gold opacity-55 hover:opacity-100 aria-expanded:opacity-100"
      >
        <MessageCircle aria-hidden className="size-full" />
      </button>
      {open && (
        <div
          id={menuId}
          role="group"
          aria-label={translate('online.emotes.menu')}
          className="absolute top-0 left-[calc(100%+0.5cqw)] flex flex-col gap-[0.1cqw] rounded border border-gold/50 bg-ink/95 p-[0.3cqw] text-[1cqw]"
        >
          {EMOTE_IDS.map((emote) => (
            <button
              key={emote}
              type="button"
              disabled={coolingDown}
              onClick={() => send(emote)}
              className={EMOTE_OPTION}
            >
              {translate(`online.emotes.${emote}`)}
            </button>
          ))}
          <label
            className={`${EMOTE_OPTION} flex items-center gap-[0.4cqw] border-t border-gold/30`}
          >
            <input
              type="checkbox"
              checked={opponentMuted}
              onChange={toggleOpponentMuted}
              className="accent-[goldenrod]"
            />
            {translate('online.emotes.muteOpponent')}
          </label>
        </div>
      )}
    </div>
  );
};
