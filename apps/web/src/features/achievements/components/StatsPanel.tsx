import { FACTIONS, findCardDef } from '@gwent/engine';
import type { PlayerStats } from '@gwent/shared';
import { useTranslation } from 'react-i18next';
import { useCardText } from '@/shared/i18n/useCardText';
import { useFactionText } from '@/shared/i18n/useFactionText';
import { FactionShield } from '@/shared/ui/FactionShield';
import { winRate } from '../lib/achievement-view';

interface StatsPanelProps {
  stats: PlayerStats;
}

export const StatsPanel = ({ stats }: StatsPanelProps) => {
  const { t: translate, i18n } = useTranslation();
  const cardText = useCardText();
  const factionText = useFactionText();
  const decimal = new Intl.NumberFormat(i18n.resolvedLanguage, { maximumFractionDigits: 1 });

  if (!stats.matches) return <p>{translate('stats.empty')}</p>;
  return (
    <div className="flex w-[76cqw] flex-col items-center gap-[1.2cqw] text-[1cqw]">
      <p className="text-[1.1cqw] text-gold-light">
        {translate('stats.summary', {
          matches: stats.matches,
          wins: stats.wins,
          losses: stats.losses,
          draws: stats.draws,
          rate: winRate(stats.wins, stats.matches),
        })}
      </p>
      <p className="text-[tan]">
        {translate('stats.averages', {
          rounds: decimal.format(stats.averageRounds),
          cards: decimal.format(stats.averageCardsPlayed),
        })}
      </p>
      <div className="flex w-full items-start justify-center gap-[3cqw]">
        <section aria-labelledby="stats-factions" className="flex flex-col gap-[0.4cqw]">
          <h2 id="stats-factions" className="text-[1.15cqw] text-gold">
            {translate('stats.factions')}
          </h2>
          <table>
            <thead className="text-[tan]">
              <tr>
                <th className="pr-[1.5cqw] text-left font-normal">{translate('stats.faction')}</th>
                <th className="pr-[1.5cqw] text-right font-normal">{translate('stats.played')}</th>
                <th className="pr-[1.5cqw] text-right font-normal">{translate('stats.wins')}</th>
                <th className="text-right font-normal">{translate('stats.rate')}</th>
              </tr>
            </thead>
            <tbody>
              {FACTIONS.map((faction) => {
                const record = stats.factions[faction] ?? { played: 0, wins: 0 };
                return (
                  <tr key={faction}>
                    <td className="flex items-center gap-[0.4cqw] pr-[1.5cqw]">
                      <FactionShield faction={faction} className="size-[1.2cqw]" />
                      {factionText(faction)}
                    </td>
                    <td className="pr-[1.5cqw] text-right">{record.played}</td>
                    <td className="pr-[1.5cqw] text-right">{record.wins}</td>
                    <td className="text-right">{winRate(record.wins, record.played)}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
        <section aria-labelledby="stats-cards" className="flex flex-col gap-[0.4cqw]">
          <h2 id="stats-cards" className="text-[1.15cqw] text-gold">
            {translate('stats.topCards')}
          </h2>
          <ol className="list-decimal pl-[1.5cqw]">
            {stats.topCards.map(([cardId, times]) => {
              const def = findCardDef(cardId);
              return (
                <li key={cardId}>
                  {translate('stats.cardTimes', {
                    card: def ? cardText(def).name : cardId,
                    count: times,
                  })}
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </div>
  );
};
