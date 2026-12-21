import type { Faction } from '@gwent/engine';
import { UserRound } from 'lucide-react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useFactionText } from '@/shared/i18n/useFactionText';
import { FactionShield } from '@/shared/ui/FactionShield';
import { TextField } from '@/shared/ui/TextField';
import { ROUTES } from '@/shared/constants/routes';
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
    <div className="flex items-center gap-[2.4cqw] text-body-lg upright:flex-col upright:gap-[1cqw]">
      {profileName ? (
        <p className="flex items-center gap-[0.5cqw] text-parchment upright:flex-wrap upright:justify-center">
          <UserRound aria-hidden className="size-[1.3cqw] text-gold" />
          {translate('account.signedInAs', { name: profileName })}
        </p>
      ) : (
        <TextField
          id={nameId}
          label={translate('online.name')}
          hideLabel
          icon={UserRound}
          value={name}
          maxLength={PLAYER_NAME_MAX_LENGTH}
          placeholder={translate('online.name')}
          onChange={(event) => onName(event.target.value)}
          className="w-[18cqw]"
        />
      )}
      <span aria-hidden className="h-[1.6cqw] w-[0.08cqw] bg-tan/30 upright:hidden" />
      <p className="flex items-center gap-[0.5cqw] upright:flex-wrap upright:justify-center">
        <FactionShield faction={faction} className="size-[1.6cqw]" />
        <span className="text-tan">{translate('online.yourDeck')}:</span>
        <span className="text-parchment">{factionText(faction)}</span>
        <Link to={ROUTES.deckBuilder} className="text-link ml-[0.4cqw] text-body">
          {translate('online.changeDeck')}
        </Link>
      </p>
    </div>
  );
};
