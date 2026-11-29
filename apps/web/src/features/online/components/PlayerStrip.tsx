import type { Faction } from '@gwent/engine';
import { UserRound } from 'lucide-react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useFactionText } from '@/shared/i18n/useFactionText';
import { FactionShield } from '@/shared/ui/FactionShield';
import { PLAYER_NAME_MAX_LENGTH } from '../constants/online';

interface PlayerStripProps {
  faction: Faction;
  profileName?: string | undefined;
  name: string;
  onName: (name: string) => void;
}

export const PlayerStrip = ({ faction, profileName, name, onName }: PlayerStripProps) => {
  const { t: translate } = useTranslation();
  const factionText = useFactionText();
  const nameId = useId();

  return (
    <div className="flex items-center gap-[2.4cqw] text-[1.1cqw]">
      {profileName ? (
        <p className="flex items-center gap-[0.5cqw] text-parchment">
          <UserRound aria-hidden className="size-[1.3cqw] text-gold" />
          {translate('account.signedInAs', { name: profileName })}
        </p>
      ) : (
        <label htmlFor={nameId} className="account-field w-[18cqw]">
          <UserRound aria-hidden className="size-[1.3cqw] shrink-0 text-gold" />
          <span className="sr-only">{translate('online.name')}</span>
          <input
            id={nameId}
            value={name}
            maxLength={PLAYER_NAME_MAX_LENGTH}
            placeholder={translate('online.name')}
            onChange={(event) => onName(event.target.value)}
            className="w-full bg-transparent text-parchment outline-none placeholder:text-tan/50"
          />
        </label>
      )}
      <span aria-hidden className="h-[1.6cqw] w-[0.08cqw] bg-tan/30" />
      <p className="flex items-center gap-[0.5cqw]">
        <FactionShield faction={faction} className="size-[1.6cqw]" />
        <span className="text-tan">{translate('online.yourDeck')}:</span>
        <span className="text-parchment">{factionText(faction)}</span>
        <Link to="/deck-builder" className="lobby-link ml-[0.4cqw] text-[0.95cqw]">
          {translate('online.changeDeck')}
        </Link>
      </p>
    </div>
  );
};
