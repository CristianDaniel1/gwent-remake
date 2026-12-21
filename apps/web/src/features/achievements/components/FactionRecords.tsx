import { FACTIONS } from '@gwent/engine';
import type { PlayerStats } from '@gwent/shared';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { useFactionText } from '@/shared/i18n/useFactionText';
import { FactionShield } from '@/shared/ui/FactionShield';
import { winRate } from '../lib/achievement-view';

interface FactionRecordsProps {
  factions: PlayerStats['factions'];
}

export const FactionRecords = ({ factions }: FactionRecordsProps) => {
  const { t: translate } = useTranslation();
  const factionText = useFactionText();
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="flex flex-1 flex-col gap-[0.6cqw]">
      <h2 id={titleId} className="page-shelf-title">
        {translate('stats.factions')}
      </h2>
      <table className="text-body">
        <thead className="eyebrow">
          <tr>
            <th className="pb-[0.4cqw] text-left font-normal">{translate('stats.faction')}</th>
            <th className="pb-[0.4cqw] pl-[0.6cqw] text-right font-normal upright:tracking-normal">
              {translate('stats.played')}
            </th>
            <th className="pb-[0.4cqw] pl-[0.6cqw] text-right font-normal upright:tracking-normal">
              {translate('stats.wins')}
            </th>
            <th className="pb-[0.4cqw] pl-[1.4cqw] text-left font-normal upright:pl-[0.6cqw] upright:text-right upright:tracking-normal">
              {translate('stats.rate')}
            </th>
          </tr>
        </thead>
        <tbody>
          {FACTIONS.map((faction) => {
            const record = factions[faction] ?? { played: 0, wins: 0 };
            const rate = winRate(record.wins, record.played);
            return (
              <tr key={faction} className="stats-faction-row">
                <td className="py-[0.45cqw]">
                  <span className="flex items-center gap-[0.6cqw] text-parchment-dark">
                    <FactionShield faction={faction} className="size-[1.5cqw]" />
                    {factionText(faction)}
                  </span>
                </td>
                <td className="text-right">{record.played}</td>
                <td className="text-right">{record.wins}</td>
                <td className="pl-[1.4cqw]">
                  <span className="flex items-center gap-[0.6cqw] upright:justify-end">
                    <span aria-hidden className="stats-rate-bar upright:hidden">
                      <span className="progress-meter-fill block" style={{ width: `${rate}%` }} />
                    </span>
                    <span className="w-[3cqw] shrink-0 text-right text-gold-light">{rate}%</span>
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
};
