import { useTranslation } from 'react-i18next';
import { translateKey } from '@/shared/i18n/translate-key';

interface CampaignDeckNoteProps {
  opponentId: string;
  hasAccount: boolean;
}

export const CampaignDeckNote = ({ opponentId, hasAccount }: CampaignDeckNoteProps) => {
  const { t: translate } = useTranslation();
  const name = translateKey(translate, `campaign.opponents.${opponentId}.name`);
  return (
    <section className="flex max-w-[20cqw] flex-col items-center gap-[0.3cqw] text-center">
      <h2 className="text-body-lg text-gold-light">{translate('campaign.deckBuilderTitle')}</h2>
      <p className="text-body text-gold-light">
        {translate('campaign.deckBuilderOpponent', { name })}
      </p>
      <p className="text-body text-tan">
        {translate(hasAccount ? 'campaign.deckBuilderHint' : 'campaign.deckBuilderFree')}
      </p>
    </section>
  );
};
