import { useTranslation } from 'react-i18next';

interface CampaignDeckNoteProps {
  opponentId: string;
  hasAccount: boolean;
}

export const CampaignDeckNote = ({ opponentId, hasAccount }: CampaignDeckNoteProps) => {
  const { t: translate } = useTranslation();
  const name = translate(`campaign.opponents.${opponentId}.name` as never) as unknown as string;
  return (
    <section className="flex max-w-[20cqw] flex-col items-center gap-[0.3cqw] text-center">
      <h2 className="text-[1.1cqw] text-gold">{translate('campaign.deckBuilderTitle')}</h2>
      <p className="text-[1.05cqw] text-gold-light">
        {translate('campaign.deckBuilderOpponent', { name })}
      </p>
      <p className="text-[0.95cqw] text-tan">
        {translate(hasAccount ? 'campaign.deckBuilderHint' : 'campaign.deckBuilderFree')}
      </p>
    </section>
  );
};
