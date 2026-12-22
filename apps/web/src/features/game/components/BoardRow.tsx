import type { CardInstanceId, CombatRow, GameState, PlayerId, RowScore } from '@gwent/engine';
import { useTranslation } from 'react-i18next';
import { cardKey, targetKey } from '../lib/targets';
import type { Targets } from '../interfaces/controls';
import type { WeatherKind } from '../interfaces/board';
import { box, boxIn } from '../lib/layout';
import { useBoardLayout } from '../hooks/useBoardLayout';
import type { BoardSide } from '../interfaces/layout';
import { BoardCard } from './BoardCard';
import { CardStrip } from './CardStrip';
import { PlayTarget } from './PlayTarget';
import { RowAbilityAnimation } from './animations/RowAbilityAnimation';
import { WeatherOverlay } from './WeatherOverlay';

interface BoardRowProps {
  state: GameState;
  side: PlayerId;
  row: CombatRow;
  position: BoardSide;
  score: RowScore;
  weather: WeatherKind | undefined;
  targets: Targets;
  focusedKey: string | null;
  onPlayRow: (row: CombatRow) => void;
  onPlayCard: (id: CardInstanceId) => void;
}

export const BoardRow = ({
  state,
  side,
  row,
  position,
  score,
  weather,
  targets,
  focusedKey,
  onPlayRow,
  onPlayCard,
}: BoardRowProps) => {
  const { t: translate } = useTranslation();
  const { rows, rowCoins, rowFrame, rowParts } = useBoardLayout();
  const rect = rows[position][row];
  const special = state.players[side].rows[row].special;
  const rowName = translate(`match.choice.${row}`);
  const key = targetKey(side, row);
  const focused = focusedKey === key;
  const cardIds = score.cards.map((card) => card.id);

  return (
    <section style={box(rect)} aria-label={rowName} data-side={side} data-row={row}>
      <div
        style={boxIn(rect, rowCoins[position][row])}
        className="score-number flex items-center justify-center text-[1.75cqw]"
      >
        <span className="sr-only">{rowName}: </span>
        {score.total}
      </div>

      <div
        style={boxIn(rowFrame, rowParts.special)}
        className="flex items-end justify-center upright:items-center"
      >
        {special && (
          <BoardCard state={state} id={special} details={{ title: rowName, cardIds: [special] }} />
        )}
        {targets.specials.has(key) && (
          <PlayTarget label={rowName} focused={focused} onClick={() => onPlayRow(row)} />
        )}
      </div>

      <div style={boxIn(rowFrame, rowParts.cards)}>
        <CardStrip
          className="items-end upright:items-center"
          items={score.cards}
          getKey={(card) => card.id}
          renderItem={(card) => (
            <BoardCard
              state={state}
              id={card.id}
              power={card.power}
              highlighted={targets.cards.has(card.id)}
              details={{ title: rowName, cardIds }}
              focused={focusedKey === cardKey(card.id)}
              {...(targets.cards.has(card.id) ? { onClick: () => onPlayCard(card.id) } : {})}
            />
          )}
        />
        <RowAbilityAnimation side={side} row={row} />
        {targets.rows.has(key) && (
          <PlayTarget
            label={rowName}
            focused={focused}
            onClick={() => onPlayRow(row)}
            className="z-30"
          />
        )}
      </div>

      <WeatherOverlay weather={weather} />
    </section>
  );
};
